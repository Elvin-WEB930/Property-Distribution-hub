import fs from 'fs';

async function test() {
  const res = await fetch("https://www.pelsergroup.co.za/estate-agents/henco-du-toit/475626");
  const html = await res.text();
  const title = html.match(/<title>([^<]+)<\/title>/i)?.[1];
  const photo = html.match(/name="twitter:image"\s+content="([^"]+)"/i)?.[1] || html.match(/property="og:image"\s+content="([^"]+)"/i)?.[1];
  console.log("Title:", title);
  console.log("Photo:", photo);

  // Let's see all text inside master-content or main content
  const mc = html.match(/class="master-content"[\s\S]*?<\/div>\s*<\/div>/i)?.[0];
  console.log("Snippet:", mc?.slice(0, 1000));

  // Find all links
  const links = [...html.matchAll(/href="([^"]+)"/gi)].map(m => m[1]);
  console.log("Links on profile:", links.filter(l => !l.includes('bundle') && !l.includes('font') && !l.includes('.css')));
}

test();
