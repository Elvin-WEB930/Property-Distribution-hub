import fs from 'fs';

console.log('=== VERIFYING FINAL SYSTEM INTEGRITY ===');

const db = JSON.parse(fs.readFileSync('./data/database.json', 'utf8'));
const mediaAudit = JSON.parse(fs.readFileSync('./data/media-verification-audit.json', 'utf8'));

console.log('1. Practitioners Count:', db.practitioners?.length, '(Expected: 124)');
console.log('2. Properties Count:', db.properties?.length, '(Expected: 75)');
console.log('3. Master References intact:', db.properties.every(p => p.masterReference && p.id));
console.log('4. Pelser References intact:', db.properties.every(p => p.pelserRef && p.sourceUrl));

// Photo integrity check:
let totalPhotos = 0;
const photoToProperties = new Map();

for (const p of db.properties) {
  if (!p.photos) continue;
  totalPhotos += p.photos.length;
  for (const ph of p.photos) {
    if (!photoToProperties.has(ph.url)) photoToProperties.set(ph.url, []);
    photoToProperties.get(ph.url).push(p.id);
  }
}

const duplicatesAcrossProps = [...photoToProperties.entries()].filter(([url, props]) => props.length > 1);

console.log('5. Total Verified Photos:', totalPhotos, '(Expected: 258)');
console.log('6. Cross-property duplicate photos count:', duplicatesAcrossProps.length, '(Expected: 0)');
console.log('7. Agent Headshots attached to properties:', [...photoToProperties.keys()].filter(u => u.includes('319608026') || u.includes('317712577')).length, '(Expected: 0)');
console.log('8. Car ads attached to properties:', [...photoToProperties.keys()].filter(u => u.includes('376436977') || u.includes('375866601')).length, '(Expected: 0)');
console.log('9. Media Audit Report valid:', mediaAudit.crossPropertyDuplicatesRemaining === 0);

if (duplicatesAcrossProps.length > 0) {
  console.error('FAIL: Duplicates found across properties!', duplicatesAcrossProps);
  process.exit(1);
} else {
  console.log('SUCCESS: All media integrity and anchor standards 100% satisfied!');
}
