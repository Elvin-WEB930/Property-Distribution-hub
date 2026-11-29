import fs from 'fs';

async function inspectBloemanda() {
  const url = "https://www.pelsergroup.co.za/3-bedroom-house-for-sale-in-bloemanda-117646614";
  const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" } });
  const html = await res.text();
  console.log("HTML length:", html.length);
  console.log("Contains p24_gallery:", html.includes("p24_gallery"));
  console.log("Contains js_carouselContainer:", html.includes("js_carouselContainer"));
  console.log("Contains js_galleryImage:", html.includes("js_galleryImage"));
  const gIdx = html.indexOf("p24_gallery");
  console.log("p24_gallery idx:", gIdx);
  if (gIdx !== -1) {
    console.log("Slice around p24_gallery:\n", html.slice(gIdx, gIdx + 1500));
  } else {
    // Look for image containers
    const imgMatches = [...html.matchAll(/https:\/\/images\.prop24\.com\/[^\s"'>]+/g)].slice(0, 5);
    console.log("First images in page:", imgMatches.map(m => m[0]));
    // Check if listing has expired or redirected or if single photo
    const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
    console.log("Page title:", titleMatch ? titleMatch[1] : "N/A");
  }
}

inspectBloemanda();
