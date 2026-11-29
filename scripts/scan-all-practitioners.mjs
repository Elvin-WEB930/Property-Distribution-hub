// scripts/scan-all-practitioners.mjs
import fs from 'fs';

const BASE_URL = 'https://www.pelsergroup.co.za';
const AGENCY_URL = `${BASE_URL}/estate-agency/pelser-real-estate/38222`;

async function fetchHtml(url) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko)',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'
      },
      signal: controller.signal
    });
    clearTimeout(timeout);
    if (!res.ok) return null;
    return await res.text();
  } catch (e) {
    clearTimeout(timeout);
    return null;
  }
}

async function run() {
  console.log('Fetching agency page...');
  const agencyHtml = await fetchHtml(AGENCY_URL);
  if (!agencyHtml) {
    console.error('Failed to load agency page');
    return;
  }

  const matches = [...agencyHtml.matchAll(/href="(\/(?:property-for-sale-by-[^"]+|estate-agents\/[^"]+)|https:\/\/www\.pelsergroup\.co\.za\/(?:property-for-sale-by-[^"]+|estate-agents\/[^"]+))"/gi)];
  const practitionersMap = new Map();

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

    if (key && !practitionersMap.has(key)) {
      const decoded = decodeURIComponent(slug).replace(/[-_]/g, ' ').trim();
      const name = decoded.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
      practitionersMap.set(key, {
        ref,
        name,
        slug,
        saleByUrl: `${BASE_URL}/property-for-sale-by-${slug}-${ref}`,
        agentProfileUrl: `${BASE_URL}/estate-agents/${slug}/${ref.replace(/^a/, '')}`
      });
    }
  }

  const list = Array.from(practitionersMap.values());
  console.log(`Found ${list.length} practitioners. Now scanning listing counts (sampling 25 first)...`);

  // Let's test first 25
  const sample = list.slice(0, 25);
  for (const p of sample) {
    const html = await fetchHtml(p.saleByUrl);
    if (!html) {
      console.log(`${p.name} (${p.ref}): Failed to load`);
      continue;
    }
    const propLinks = [...new Set([...html.matchAll(/href="(\/(?:[a-zA-Z0-9_-]+for-sale[a-zA-Z0-9_-]*-\d+))"/gi)].map(m => m[1]))];
    const pages = [...new Set([...html.matchAll(/[?&]Page=(\d+)/gi)].map(m => parseInt(m[1])))];
    console.log(`${p.name.padEnd(25)} | Ref: ${p.ref} | Props: ${propLinks.length} | Additional Pages: ${pages.join(',') || 'none'}`);
  }
}

run();
