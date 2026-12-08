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
  K: '#181e2c',
  H: '#272c3d',
  h: '#46506b',
  S: '#f2c79d',
  W: '#f7f9fc',
  g: '#d3dce8',
  B: '#223e6b',
  T: '#c93838',
  A: '#3b6ea5'
};

// Simplified for push - full version in local
function getPlayerSprite() {
  return renderPixelGrid(PLAYER_BACK_GRID, PLAYER_PALETTE, '數學訓練家');
}

function getEnemySprite(id) {
  return renderPixelGrid(PLAYER_BACK_GRID, PLAYER_PALETTE, id);
}

function getBadgeSprite() {
  return '<svg class="pixel-svg" viewBox="0 0 16 16"><rect width="16" height="16" fill="#f6ad55"/></svg>';
}

function getSpiritBallSprite() {
  return '<svg class="pixel-svg" viewBox="0 0 16 16"><circle cx="8" cy="8" r="7" fill="#e53e3e"/></svg>';
}
