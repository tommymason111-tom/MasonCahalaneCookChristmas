// draws the labels: node svg.cjs jobs.json   (jobs: [{ out, w, h, svg, css }], each an SVG drawn at w x h and saved as a PNG, clear where nothing's drawn)
const fs = require('fs'), { chromium } = require('playwright');
(async () => { const J = JSON.parse(fs.readFileSync(process.argv[2])), b = await chromium.launch(), p = await b.newPage();
  for (const j of J) { await p.setViewportSize({ width: j.w, height: j.h }); const f = j.out + '.html'; fs.writeFileSync(f, `<!doctype html><meta charset=utf8><style>${j.css}\n*{margin:0;padding:0}body{background:transparent}svg{display:block}</style><svg xmlns="http://www.w3.org/2000/svg" width="${j.w}" height="${j.h}" viewBox="0 0 ${j.w} ${j.h}">${j.svg}</svg>`);
    await p.goto('file://' + f); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: j.out, omitBackground: true }); fs.unlinkSync(f); }
  await b.close(); })();
