// scripts/catalog-pelser-portfolio.mjs
import fs from 'fs';

const BASE_URL = 'https://www.pelsergroup.co.za';
const AGENCY_URL = `${BASE_URL}/estate-agency/pelser-real-estate/38222`;

async function fetchText(url) {
  try {
    const ctrl = new AbortController();
    const to = setTimeout(() => ctrl.abort(), 15000);
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko)',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'
      },
      signal: ctrl.signal
    });
    clearTimeout(to);
    if (!res.ok) return null;
    return await res.text();
  } catch (e) {
    return null;
  }
}

async function run() {
  console.log('[Catalog] Discovering all Pelser practitioners from agency page...');
  const agencyHtml = await fetchText(AGENCY_URL);
  if (!agencyHtml) {
    console.error('Failed to load agency page');
    return;
  }

  const matches = [...agencyHtml.matchAll(/href="(\/(?:property-for-sale-by-[^"]+|estate-agents\/[^"]+)|https:\/\/www\.pelsergroup\.co\.za\/(?:property-for-sale-by-[^"]+|estate-agents\/[^"]+))"/gi)];
  const practitioners = new Map();

  for (const m of matches) {
    let rawUrl = m[1];
    if (rawUrl.startsWith('/')) rawUrl = BASE_URL + rawUrl;
    const cleanUrl = rawUrl.split('?')[0].split('#')[0];

    const saleMatch = cleanUrl.match(/\/property-for-sale-by-([a-zA-Z0-9_\-\s%]+)-(a\d+)/i);
    const agentMatch = cleanUrl.match(/\/estate-agents\/([a-zA-Z0-9_\-\s%]+)\/(\d+)/i);

    let slug = '', ref = '', key = '';
    if (saleMatch) {
      slug = saleMatch[1];
      ref = saleMatch[2];
      key = ref.toLowerCase();
    } else if (agentMatch) {
      slug = agentMatch[1];
      ref = 'a' + agentMatch[2];
      key = ref.toLowerCase();
    }

    if (key && !practitioners.has(key)) {
      const decoded = decodeURIComponent(slug).replace(/[-_]/g, ' ').trim();
      const name = decoded.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
      practitioners.set(key, {
        ref,
        name,
        slug,
        saleByUrl: `${BASE_URL}/property-for-sale-by-${slug}-${ref}`,
        agentProfileUrl: `${BASE_URL}/estate-agents/${slug}/${ref.replace(/^a/, '')}`
      });
    }
  }

  console.log(`[Catalog] Total unique practitioners discovered: ${practitioners.size}`);
  const list = Array.from(practitioners.values());

  // Check all practitioners with a concurrency limit of 10
  const results = [];
  const CONCURRENCY = 10;
  let index = 0;

  async function worker() {
    while (index < list.length) {
      const curr = list[index++];
      const page1Html = await fetchText(curr.saleByUrl);
      if (!page1Html) {
        results.push({ ...curr, properties: [], error: 'Failed to fetch page 1' });
        continue;
      }

      // Check properties on page 1
      const propLinks = new Set([...page1Html.matchAll(/href="(\/(?:[a-zA-Z0-9_-]+for-sale[a-zA-Z0-9_-]*-\d+))"/gi)].map(m => m[1]));
      
      // Check additional pages
      const pageNumbers = [...new Set([...page1Html.matchAll(/[?&]Page=(\d+)/gi)].map(m => parseInt(m[1])))];
      let maxPage = pageNumbers.length > 0 ? Math.max(...pageNumbers) : 1;

      for (let p = 2; p <= maxPage; p++) {
        const nextHtml = await fetchText(`${curr.saleByUrl}?Page=${p}`);
        if (nextHtml) {
          const nextProps = [...nextHtml.matchAll(/href="(\/(?:[a-zA-Z0-9_-]+for-sale[a-zA-Z0-9_-]*-\d+))"/gi)].map(m => m[1]);
          for (const np of nextProps) propLinks.add(np);
        }
      }

      results.push({
        ref: curr.ref,
        name: curr.name,
        slug: curr.slug,
        saleByUrl: curr.saleByUrl,
        agentProfileUrl: curr.agentProfileUrl,
        propertyCount: propLinks.size,
        propertyUrls: Array.from(propLinks)
      });

      if (results.length % 20 === 0 || results.length === list.length) {
        console.log(`[Progress] Processed ${results.length}/${list.length} practitioners...`);
      }
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));

  const totalProps = results.reduce((acc, r) => acc + r.propertyCount, 0);
  const activePracs = results.filter(r => r.propertyCount > 0);
  console.log(`\n========================================`);
  console.log(`[Catalog Summary]`);
  console.log(`Total Practitioners: ${results.length}`);
  console.log(`Practitioners with Active Listings: ${activePracs.length}`);
  console.log(`Total Listing Links Discovered: ${totalProps}`);
  console.log(`========================================\n`);

  fs.mkdirSync('./data', { recursive: true });
  fs.writeFileSync('./data/practitioner-catalog.json', JSON.stringify(results, null, 2));
  console.log('Saved data/practitioner-catalog.json');
}

run();
