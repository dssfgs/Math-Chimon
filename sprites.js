// sprites.js — 內嵌 SVG 原創像素畫繪製模組（無外部圖片依賴）

function renderPixelGrid(rows, palette, ariaLabel = '像素角色', extraClass = '') {
  const height = rows.length;
  const width = rows[0].length;
  const rects = [];

  for (let y = 0; y < height; y++) {
    const row = rows[y];
    let x = 0;
    while (x < width) {
      const ch = row[x];
      const color = palette[ch];
      if (!color) {
        x++;
        continue;
      }
      // 合併同行相鄰同色像素，減少 SVG 節點數
      let run = 1;
      while (x + run < width && row[x + run] === ch) {
        run++;
      }
      rects.push(`<rect x="${x}" y="${y}" width="${run}" height="1" fill="${color}"/>`);
      x += run;
    }
  }

  return `<svg class="pixel-svg ${extraClass}" viewBox="0 0 ${width} ${height}" shape-rendering="crispEdges" role="img" aria-label="${ariaLabel}" xmlns="http://www.w3.org/2000/svg">${rects.join('')}</svg>`;
}

// 1. 玩家角色（背影）：身穿香港中學校服背影的「文言訓練家」
const PLAYER_BACK_GRID = [
  '......KKKKKK......',
  '....KKHHHHHHKK....',
  '...KHHHHHHHHHHK...',
  '..KHHhHHHHHHhHHK..',
  '..KHHHHHHHHHHHHK..',
  '..KHHHHHHHHHHHHK..',
  '..KHHHHHHHHHHHHK..',
  '...KHHSSSSSSHHK...',
  '....KKSSSSSSKK....',
  '...KWWKBBBBKWWK...',
  '..KWWWWKBBKWWWWK..',
  '.KWWWWWWKKWWWWWWK.',
  '.KWWgWWWWWWWWgWWK.',
  '.KWWgWWWTTWWAgWWK.',
  '.KWWgWWWTTWWAgWWK.',
  '.KWWgWWWWWWWWgWWK.',
  '..KWWWWWWWWWWWWK..',
  '..KBBBBBBBBBBBBK..'
];

const PLAYER_PALETTE = {
  K: '#181e2c', // 輪廓黑
  H: '#272c3d', // 黑髮主色
  h: '#46506b', // 頭髮高光
  S: '#f2c79d', // 頸部膚色
  W: '#f7f9fc', // 白恤衫（香港中學校服）
  g: '#d3dce8', // 恤衫陰影與書包帶
  B: '#223e6b', // 深藍校服領口／褲子
  T: '#c93838', // 紅藍校徽點綴
  A: '#3b6ea5'  // 校徽藍
};

// 2. Lv.1 藍草芽（青藍靈第一階段）
const STAGE1_GRID = [
  '........KK..KK....',
  '.......KGGKKGGK...',
  '......KGGgKGgGGK..',
  '.......KKgKgGKK...',
  '.........KGGK.....',
  '......KKKKKKK.....',
  '.....KBBBBBBBK....',
  '....KBBbBBBBBBK...',
  '...KBBbBBBBBBBBK..',
  '...KBBBBBBBBBBBK..',
  '...KBBKWBBBWKBBK..',
  '...KBBKKBBBKKBBK..',
  '...KBPBBBBBBBPBK..',
  '....KBBBBBBBBBK...',
  '....KddddddddDK...',
  '.....KKK...KKK....'
];

const STAGE1_PALETTE = {
  K: '#162030',
  G: '#35b872', // 嫩草綠
  g: '#7ef0a8', // 葉片高光
  B: '#2b6cb0', // 蓼藍青
  b: '#63b3ed', // 青藍高光
  W: '#ffffff', // 眼白
  P: '#f687b3', // 腮紅
  d: '#1d497a', // 底部陰影
  D: '#1a365d'
};

// 3. Lv.2 冰寒靈（青藍靈第二階段）
const STAGE2_GRID = [
  '........KK........',
  '.......KCCK.......',
  '....KK.KCCK.KK....',
  '...KCCKKWWKKCCK...',
  '....KCCKCCKCCK....',
  '.....KCCCCCCK.....',
  '....KCCWCCWCCK....',
  '...KCCCBBBBCCCK...',
  '..KCCBBBBBBBBCCK..',
  '..KCCBKWBBWKBCCK..',
  '..KCCBKWBBWKBCCK..',
  '...KCBBBBBBBBK....',
  '....KBBCCCCBBK....',
  '....K.KBBBBK.K....',
  '...K..KCCCCK..K...',
  '.......KKKK.......'
];

const STAGE2_PALETTE = {
  K: '#142338',
  C: '#5ce1e6', // 冰晶青
  W: '#eefcff', // 霜雪高光
  B: '#2563eb'  // 寒冰深藍
};

// 4. Lv.3 館主荀子與「積土巨龍」（24×20 BOSS 像素圖）
const STAGE3_GRID = [
  '............KK....KK....',
  '...........KGGK..KGGK...',
  '..........KCCCKKKCCCK...',
  '.........KCCCCCCCCCCCK..',
  '........KCCKYKCCCKYKCCK.',
  '........KCCCCCCCCCCCCCK.',
  '....KKKK.KCCWWKCKWWCCK..',
  '...KRRRRK.KBBBBBBBBBK...',
  '..KRRKKRRK.KTTTTTTTK....',
  '...KSSSSK.KTTBBBBTTTK...',
  '...KSKKSK.KTTTTTTTTTK...',
  '...KSSSSKKTTOOOOOOTTK...',
  '..KKWWWWKKTTBBBBBBTTK...',
  '.KBBBBBBBBKTTTTTTTTTK...',
  '.KBByBBByBKTTTOOOOTTTK..',
  '.KBBWWWWBBKTTTTTTTTTTK..',
  '.KBBBBBBBBKKBBBBBBBBK...',
  '..KBBBBBBK..KTTTTTTK....',
  '..KddKKddK...KK..KK.....',
  '..KKK..KKK..............'
];

const STAGE3_PALETTE = {
  K: '#161b26',
  R: '#2c3e50', // 荀子儒冠
  S: '#f4cba0', // 荀子膚色
  W: '#f0f4f8', // 白鬚與竹簡白邊
  B: '#1e4e79', // 荀子深青儒袍與龍鱗青
  y: '#d9a441', // 竹簡與金飾
  C: '#38bdf8', // 青藍龍首與龍氣
  G: '#f6c445', // 龍角金
  Y: '#fde047', // 巨龍金眼
  T: '#9c6644', // 積土成山土褐色
  O: '#c68b59', // 積土亮面
  d: '#1b263b'  // 袍底陰影
};

// 5. 文靈球（書卷紋像素精靈球）
const SPIRIT_BALL_GRID = [
  '....KKKKKK....',
  '..KKRRRRRRKK..',
  '.KRRrRRRRRRRK.',
  '.KRRrRRRRRRRK.',
  'KRRRRRRRRRRRRK',
  'KRRRRKKKKRRRRK',
  'KKKKKWWWWKKKKK',
  'KKKKKWGGWKKKKK',
  'KWWWWKKKKWWWWK',
  'KWWWWWWWWWWWWK',
  '.KWWWWWWWWWWK.',
  '.KWWggggggWWK.',
  '..KKggggggKK..',
  '....KKKKKK....'
];

const SPIRIT_BALL_PALETTE = {
  K: '#181e2c',
  R: '#2563eb', // 青藍球蓋
  r: '#7dd3fc', // 高光
  W: '#fbfaf2', // 象牙白下蓋
  g: '#cbd5e1', // 下蓋陰影
  G: '#f59e0b'  // 中央金色書卷扣
};

// 6. 勸學徽章（青藍竹簡與冰晶像素徽章）
const BADGE_QUANXUE_GRID = [
  '......KKKK......',
  '....KKGGGGKK....',
  '...KGGCCCCGGK...',
  '..KGCWWWWWWCGK..',
  '.KGCWBBBBBBWCGK.',
  '.KGCWBCCCCBWCGK.',
  '.KGCWBCWWCBWCGK.',
  '.KGCWBCWWCBWCGK.',
  '.KGCWBCCCCBWCGK.',
  '.KGCWBBBBBBWCGK.',
  '..KGCWWWWWWCGK..',
  '...KGGCCCCGGK...',
  '....KKGGGGKK....',
  '......KKKK......'
];

const BADGE_PALETTE = {
  K: '#1a202c',
  G: '#f59e0b', // 金框
  C: '#38bdf8', // 冰青
  W: '#fef9c3', // 亮光
  B: '#1d4ed8'  // 深藍核心
};

const GYM2_GRID = [
  '................',
  '......KKKK......',
  '.....KGGGGK.....',
  '....KGKWWKGK....',
  '....KGGGGGGK....',
  '...KKOOOOOOKK...',
  '..KOOKOOOOOKOK..',
  '..KOOOKKKOOOOK..',
  '..KOOOWWWWOOOK..',
  '...KOOOOOOOOK...',
  '....KKK..KKK....',
  '.....K....K.....',
  '................',
  '................',
  '................',
  '................'
];
const GYM2_PALETTE = { K: '#162030', G: '#3d9a4a', W: '#f8fafc', O: '#e07a2f' };

const GYM3_GRID = [
  '.KK..........KK.',
  'KOOK........KOOK',
  'KOOOK......KOOOK',
  '.KOOKKKKKKKOOK..',
  '..KOOOOOOOOOK...',
  '..KOWWKKWWOOK...',
  '..KOKKKKKKOOK...',
  '..KOWWPPWWOOK...',
  '...KOOOOOOOK....',
  '....KKKKKKK.....',
  '.....K...K......',
  '.....KKKKK......',
  '................',
  '................',
  '................',
  '................'
];
const GYM3_PALETTE = { K: '#162030', O: '#f08a2a', W: '#fff7ea', P: '#e11d48' };

const GYM4_GRID = [
  '................',
  '......KKKK......',
  '.....KYYYYK.....',
  '....KYYWWYYK....',
  '.KKK.KYYYYK.KKK.',
  'KRRKKYYYYYYKKRRK',
  'KRRK.KYYYYK.KRRK',
  '.KK..KYYYYK..KK.',
  '.....KYYYYK.....',
  '......KKKK......',
  '......K..K......',
  '......K..K......',
  '................',
  '................',
  '................',
  '................'
];
const GYM4_PALETTE = { K: '#162030', Y: '#f6c445', W: '#fffbeb', R: '#e11d48' };

const GYM5_GRID = [
  'KK............KK',
  'KGGK........KGGK',
  'KGWWKK....KKWWGK',
  '.KGKKGGGGGGKKGK.',
  '..KGGGGGGGGGGK..',
  '..KGGWWWWWWGGK..',
  '..KGKWWKKWWKGK..',
  '...KGGGGGGGGK...',
  '....KGGGGGGK....',
  '.....KKKKKK.....',
  '......K..K......',
  '......KKKK......',
  '................',
  '................',
  '................',
  '................'
];
const GYM5_PALETTE = { K: '#162030', G: '#8b93a7', W: '#f8fafc' };

const GYM6_GRID = [
  '......KK........',
  '.....KPPK..KK...',
  '....KPPPPKKPPK..',
  '...KPPGWPPPPPK..',
  '...KPPPPPPPPPK..',
  '..KKPPWWKWWPPK..',
  '.KGGKPPPPPPPK...',
  '.KGGKKPPPPPK....',
  '...KPPPPPPPK....',
  '....KPPPPPK.....',
  '.....KK..KK.....',
  '......K..K......',
  '................',
  '................',
  '................',
  '................'
];
const GYM6_PALETTE = { K: '#162030', P: '#7c3aed', W: '#f5f3ff', G: '#f6c445' };

const GYM7_GRID = [
  '................',
  '....KKKKKK......',
  '...KGGGGGGK.....',
  '..KGGWWGGGGK....',
  '..KGKGGKGGGGKK..',
  '...KGGGGGGGGGGK.',
  '....KGGGGGGGGGK.',
  '.....KYYYYYYYYK.',
  '......KYYYYYYK..',
  '.......KKKKKK...',
  '......K.........',
  '......K.........',
  '................',
  '................',
  '................',
  '................'
];
const GYM7_PALETTE = { K: '#162030', G: '#16a34a', W: '#f8fafc', Y: '#fde68a' };

const GYM8_GRID = [
  '................',
  '......KKKK......',
  '.....KGGGGK.....',
  '....KGKGGKGK....',
  '....KGGGGGGK....',
  '..KKKGGGGGGKKK..',
  '.KBBKGGWWGGKBBK.',
  '.KBBKKGGGGKKBBK.',
  '..KK.KGGGGK.KK..',
  '.....KGGGGK.....',
  '......KKKK......',
  '......K..K......',
  '................',
  '................',
  '................',
  '................'
];
const GYM8_PALETTE = { K: '#162030', G: '#15803d', W: '#ecfccb', B: '#c2814a' };

const GYM9_GRID = [
  '....KKKKKKKK....',
  '...KYYYYYYYYK...',
  '..KYYKKYYYYYYK..',
  '.KYYKWWKYYYYYYK.',
  '.KYYYYKKYYYYYYK.',
  '.KYYYYYYYYYYYYK.',
  '..KYYYPPPYYYYK..',
  '..KYYYYYYYYYYK..',
  '...KKYYYYYYKK...',
  '.....KYYYYK.....',
  '......KKKK......',
  '......K..K......',
  '................',
  '................',
  '................',
  '................'
];
const GYM9_PALETTE = { K: '#162030', Y: '#f5b942', W: '#fff7ea', P: '#f8fafc' };

const GYM10_GRID = [
  '................',
  '......KKKK......',
  '.....KWWWWK.....',
  '....KWWKKWWK....',
  '.KKKKWWWWWWKKKK.',
  'KBBBKWWWWWWKBBBK',
  'KBBK.KYYYYK.KBBK',
  '.KK..KYYYYK..KK.',
  '.....KYYYYK.....',
  '......KKKK......',
  '......K..K......',
  '......KKKK......',
  '................',
  '................',
  '................',
  '................'
];
const GYM10_PALETTE = { K: '#162030', W: '#f8fafc', B: '#92400e', Y: '#f6c445' };

const GYM11_GRID = [
  '..KK......KK....',
  '.KBBK....KBBK...',
  '.KBBKKKKKKBBK...',
  '.KBBBBBBBBBBK...',
  '.KBBWWKKWWBBK...',
  '.KBBKKKKKKBBK...',
  '..KBBBBBBBBK....',
  '..KBCCCCCCBK....',
  '..KBBBBBBBBK....',
  '...KBBBBBBK.....',
  '....KK..KK......',
  '....K....K......',
  '................',
  '................',
  '................',
  '................'
];
const GYM11_PALETTE = { K: '#162030', B: '#9a5b32', W: '#f8fafc', C: '#f3d2b3' };

const ENEMIES = {
  gym1: { grid: STAGE1_GRID, palette: STAGE1_PALETTE, label: '指數芽' },
  gym2: { grid: GYM2_GRID, palette: GYM2_PALETTE, label: '因式蟲' },
  gym3: { grid: GYM3_GRID, palette: GYM3_PALETTE, label: '百分狐' },
  gym4: { grid: GYM4_GRID, palette: GYM4_PALETTE, label: '變分鳥' },
  gym5: { grid: GYM5_GRID, palette: GYM5_PALETTE, label: '方程狼' },
  gym6: { grid: GYM6_GRID, palette: GYM6_PALETTE, label: '圖像龍' },
  gym7: { grid: GYM7_GRID, palette: GYM7_PALETTE, label: '數列蛇' },
  gym8: { grid: GYM8_GRID, palette: GYM8_PALETTE, label: '坐標龜' },
  gym9: { grid: GYM9_GRID, palette: GYM9_PALETTE, label: '圓形獅' },
  gym10: { grid: GYM10_GRID, palette: GYM10_PALETTE, label: '三角鷹' },
  gym11: { grid: GYM11_GRID, palette: GYM11_PALETTE, label: '立體熊' },
  gym12: { grid: STAGE3_GRID, palette: STAGE3_PALETTE, label: '統計龍' },
  stage1: { grid: STAGE1_GRID, palette: STAGE1_PALETTE, label: '指數芽' },
  stage2: { grid: GYM2_GRID, palette: GYM2_PALETTE, label: '因式蟲' },
  stage3: { grid: STAGE3_GRID, palette: STAGE3_PALETTE, label: '統計龍' }
};

export function getPlayerSprite() {
  return renderPixelGrid(PLAYER_BACK_GRID, PLAYER_PALETTE, '身穿香港中學校服背影的數學訓練家', 'sprite-player');
}

// 把調色盤按色相旋轉，讓同一隻算靈可以有不同顏色的課題分身。
// 接近黑、白、灰的顏色（輪廓、眼白）不動，免得輪廓走色。
function rotateHex(hex, degrees) {
  const m = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!m) return hex;
  const n = parseInt(m[1], 16);
  const r = (n >> 16) / 255;
  const g = ((n >> 8) & 255) / 255;
  const b = (n & 255) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  if (d < 0.08 || l < 0.16) return hex;
  const sat = d / (1 - Math.abs(2 * l - 1));
  let h;
  if (max === r) h = ((g - b) / d) % 6;
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  h = (h * 60 + degrees + 720) % 360;
  const c = (1 - Math.abs(2 * l - 1)) * sat;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const base = l - c / 2;
  const seg = Math.floor(h / 60);
  const rgb = [[c, x, 0], [x, c, 0], [0, c, x], [0, x, c], [x, 0, c], [c, 0, x]][seg] || [c, x, 0];
  return '#' + rgb
    .map((v) => Math.round((v + base) * 255).toString(16).padStart(2, '0'))
    .join('');
}

const paletteCache = new Map();

function rotatedPalette(baseId, palette, degrees) {
  const key = `${baseId}@${degrees}`;
  if (!paletteCache.has(key)) {
    const next = {};
    Object.entries(palette).forEach(([ch, color]) => {
      next[ch] = rotateHex(color, degrees);
    });
    paletteCache.set(key, next);
  }
  return paletteCache.get(key);
}

// spriteId 可寫成「gym3」或「gym3@120」。@ 後面是色相旋轉角度。
export function getEnemySprite(spriteId, label) {
  const [baseId, hueText] = String(spriteId || 'gym1').split('@');
  const spec = ENEMIES[baseId] || ENEMIES.gym1;
  const hue = Number(hueText) || 0;
  const palette = hue ? rotatedPalette(baseId, spec.palette, hue) : spec.palette;
  const extra = baseId === 'gym12' || baseId === 'stage3' ? 'sprite-enemy sprite-boss' : 'sprite-enemy';
  return renderPixelGrid(spec.grid, palette, label || spec.label, extra);
}

export function getSpiritBallSprite() {
  return renderPixelGrid(SPIRIT_BALL_GRID, SPIRIT_BALL_PALETTE, '文靈球像素圖示', 'sprite-ball');
}

export function getBadgeSprite() {
  return renderPixelGrid(BADGE_QUANXUE_GRID, BADGE_PALETTE, '勸學徽章像素圖示', 'sprite-badge');
}
