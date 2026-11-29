import fs from 'fs';

const db = JSON.parse(fs.readFileSync('./data/database.json', 'utf8'));

console.log('Total properties in DB:', db.properties.length);

async function checkSample() {
  for (const p of db.properties.slice(0, 10)) {
    try {
      const res = await fetch(p.sourceUrl, {
        headers: { 'User-Agent': 'Mozilla/5.0' },
        redirect: 'manual'
      });
      console.log(`Prop ${p.id} (${p.sourceUrl.split('/').pop()}): HTTP ${res.status}`);
    } catch (e) {
      console.log(`Prop ${p.id}: Error ${e.message}`);
    }
  }
}

checkSample();
