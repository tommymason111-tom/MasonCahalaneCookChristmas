const fs = require('fs');
for (let i = 0; i < +(process.env.WAITS || 40); i++) { await pg.waitForTimeout(1000); }
const urls = await ev(() => XM.room.familyPhotos.map(s => s.canvas.toDataURL('image/png')));
console.log('PHOTOS', urls.length);
urls.forEach((u, i) => fs.writeFileSync(process.env.OUT + i + '.png', Buffer.from(u.split(',')[1], 'base64')));
