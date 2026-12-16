// Generates site/img/og.jpg (1200x630 share image) and site/apple-touch-icon.png
const { chromium } = require('playwright');
const sharp = require('sharp');
const fs = require('fs'); const path = require('path');
const S = (...p) => path.join(__dirname, '..', 'site', ...p);
const f = (n) => 'data:font/woff2;base64,' + fs.readFileSync(S('fonts', n)).toString('base64');
(async () => {
  fs.mkdirSync(S('img'), { recursive: true });
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1200, height: 630 } });
  await pg.setContent(`<html><style>
@font-face{font-family:F;src:url(${f('fraunces-latin-600-normal.woff2')})}@font-face{font-family:FI;src:url(${f('fraunces-latin-400-italic.woff2')})}@font-face{font-family:D;src:url(${f('dm-sans-latin-400-normal.woff2')})}
*{margin:0}body{width:1200px;height:630px;overflow:hidden;background:radial-gradient(700px 420px at 85% 10%,rgb(198 47 31/.16),transparent 70%),radial-gradient(600px 400px at 0% 100%,rgb(45 122 70/.12),transparent 70%),#fff8f1;color:#2b1610;font-family:D;padding:70px 80px;box-sizing:border-box;display:flex;flex-direction:column}
.k{letter-spacing:.2em;text-transform:uppercase;color:#c62f1f;font-size:22px}h1{font-family:F;font-size:100px;line-height:1.02;margin-top:auto}em{font-family:FI;font-style:normal;color:#c62f1f}
.m{margin-top:26px;font-size:26px;color:#75584a}.c{position:absolute;right:80px;top:70px;font-size:18px;color:#75584a;border:1px solid #efdccb;border-radius:99px;padding:8px 16px}</style>
<div class="k">Adams Restaurant · Parklands, Nairobi</div><div class="c">Website by Pixel Protocol</div><h1>Fire, flavour<br><em>&amp; family</em> tables.</h1><div class="m">Kenyan grill &amp; kitchen</div></html>`);
  await pg.evaluate(() => document.fonts.ready);
  await sharp(await pg.screenshot()).jpeg({ quality: 85, mozjpeg: true }).toFile(S('img/og.jpg'));
  await b.close();
  await sharp(fs.readFileSync(S('favicon.svg')), { density: 400 }).resize(180, 180).png().toFile(S('apple-touch-icon.png'));
  console.log('ok');
})();
