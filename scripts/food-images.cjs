/**
 * Downloads the food illustrations used on the site (Microsoft Fluent Emoji 3D, MIT licence)
 * and saves small WebP copies to site/img/food/.   Run: npm run food
 */
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const OUT = path.join(__dirname, '..', 'site', 'img', 'food');
const BASE = 'https://raw.githubusercontent.com/microsoft/fluentui-emoji/main';
// slug on the site  →  Fluent emoji name
const IMAGES = {
  'nyama-choma': 'Meat on bone', 'beef-choma': 'Cut of meat', 'chicken': 'Poultry leg', 'mixed-grill': 'Shallow pan of food',
  'shawarma': 'Stuffed flatbread', 'wrap': 'Burrito', 'burger': 'Hamburger', 'smokie': 'Hot dog', 'sandwich': 'Sandwich',
  'pizza': 'Pizza', 'flatbread': 'Flatbread', 'curry': 'Curry rice', 'pilau': 'Cooked rice', 'stew': 'Pot of food',
  'chips': 'French fries', 'samosa': 'Dumpling', 'salad': 'Green salad',
  'mango': 'Mango', 'passion': 'Tropical drink', 'watermelon': 'Watermelon', 'pineapple': 'Pineapple', 'avocado': 'Avocado',
  'lemon': 'Lemon', 'orange': 'Tangerine', 'milkshake': 'Cup with straw',
  'chai': 'Teacup without handle', 'coffee': 'Hot beverage', 'mandazi': 'Doughnut', 'ice-cream': 'Soft ice cream', 'cake': 'Shortcake',
};
const HERO = ['nyama-choma', 'burger', 'pizza', 'passion', 'shawarma'];

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  for (const [slug, name] of Object.entries(IMAGES)) {
    const file = name.toLowerCase().replaceAll(' ', '_');
    const res = await fetch(`${BASE}/assets/${encodeURIComponent(name)}/3D/${file}_3d.png`);
    if (!res.ok) throw new Error(`${name}: HTTP ${res.status}`);
    const png = Buffer.from(await res.arrayBuffer());
    await sharp(png).resize(160, 160).webp({ quality: 82, alphaQuality: 90 }).toFile(path.join(OUT, `${slug}.webp`));
    if (HERO.includes(slug)) await sharp(png).resize(256, 256).webp({ quality: 85, alphaQuality: 90 }).toFile(path.join(OUT, `${slug}-lg.webp`));
    process.stdout.write('.');
  }
  const lic = await (await fetch(`${BASE}/LICENSE`)).text();
  fs.writeFileSync(path.join(OUT, 'LICENSE.txt'), 'Food illustrations: Microsoft Fluent Emoji (https://github.com/microsoft/fluentui-emoji)\n\n' + lic);
  console.log('\nSaved', Object.keys(IMAGES).length, 'images to site/img/food/');
})();
