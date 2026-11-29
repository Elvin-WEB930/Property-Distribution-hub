// scripts/discover-all-pelser.mjs
// Discovers all Pelser Real Estate practitioners and extracts complete portfolios and media

import fs from 'fs';
import path from 'path';

const BASE_URL = 'https://www.pelsergroup.co.za';
const AGENCY_URL = `${BASE_URL}/estate-agency/pelser-real-estate/38222`;

async function fetchWithRetry(url, retries = 3, delay = 1000) {
  for (let i = 0; i < retries; i++) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 20000);
      const res = await fetch(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          'Accept-Language': 'en-ZA,en-GB;q=0.9,en;q=0.8'
        },
        signal: controller.signal
      });
      clearTimeout(timeout);
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}: ${res.statusText}`);
      }
      return await res.text();
    } catch (err) {
      if (i === retries - 1) throw err;
      await new Promise(r => setTimeout(r, delay * (i + 1)));
    }
  }
}

async function discoverPractitioners() {
  console.log(`[Discovery] Fetching agency directory from ${AGENCY_URL}...`);
  const html = await fetchWithRetry(AGENCY_URL);

  const practitionerUrls = new Map();

  // Find all property-for-sale-by-* and estate-agents/* links
  const matches = [...html.matchAll(/href="(\/(?:property-for-sale-by-[^"]+|estate-agents\/[^"]+)|https:\/\/www\.pelsergroup\.co\.za\/(?:property-for-sale-by-[^"]+|estate-agents\/[^"]+))"/gi)];
  
  for (const match of matches) {
    let rawUrl = match[1];
    if (rawUrl.startsWith('/')) {
      rawUrl = BASE_URL + rawUrl;
    }
    // Clean query params
    const cleanUrl = rawUrl.split('?')[0].split('#')[0];
    
    // Extract ID/code
    const saleByMatch = cleanUrl.match(/\/property-for-sale-by-([a-zA-Z0-9_\-\s%]+)-(a\d+)/i);
    const estateAgentMatch = cleanUrl.match(/\/estate-agents\/([a-zA-Z0-9_\-\s%]+)\/(\d+)/i);

    let key = '';
    let nameSlug = '';
    let refId = '';

    if (saleByMatch) {
      nameSlug = saleByMatch[1];
      refId = saleByMatch[2];
      key = refId.toLowerCase();
    } else if (estateAgentMatch) {
      nameSlug = estateAgentMatch[1];
      refId = 'a' + estateAgentMatch[2];
      key = refId.toLowerCase();
    }

    if (key && !practitionerUrls.has(key)) {
      // Decode name slug
      const decodedSlug = decodeURIComponent(nameSlug).replace(/[-_]/g, ' ').trim();
      const formattedName = decodedSlug.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');

      practitionerUrls.set(key, {
        refId,
        slug: nameSlug,
        name: formattedName,
        saleByUrl: `${BASE_URL}/property-for-sale-by-${nameSlug}-${refId}`,
        estateAgentUrl: `${BASE_URL}/estate-agents/${nameSlug}/${refId.replace(/^a/, '')}`
      });
    }
  }

  console.log(`[Discovery] Discovered ${practitionerUrls.size} unique practitioners.`);
  return Array.from(practitionerUrls.values());
}

async function testSample() {
  const all = await discoverPractitioners();
  console.log(`Sample discovered practitioners:`, all.slice(0, 10));
}

testSample();
