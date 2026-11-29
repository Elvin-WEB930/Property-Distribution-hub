import fs from 'fs';

// Helper for delay
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchWithRetry(url, retries = 3, timeoutMs = 12000) {
  for (let i = 0; i < retries; i++) {
    const ctrl = new AbortController();
    const timeout = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      const res = await fetch(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          'Accept-Language': 'en-ZA,en;q=0.9'
        },
        signal: ctrl.signal
      });
      clearTimeout(timeout);
      if (res.status === 503 || res.status === 429) {
        await sleep(1500 * (i + 1));
        continue;
      }
      return { status: res.status, html: await res.text() };
    } catch (err) {
      clearTimeout(timeout);
      if (i === retries - 1) return { status: 0, html: null, error: err.message };
      await sleep(1000 * (i + 1));
    }
  }
  return { status: 0, html: null, error: 'Max retries reached' };
}

function extractAuthenticGallery(html) {
  if (!html) return [];
  // Match authentic js_galleryImage items with data-index
  const regex = /<div[^>]*class="[^"]*js_galleryImage[^"]*"[^>]*data-index="(\d+)"[^>]*>([\s\S]*?)<\/div>/gi;
  let match;
  const items = [];
  const seenUrls = new Set();

  while ((match = regex.exec(html)) !== null) {
    const idx = parseInt(match[1]);
    const block = match[2];
    const srcMatch = block.match(/data-src="([^"]+)"/) || 
                     block.match(/data-lightbox-src="([^"]+)"/) || 
                     block.match(/lazy-src-background="([^"]+)"/) ||
                     block.match(/src="([^"]+)"/);
    if (srcMatch) {
      let rawUrl = srcMatch[1].trim();
      if (rawUrl.includes('blank.gif')) continue;
      // Upgrade to high-res Ensure1280x720 if it is a prop24 CDN image
      if (rawUrl.includes('images.prop24.com')) {
        rawUrl = rawUrl.replace(/\/(?:Crop|Ensure|Fill)\d+x\d+$/i, '/Ensure1280x720');
        if (!rawUrl.endsWith('/Ensure1280x720') && !rawUrl.match(/\/\d+$/)) {
          // If no dimension suffix, ensure it has one
          const baseMatch = rawUrl.match(/(https:\/\/images\.prop24\.com\/\d+)/);
          if (baseMatch) rawUrl = `${baseMatch[1]}/Ensure1280x720`;
        }
      }
      if (!seenUrls.has(rawUrl)) {
        seenUrls.add(rawUrl);
        items.push({ index: idx, url: rawUrl });
      }
    }
  }

  // Sort by authentic gallery index
  items.sort((a, b) => a.index - b.index);
  return items;
}

async function testSample() {
  const db = JSON.parse(fs.readFileSync('./data/database.json', 'utf8'));
  const testSet = db.properties.slice(0, 5);

  for (const p of testSet) {
    console.log(`Checking property ${p.id} (${p.sourceUrl.split('/').pop()})...`);
    const { status, html } = await fetchWithRetry(p.sourceUrl);
    console.log(`Status: ${status}`);
    const authentic = extractAuthenticGallery(html);
    console.log(`Original DB photos: ${p.photos?.length}, Verified authentic: ${authentic.length}`);
    if (p.photos && p.photos.length > authentic.length) {
      console.log(`Removed ${p.photos.length - authentic.length} bogus photos!`);
      const authUrls = new Set(authentic.map(a => a.url));
      const bogus = p.photos.filter(ph => !authUrls.has(ph.url));
      console.log('Bogus sample:', bogus.map(b => b.url).slice(0, 3));
    }
    await sleep(300);
  }
}

testSample();
