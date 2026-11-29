import fs from 'fs';

const db = JSON.parse(fs.readFileSync('./data/database.json', 'utf8'));

async function inspectGalleries() {
  const summary = [];
  for (const p of db.properties) {
    try {
      const res = await fetch(p.sourceUrl, {
        headers: { 'User-Agent': 'Mozilla/5.0' }
      });
      if (res.status === 404) {
        summary.push({ id: p.id, status: 404, count: 0, reason: 'Page Not Found' });
        continue;
      }
      const html = await res.text();
      const isNotFound = /<title>[^<]*Not Found/i.test(html);
      if (isNotFound) {
        summary.push({ id: p.id, status: 404, count: 0, reason: 'Title Not Found' });
        continue;
      }

      // Check for js_galleryImage with data-index
      const galleryItems = [];
      const regex = /<div[^>]*class="[^"]*js_galleryImage[^"]*"[^>]*data-index="(\d+)"[^>]*>([\s\S]*?)<\/div>/gi;
      let match;
      while ((match = regex.exec(html)) !== null) {
        const idx = parseInt(match[1]);
        const block = match[2];
        const srcMatch = block.match(/data-src="([^"]+)"/) || 
                         block.match(/data-lightbox-src="([^"]+)"/) || 
                         block.match(/lazy-src-background="([^"]+)"/) ||
                         block.match(/src="([^"]+)"/);
        if (srcMatch && !srcMatch[1].includes('blank.gif')) {
          galleryItems.push({ index: idx, url: srcMatch[1] });
        }
      }

      // If js_galleryImage was 0, check other gallery indicators
      let fallback = null;
      if (galleryItems.length === 0) {
        // Check single image container or main image
        const gIdx = html.indexOf('p24_gallery');
        if (gIdx !== -1) {
          const gBlock = html.slice(gIdx, gIdx + 5000);
          fallback = 'Found p24_gallery but 0 js_galleryImage. Block snippet: ' + gBlock.slice(0, 300);
        } else {
          fallback = 'No p24_gallery found in HTML';
        }
      }

      summary.push({
        id: p.id,
        status: res.status,
        currentDbCount: p.photos ? p.photos.length : 0,
        authenticCount: galleryItems.length,
        hasDuplicatesInDb: p.photos ? (p.photos.length > galleryItems.length) : false,
        fallback
      });
    } catch (e) {
      summary.push({ id: p.id, error: e.message });
    }
  }

  console.log('Processed', summary.length, 'properties');
  const countWithGalleries = summary.filter(s => s.authenticCount > 0).length;
  const count404 = summary.filter(s => s.status === 404).length;
  const countZero = summary.filter(s => s.authenticCount === 0 && s.status !== 404).length;
  console.log(`With authentic galleries: ${countWithGalleries}, 404s: ${count404}, Zero photos (active): ${countZero}`);
  
  const zeros = summary.filter(s => s.authenticCount === 0 && s.status !== 404);
  if (zeros.length > 0) {
    console.log('Zero photo properties:', zeros);
  }

  // Check how many have excess photos in current DB:
  const excess = summary.filter(s => s.currentDbCount > s.authenticCount);
  console.log(`Properties with excess/corrupt photos in current DB: ${excess.length}`);
  if (excess.length > 0) {
    console.log('Sample excess:', excess.slice(0, 5));
  }
}

inspectGalleries();
