// Composes App Store screenshots from raw simulator captures.
// Usage: node scripts/store-screenshots/build.js <rawDir> <outDir>
// rawDir must contain: iphone_home_light.png, iphone_settings_light.png, iphone_home_dark.png,
//                      ipad_home_light.png, ipad_settings_light.png, ipad_home_dark.png
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const [rawDir, outDir] = process.argv.slice(2).map((p) => path.resolve(p));
if (!rawDir || !outDir) {
  console.error('usage: build.js <rawDir> <outDir>');
  process.exit(1);
}

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const root = path.resolve(__dirname, '../..');
const font = (p) => 'file://' + path.join(root, 'node_modules', p);
const asset = (p) => 'file://' + path.join(root, 'assets/images', p);
const raw = (name) => 'file://' + path.join(rawDir, name);

const COLORS = {
  paper: '#FFF8EA',
  ink: '#371533',
  coral: '#E58072',
  teal: '#8EB7BF',
  sand: '#F8E2B3',
  charcoal: '#1B1917',
  cream: '#F3E9D8',
};

const DEVICES = {
  'iphone-6.5': { width: 1284, height: 2778, rawWidth: 1290, rawHeight: 2796, prefix: 'iphone', radius: 150, deviceWidth: 1010, top: 760, headline: 104, sub: 44, pad: 96 },
  'ipad-13': { width: 2064, height: 2752, rawWidth: 2064, rawHeight: 2752, prefix: 'ipad', radius: 56, deviceWidth: 1640, top: 720, headline: 132, sub: 54, pad: 140 },
};

// Card face rectangles (outline included, offset shadow excluded), measured from the demo-mode captures.
const CROPS = {
  iphone: { hero: [60, 544, 1158, 798], week: [60, 1864, 1158, 510], radius: 78, lift: 12 },
  ipad: { hero: [472, 292, 1112, 532], week: [472, 1172, 1112, 340], radius: 52, lift: 8 },
};

const SLIDES = [
  { bg: 'sand', fg: 'ink', title: 'Drink more water.\nActually.', sub: 'One tap to log a sip. Watch the glass fill up.', shot: 'home_light' },
  { bg: 'teal', fg: 'ink', title: 'Nudges only while\nyou’re awake.', sub: 'Pick your hours. No reminders at 3 AM.', shot: 'settings_light' },
  { bg: 'coral', fg: 'ink', title: 'Keep the\nstreak alive.', sub: 'Seven days at a glance, and a streak worth protecting.', shot: 'home_light', cards: ['hero', 'week'] },
  { bg: 'charcoal', fg: 'cream', title: 'Easy on the eyes\nafter dark.', sub: 'Follows your system appearance.', shot: 'home_dark' },
  { bg: 'paper', fg: 'ink', title: 'No account.\nNo ads. Just water.', sub: 'Everything stays on your device.', mascot: true },
];

function bubbles(w, h, color, opacity) {
  const spots = [
    [-0.08, 0.05, 0.28],
    [0.82, 0.12, 0.16],
    [0.9, 0.42, 0.22],
    [0.05, 0.55, 0.1],
    [-0.05, 0.82, 0.3],
    [0.7, 0.9, 0.14],
  ];
  return spots
    .map(([x, y, s]) => {
      const d = Math.round(w * s);
      return `<div style="position:absolute;left:${Math.round(w * x)}px;top:${Math.round(h * y)}px;width:${d}px;height:${d}px;border-radius:50%;background:${color};opacity:${opacity}"></div>`;
    })
    .join('');
}

function page(dev, slide) {
  const { width, height, rawWidth, rawHeight, radius, deviceWidth, top, headline, sub, pad } = dev;
  const bg = COLORS[slide.bg];
  const fg = COLORS[slide.fg];
  const line = slide.bg === 'charcoal' ? COLORS.cream : COLORS.ink;
  const shadow = slide.bg === 'charcoal' ? '#0B0A09' : COLORS.ink;
  const lift = Math.round(width * 0.018);
  const border = Math.round(width * 0.007);
  const scale = deviceWidth / rawWidth;
  const deviceHeight = Math.round(rawHeight * scale);
  const bubbleColor = slide.bg === 'charcoal' ? COLORS.sand : slide.bg === 'paper' ? COLORS.sand : '#FFFFFF';
  const bubbleOpacity = slide.bg === 'charcoal' ? 0.06 : slide.bg === 'paper' ? 0.7 : slide.bg === 'sand' ? 0.35 : 0.22;

  let body;
  if (slide.mascot) {
    const m = Math.round(width * 0.62);
    body = `
      <div style="position:absolute;left:50%;top:${top + Math.round(height * 0.02)}px;transform:translateX(-50%);width:${m}px;text-align:center">
        <img src="${asset('mascot.png')}" style="width:${m}px;height:${m}px;object-fit:contain">
        <div style="font-family:Fredoka;font-weight:700;font-size:${Math.round(headline * 1.1)}px;color:${fg};margin-top:${Math.round(pad * 0.2)}px;letter-spacing:-1px">hydrate me</div>
      </div>`;
  } else if (slide.cards) {
    // Floating card stickers cropped straight out of the capture.
    const crops = CROPS[dev.prefix];
    const s = (width * 0.86) / crops.hero[2];
    let y = top - Math.round(height * 0.04);
    const tilt = [-1.5, 1.5];
    body = slide.cards
      .map((key, i) => {
        const [cx, cy, cw, ch] = crops[key];
        const w = Math.round(cw * s);
        const h = Math.round(ch * s);
        const html = `
      <div style="position:absolute;left:50%;top:${y}px;width:${w}px;height:${h}px;margin-left:${-Math.round(w / 2)}px;transform:rotate(${tilt[i % 2]}deg);border-radius:${Math.round(crops.radius * s)}px;overflow:hidden;box-shadow:${Math.round(crops.lift * s)}px ${Math.round(crops.lift * s)}px 0 0 ${shadow}">
        <img src="${raw(`${dev.prefix}_${slide.shot}.png`)}" style="position:absolute;left:${-Math.round(cx * s)}px;top:${-Math.round(cy * s)}px;width:${Math.round(rawWidth * s)}px;height:${Math.round(rawHeight * s)}px;display:block">
      </div>`;
        y += h + Math.round(height * 0.05);
        return html;
      })
      .join('');
  } else {
    body = `
      <div style="position:absolute;left:50%;top:${top}px;transform:translateX(-50%);width:${deviceWidth}px;height:${deviceHeight}px;border-radius:${radius}px;box-shadow:0 0 0 ${border}px ${line}, ${lift}px ${lift}px 0 ${border}px ${shadow};overflow:hidden">
        <img src="${raw(`${dev.prefix}_${slide.shot}.png`)}" style="width:100%;height:100%;display:block">
      </div>`;
  }

  const title = slide.title.replace(/\n/g, '<br>');
  return `<!doctype html><html><head><meta charset="utf-8"><style>
    @font-face{font-family:Fredoka;font-weight:700;src:url(${font('@expo-google-fonts/fredoka/700Bold/Fredoka_700Bold.ttf')})}
    @font-face{font-family:Nunito;font-weight:600;src:url(${font('@expo-google-fonts/nunito/600SemiBold/Nunito_600SemiBold.ttf')})}
    html,body{margin:0;padding:0}
    body{width:${width}px;height:${height}px;overflow:hidden;background:${bg};position:relative;font-family:Nunito}
    .title{position:absolute;left:${pad}px;right:${pad}px;top:${Math.round(height * 0.075)}px;font-family:Fredoka;font-weight:700;font-size:${headline}px;line-height:1.02;letter-spacing:-1.5px;color:${fg}}
    .sub{position:absolute;left:${pad}px;right:${pad}px;top:${Math.round(height * 0.075) + Math.round(headline * 2.25)}px;font-size:${sub}px;line-height:1.35;color:${fg};opacity:.82;max-width:${Math.round(width * 0.8)}px}
  </style></head><body>
    ${bubbles(width, height, bubbleColor, bubbleOpacity)}
    <div class="title">${title}</div>
    <div class="sub">${slide.sub}</div>
    ${body}
  </body></html>`;
}

for (const [name, dev] of Object.entries(DEVICES)) {
  const dir = path.join(outDir, name);
  fs.mkdirSync(dir, { recursive: true });
  SLIDES.forEach((slide, i) => {
    const html = path.join(dir, `.slide-${i + 1}.html`);
    const png = path.join(dir, `${String(i + 1).padStart(2, '0')}.png`);
    fs.writeFileSync(html, page(dev, slide));
    execFileSync(CHROME, [
      '--headless=new',
      '--disable-gpu',
      '--hide-scrollbars',
      '--force-device-scale-factor=1',
      `--window-size=${dev.width},${dev.height}`,
      '--virtual-time-budget=4000',
      `--screenshot=${png}`,
      'file://' + html,
    ], { stdio: 'ignore' });
    fs.unlinkSync(html);
    console.log('wrote', path.relative(root, png));
  });
}
