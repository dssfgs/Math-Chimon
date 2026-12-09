// app.js — 中文小精寶核心遊戲狀態機與控制器（ES Module）

import { audio } from './audio.js';
import {
  getPlayerSprite,
  getEnemySprite,
  getSpiritBallSprite,
  getBadgeSprite
} from './sprites.js?v=10';

const PROGRESS_STORAGE_KEY = 'chinesemon_progress_v1';
const OPTION_LABELS = ['A', 'B', 'C', 'D'];
const TOTAL_GYMS = 12;
const QUICK_MODE_PER_STAGE = 5;

const STAGE_VISUAL_META = {
  1: { spriteId: 'stage1', attackName: '指數爆發', isBoss: false },
  2: { spriteId: 'stage2', attackName: '幾何切割', isBoss: false },
  3: { spriteId: 'stage3', attackName: '數據洪流', isBoss: true }
};

const SECTION_NOTES = {
  1: [
    String.raw`指數定律：$a^m \cdot a^n = a^{m+n}$，$\dfrac{a^m}{a^n} = a^{m-n}$，$(a^m)^n = a^{mn}$。`,
    String.raw`$a^0 = 1$（$a \ne 0$），$a^{-n} = \dfrac{1}{a^n}$，$a^{m/n} = \sqrt[n]{a^m}$。`,
    String.raw`對數：$\log_a (xy) = \log_a x + \log_a y$，$\log_a \dfrac{x}{y} = \log_a x - \log_a y$，$\log_a (x^n) = n\log_a x$。`,
    String.raw`換底：$\log_a b = \dfrac{1}{\log_b a} = \dfrac{\log_c b}{\log_c a}$。真數必須為正，底數為正且不等於 $1$。`,
    String.raw`進制轉換：二進制與十六進制按位值展開為 $2^n$ 或 $16^n$ 之和（$\mathrm{A}=10,\dots,\mathrm{F}=15$）。`,
    String.raw`複數：$i^2 = -1$，$i^4 = 1$；分母有 $a+bi$ 時上下同乘共軛複數 $a-bi$ 化為實數分母。`
  ],
  2: [
    String.raw`換主項：先處理分母和根號，兩邊做同一運算，最後只留主項在一邊。`,
    String.raw`恆等式用比較係數，或代入方便的數（例如 $0$、$1$、$-1$）求未知係數。`,
    String.raw`因式分解先提公因式，再試平方差 $a^2 - b^2 = (a-b)(a+b)$、完全平方和十字相乘。`,
    String.raw`立方和差：$a^3 \pm b^3 = (a \pm b)(a^2 \mp ab + b^2)$。`,
    String.raw`餘式與因式定理：$f(x)$ 除以 $ax-b$ 的餘數為 $f\!\left(\dfrac{b}{a}\right)$；若整除則餘數為 $0$。`,
    String.raw`H.C.F. 取共同因式的最低次方；L.C.M. 取所有因式的最高次方。`
  ],
  3: [
    String.raw`百分變化 $= \dfrac{\text{新值} - \text{舊值}}{\text{舊值}} \times 100\%$。減去的是舊值，不是新值。`,
    String.raw`盈虧百分率以成本做分母；售價 $=$ 標價 $\times$（$1 -$ 折扣率）。`,
    String.raw`複利 $A = P(1+r)^n$，$r$ 是每一期的利率，$n$ 是期數。`,
    String.raw`連比與速率：先通一公共項再求比；平均速率 $=$ 總路程 $\div$ 總時間。`,
    String.raw`比例尺是圖上距離 : 實際距離，面積比為長度比的平方，先把單位化成一致。`,
    String.raw`近似與誤差：最大絕對誤差 $=$ 準確度單位的一半，實際值滿足下限 $\le x <$ 上限。`
  ],
  4: [
    String.raw`正變 $y = kx$，反變 $y = \dfrac{k}{x}$，聯變 $y = kxz$。`,
    String.raw`部分變：$y = kx + c$，或 $y = \dfrac{k}{x} + c$。常數部分不隨變數改變。`,
    String.raw`先用一組已知值求 $k$（和 $c$），再代入要求的一組。`,
    String.raw`正變的圖像是過原點的直線；反變的圖像是雙曲線，不過原點。`
  ],
  5: [
    String.raw`二次方程 $ax^2 + bx + c = 0$：$x = \dfrac{-b \pm \sqrt{b^2 - 4ac}}{2a}$；判別式 $\Delta = b^2 - 4ac$。`,
    String.raw`兩根之和 $= -\dfrac{b}{a}$，兩根之積 $= \dfrac{c}{a}$。`,
    String.raw`聯立方程用代入法或加減消元法；應用題先設未知數再列式。`,
    String.raw`不等式兩邊乘或除以負數，不等號要轉向。複合不等式分清「及」取交集、「或」取聯集。`,
    String.raw`線性規劃先畫可行域並求各頂點坐標，再代入目標函數找最大或最小值。`
  ],
  6: [
    String.raw`函數求值：$f(g(m))$ 是把 $f(x)$ 中的每個 $x$ 整體代換成 $(g(m))$。`,
    String.raw`$y = a(x-h)^2 + k$ 的頂點是 $(h,k)$，對稱軸是 $x = h$。`,
    String.raw`$y = ax^2 + bx + c$ 的對稱軸是 $x = -\dfrac{b}{2a}$。$a > 0$ 開口向上，$a < 0$ 開口向下。`,
    String.raw`$y$ 截距：令 $x = 0$。$x$ 截距：令 $y = 0$ 再解方程。`,
    String.raw`看圖像先找開口、頂點或對稱軸、截距，再判斷圖像平移或反射後的方程。`
  ],
  7: [
    String.raw`等差通項 $T_n = a + (n-1)d$。和 $S_n = \dfrac{n}{2}\big(2a + (n-1)d\big) = \dfrac{n}{2}(a+l)$。`,
    String.raw`等比通項 $T_n = ar^{n-1}$。$r \ne 1$ 時，$S_n = \dfrac{a(r^n - 1)}{r-1}$。`,
    String.raw`遞歸數列與點子圖案按遞推式逐步順推或反推各項。`,
    String.raw`由 $S_n$ 求 $T_n$：$T_1 = S_1$，$n \ge 2$ 時 $T_n = S_n - S_{n-1}$。`
  ],
  8: [
    String.raw`斜率 $m = \dfrac{y_2 - y_1}{x_2 - x_1}$。平行則斜率相等；垂直則 $m_1 m_2 = -1$。`,
    String.raw`中點 $\left(\dfrac{x_1+x_2}{2}, \dfrac{y_1+y_2}{2}\right)$。距離 $\sqrt{(x_2-x_1)^2 + (y_2-y_1)^2}$。`,
    String.raw`極坐標 $(r,\theta)$ 與直角坐標 $(r\cos\theta, r\sin\theta)$ 互化；旋轉與反射先畫草圖定象限。`,
    String.raw`圓：$(x-h)^2 + (y-k)^2 = r^2$。一般式 $x^2 + y^2 + Dx + Ey + F = 0$，圓心 $\left(-\dfrac{D}{2}, -\dfrac{E}{2}\right)$。`,
    String.raw`到兩點等距的軌跡是垂直平分線；到一定點距離不變的軌跡是圓；外心、垂心與內心善用幾何性質與斜率。`
  ],
  9: [
    String.raw`三角形內角和是 $180^\circ$。外角等於兩個內對角之和。`,
    String.raw`全等與相似：由相似三角形求邊長比、面積比（邊長比的平方）。`,
    String.raw`同弧上的圓周角相等，圓心角是圓周角的兩倍。直徑所對的圓周角是直角。`,
    String.raw`切線垂直於過切點的半徑；交錯弓形：切線與弦的夾角等於弦所對的圓周角。`,
    String.raw`多邊形內角和 $(n-2)\times 180^\circ$，外角和 $360^\circ$；弧長 $= 2\pi r \cdot \dfrac{\theta}{360^\circ}$，扇形面積 $= \pi r^2 \cdot \dfrac{\theta}{360^\circ}$。`
  ],
  10: [
    String.raw`$\sin$、$\cos$、$\tan$ 先對好斜邊、對邊、鄰邊。$\tan \theta = \dfrac{\sin \theta}{\cos \theta}$。`,
    String.raw`正弦公式 $\dfrac{a}{\sin A} = \dfrac{b}{\sin B} = 2R$；餘弦公式 $c^2 = a^2 + b^2 - 2ab\cos C$；面積 $= \dfrac{1}{2}ab\sin C$。`,
    String.raw`三角方程先解基礎三角比再按象限與區間數根的個數；圖像留意週期與振幅。`,
    String.raw`三維三角先找線面角或兩面角的直角三角形；方位角從正北順時針量。`
  ],
  11: [
    String.raw`棱柱體積 $=$ 底面積 $\times$ 高。圓柱 $\pi r^2 h$。錐和棱錐是同底同高棱柱的 $\dfrac{1}{3}$。`,
    String.raw`球體積 $\dfrac{4}{3}\pi r^3$，球表面積 $4\pi r^2$。`,
    String.raw`相似立體：長度比 $k$，表面積比 $k^2$，體積比 $k^3$；平截頭體用大錐減小錐。`,
    String.raw`求積先確認底和對應的高，表面面積留意有否蓋面，單位先化成一致。`
  ],
  12: [
    String.raw`平均、中位數、眾數量度集中趨勢；分佈域 $=$ 最大 $-$ 最小，四分位數間距 $= Q_3 - Q_1$。`,
    String.raw`標準分 $z = \dfrac{x - \mu}{\sigma}$；每個數據加常數時方差不變，乘 $k$ 時標準差乘 $|k|$、方差乘 $k^2$。`,
    String.raw`幹葉圖、框線圖及棒形圖先數總頻數再定 $Q_1$、中位數與 $Q_3$。`,
    String.raw`排列 $P^n_r$ 計較次序，組合 $C^n_r$ 不計次序；「不相鄰」用插空法，「至少」常用補集計算。`,
    String.raw`概率在 $0$ 與 $1$ 之間，互斥相加、獨立相乘，$P(A') = 1 - P(A)$。`
  ]
};

let notesStage = 1;
let notesFlash = '';

// 全域狀態
let gymData = null;
let selectedMode = 'quick'; // 'quick' (9 題隨機) | 'all' (58 題順序)
let progress = loadProgress();
let resetConfirmTimer = null;
let typewriterTimer = null;
let typewriterFullText = '';

const battle = {
  mode: 'quick',
  potions: 0,
  runStages: [],
  stageIndex: 0,
  questionIndexInStage: 0,
  globalQuestionIndex: 0,
  totalQuestions: 0,
  playerHp: 100,
  maxPlayerHp: 100,
  enemyHp: 100,
  stageCorrectCount: 0,
  combo: 0,
  correctCount: 0,
  answeredCount: 0,
  mistakes: [],
  locked: false
};

// DOM 節點快取
const el = {
  // 頂部工具列
  btnBackHome: document.getElementById('btn-back-home'),
  topScreenLabel: document.getElementById('top-screen-label'),
  btnMute: document.getElementById('btn-mute'),
  muteIcon: document.getElementById('mute-icon'),
  muteText: document.getElementById('mute-text'),

  // 五個畫面
  screens: {
    home: document.getElementById('screen-home'),
    battle: document.getElementById('screen-battle'),
    capture: document.getElementById('screen-capture'),
    pokedex: document.getElementById('screen-pokedex'),
    defeat: document.getElementById('screen-defeat')
  },

  // 主頁
  homePlayerSprite: document.getElementById('home-player-sprite'),
  homeEnemySprite: document.getElementById('home-enemy-sprite'),
  homeBadgeIcon: document.getElementById('home-badge-icon'),
  homeBadgeCount: document.getElementById('home-badge-count'),
  homeBestAccuracy: document.getElementById('home-best-accuracy'),
  homeBankInfo: document.getElementById('home-bank-info'),
  modeQuick: document.getElementById('mode-quick'),
  modeAll: document.getElementById('mode-all'),
  btnEnterGym: document.getElementById('btn-enter-gym'),
  btnOpenPokedex: document.getElementById('btn-open-pokedex'),
  btnResetProgress: document.getElementById('btn-reset-progress'),

  // 戰鬥畫面
  battleArena: document.getElementById('battle-arena'),
  attackFlash: document.getElementById('attack-flash'),
  enemyName: document.getElementById('enemy-name'),
  enemyLevel: document.getElementById('enemy-level'),
  enemyElement: document.getElementById('enemy-element'),
  stageIndicator: document.getElementById('stage-indicator'),
  enemyHpBar: document.getElementById('enemy-hp-bar'),
  enemySpriteBox: document.getElementById('enemy-sprite-box'),
  playerSpriteBox: document.getElementById('player-sprite-box'),
  playerHpBar: document.getElementById('player-hp-bar'),
  playerHpText: document.getElementById('player-hp-text'),
  comboBadge: document.getElementById('combo-badge'),
  questionProgress: document.getElementById('question-progress'),
  healActionRow: document.getElementById('heal-action-row'),
  btnUsePotion: document.getElementById('btn-use-potion'),
  potionCount: document.getElementById('potion-count'),
  dialogBox: document.getElementById('dialog-box'),
  questionTag: document.getElementById('question-tag'),
  typewriterHint: document.getElementById('typewriter-hint'),
  dialogText: document.getElementById('dialog-text'),
  btnReadFigure: document.getElementById('btn-read-figure'),
  questionFigureWrap: document.getElementById('question-figure-wrap'),
  questionFigure: document.getElementById('question-figure'),
  figureReader: document.getElementById('figure-reader'),
  figureReaderStage: document.getElementById('figure-reader-stage'),
  btnCloseFigure: document.getElementById('btn-close-figure'),
  btnZoomIn: document.getElementById('btn-zoom-in'),
  btnZoomOut: document.getElementById('btn-zoom-out'),
  btnZoomReset: document.getElementById('btn-zoom-reset'),
  optionsGrid: document.getElementById('options-grid'),
  optionBtns: [
    document.getElementById('opt-0'),
    document.getElementById('opt-1'),
    document.getElementById('opt-2'),
    document.getElementById('opt-3')
  ],
  correctFeedbackPanel: document.getElementById('correct-feedback-panel'),
  correctComboNote: document.getElementById('correct-combo-note'),
  correctExplanation: document.getElementById('correct-explanation'),
  btnCorrectContinue: document.getElementById('btn-correct-continue'),

  // 收服與徽章畫面
  captureTitle: document.getElementById('capture-title'),
  captureTargetSprite: document.getElementById('capture-target-sprite'),
  captureBallWrap: document.getElementById('capture-ball-wrap'),
  captureStars: document.getElementById('capture-stars'),
  captureMessage: document.getElementById('capture-message'),
  btnThrowBall: document.getElementById('btn-throw-ball'),
  badgeAwardPanel: document.getElementById('badge-award-panel'),
  awardBadgeSprite: document.getElementById('award-badge-sprite'),
  awardBadgeName: document.getElementById('award-badge-name'),
  awardAccuracySummary: document.getElementById('award-accuracy-summary'),
  btnCapturePokedex: document.getElementById('btn-capture-pokedex'),
  btnCaptureHome: document.getElementById('btn-capture-home'),

  // 圖鑑畫面
  pokedexStatusPill: document.getElementById('pokedex-status-pill'),
  pokedexUnlocked: document.getElementById('pokedex-unlocked'),
  dexStageNo: document.getElementById('dex-stage-no'),
  dexNoteTitle: document.getElementById('dex-note-title'),
  dexNoteLead: document.getElementById('dex-note-lead'),
  dexNoteList: document.getElementById('dex-note-list'),
  dexSolutionLinks: document.getElementById('dex-solution-links'),
  dexNoteFlash: document.getElementById('dex-note-flash'),
  dexErrorLead: document.getElementById('dex-error-lead'),
  dexErrorList: document.getElementById('dex-error-list'),
  btnRedoWrongs: document.getElementById('btn-redo-wrongs'),

  // 敗北畫面
  mistakeList: document.getElementById('mistake-list'),
  defeatSub: document.getElementById('defeat-sub'),
  btnRetryGym: document.getElementById('btn-retry-gym'),
  btnDefeatNotes: document.getElementById('btn-defeat-notes'),
  btnDefeatHome: document.getElementById('btn-defeat-home'),

  // 答錯解析彈窗
  modalExplanation: document.getElementById('modal-explanation'),
  modalHpLoss: document.getElementById('modal-hp-loss'),
  modalCounterText: document.getElementById('modal-counter-text'),
  modalUserAnswer: document.getElementById('modal-user-answer'),
  modalCorrectAnswer: document.getElementById('modal-correct-answer'),
  modalExplanationText: document.getElementById('modal-explanation-text'),
  btnModalContinue: document.getElementById('btn-modal-continue')
};

// ==================== 文字安全格式化（支援【關鍵字】高亮） ====================
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatPlain(chunk) {
  return escapeHtml(chunk)
    .replace(/\n/g, '<br>')
    .replace(/【([^】]+)】/g, '<span class="hl-key">$1</span>');
}

function formatRichText(str) {
  if (!str) return '';
  const raw = String(str);
  const parts = [];
  const re = /\$\$([\s\S]+?)\$\$|\$((?:\\.|[^$])+)\$/g;
  let last = 0;
  let match;
  while ((match = re.exec(raw))) {
    parts.push(formatPlain(raw.slice(last, match.index)));
    const tex = (match[1] != null ? match[1] : match[2])
      .replace(/>/g, '>')
      .replace(/</g, '<')
      .replace(/&/g, '&');
    const display = match[1] != null;
    if (typeof katex !== 'undefined') {
      try {
        parts.push(katex.renderToString(tex, { displayMode: display, throwOnError: false }));
      } catch (e) {
        parts.push(escapeHtml(match[0]));
      }
    } else {
      parts.push(escapeHtml(match[0]));
    }
    last = match.index + match[0].length;
  }
  parts.push(formatPlain(raw.slice(last)));
  return parts.join('');
}

function shuffleArray(items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// ==================== 題庫標準化（兼容新舊 JSON 格式） ====================
function normalizeGymData(raw) {
  const gymId = raw.gymId || raw.id || 'quanxue';
  const elementType = raw.elementType || raw.element || '儒家系';
  const badgeName = raw.badgeName || raw.badge?.name || '數學徽章';
  const badgeId = raw.badge?.id || `badge-${gymId}`;

  const allQuestions = Array.isArray(raw.questions) ? raw.questions : [];
  const stages = (raw.stages || []).map((st) => {
    const stageNum = st.stage;
    const visual = STAGE_VISUAL_META[stageNum] || STAGE_VISUAL_META[3];
    const stageQs = Array.isArray(st.questions)
      ? st.questions
      : allQuestions.filter((q) => q.stage === stageNum);

    const normalizedQs = stageQs.map((q) => {
      const optsArray = Array.isArray(q.options)
        ? q.options
        : OPTION_LABELS.map((key) => q.options?.[key] ?? '');
      const letter = String(q.answer || '').trim().toUpperCase();
      const answerIndex =
        typeof q.answerIndex === 'number'
          ? q.answerIndex
          : OPTION_LABELS.includes(letter)
            ? OPTION_LABELS.indexOf(letter)
            : null;

      return {
        id: q.id,
        stage: stageNum,
        section: q.section || st.category || '',
        tag: q.tag || `第 ${stageNum} 關・${q.section || st.category || ''}`,
        question: q.question,
        figure: q.figure || '',
        options: optsArray,
        answerIndex,
        explanation: q.explanation || ''
      };
    });

    return {
      stage: stageNum,
      description: st.description || '',
      isBoss: Boolean(st.isBoss ?? visual.isBoss),
      enemy: {
        name: st.enemy?.name || st.enemyName || `第 ${stageNum} 關算靈`,
        level: st.enemy?.level || st.level || stageNum,
        element: (st.sections && st.sections[0]) || st.enemy?.element || elementType,
        spriteId: st.spriteId || st.enemy?.spriteId || `gym${stageNum}`,
        attackName: st.enemy?.attackName || visual.attackName
      },
      topic: (st.sections && st.sections[0]) || st.description || `第 ${stageNum} 道館`,
      questions: normalizedQs
    };
  });

  const totalQuestions = stages.reduce((sum, s) => sum + s.questions.length, 0);

  return {
    id: gymId,
    totalGyms: raw.totalGyms || TOTAL_GYMS,
    title: raw.title || '《數學核心》（節錄）',
    author: raw.author || '荀子',
    source: raw.source || 'HKDSE Mathematics',
    element: elementType,
    badge: {
      id: badgeId,
      name: badgeName
    },
    spiritName: raw.spiritFamily?.name || '算靈',
    totalQuestions,
    stages,
    pokedex: raw.pokedex || {}
  };
}

// 依模式組裝本場對戰題目（快速精選戰自動排除獨立出現的「承上題」以免語境斷裂）
function buildBattleStages(mode, stageNum) {
  const st = gymData.stages.find((item) => item.stage === Number(stageNum));
  if (!st) return [];
  let picked;
  if (mode === 'all') {
    picked = [...st.questions];
  } else {
    const standalone = st.questions.filter((q) => !String(q.question).startsWith('承上題'));
    const pool = standalone.length ? standalone : st.questions;
    picked = shuffleArray(pool).slice(0, Math.min(QUICK_MODE_PER_STAGE, pool.length));
  }
  return [{ ...st, questions: picked }];
}

// ==================== 本地存檔工具 ====================
function defaultProgress() {
  return {
    badges: [],
    bestAccuracy: null,
    unlockedDex: [],
    wrongs: []
  };
}

function loadProgress() {
  try {
    const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return defaultProgress();
    const parsed = JSON.parse(raw);
    return {
      badges: Array.isArray(parsed.badges) ? parsed.badges : [],
      bestAccuracy: typeof parsed.bestAccuracy === 'number' ? parsed.bestAccuracy : null,
      unlockedDex: Array.isArray(parsed.unlockedDex) ? parsed.unlockedDex : [],
      wrongs: Array.isArray(parsed.wrongs) ? parsed.wrongs.map(Number).filter(Number.isFinite) : []
    };
  } catch {
    return defaultProgress();
  }
}

function saveProgress() {
  try {
    localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // ignore storage errors
  }
}

// ==================== 畫面切換與頂部列 ====================
const SCREEN_LABELS = {
  home: '道館主頁',
  battle: '《數學核心》道館對戰',
  capture: '收服算靈',
  pokedex: '課題筆記',
  defeat: '挑戰結果'
};

function showScreen(name) {
  stopTypewriter();
  closeFigureReader();
  Object.entries(el.screens).forEach(([key, node]) => {
    node.classList.toggle('active', key === name);
  });
  el.topScreenLabel.textContent = SCREEN_LABELS[name] || '中文小精寶';
  el.btnBackHome.classList.toggle('hidden', name === 'home');

  if (name === 'home') {
    renderHome();
  } else if (name === 'pokedex') {
    renderPokedex();
  }
}

function syncMuteButton() {
  if (!el.btnMute) return;
  const muted = audio.isMuted();
  el.btnMute.setAttribute('aria-pressed', String(muted));
  if (el.muteIcon) el.muteIcon.textContent = muted ? '🔇' : '🔊';
  if (el.muteText) el.muteText.textContent = muted ? '已靜音' : '音效開';
}

function syncModeButtons() {
  const isQuick = selectedMode === 'quick';
  if (el.modeQuick) {
    el.modeQuick.classList.toggle('active', isQuick);
    el.modeQuick.setAttribute('aria-checked', String(isQuick));
  }
  if (el.modeAll) {
    el.modeAll.classList.toggle('active', !isQuick);
    el.modeAll.setAttribute('aria-checked', String(!isQuick));
  }
}

// ==================== 畫面 A：主頁渲染 ====================
function renderHome() {
  el.homePlayerSprite.innerHTML = getPlayerSprite();
  const roster = document.getElementById('home-roster');
  if (roster) {
    roster.innerHTML = gymData.stages.map((st) =>
      `<button class="roster-mon" type="button" data-stage="${st.stage}" aria-label="${escapeHtml(st.enemy.name)}">${getEnemySprite(st.enemy.spriteId)}</button>`
    ).join('');
  }
  el.homeBadgeIcon.innerHTML = getBadgeSprite();

  const owned = progress.badges.filter((id) => String(id).startsWith('gym-')).length;
  el.homeBadgeCount.textContent = `${owned} / ${gymData.totalGyms}`;
  el.homeBestAccuracy.textContent =
    progress.bestAccuracy !== null ? `${progress.bestAccuracy}%` : '--%';

  if (el.homeBankInfo) {
    el.homeBankInfo.textContent = `十二道館，共 ${gymData.totalQuestions} 題`;
  }
  if (el.modeQuick) el.modeQuick.textContent = '⚡ 精選 5 題';
  if (el.modeAll) el.modeAll.textContent = '📚 本館全部題目';
  syncModeButtons();
  renderGymList();

  // 還原重置按鈕文字
  clearTimeout(resetConfirmTimer);
  resetConfirmTimer = null;
  el.btnResetProgress.dataset.armed = 'false';
  el.btnResetProgress.textContent = '↺ 重置進度';
}

// ==================== 畫面 B：回合制戰鬥 ====================
function renderGymList() {
  const list = document.getElementById('gym-list');
  if (!list || !gymData) return;
  list.innerHTML = gymData.stages.map((st) => {
    const owned = progress.badges.includes(`gym-${st.stage}`);
    const count = st.questions.length;
    return `<button class="gym-card${owned ? ' owned' : ''}" type="button" data-stage="${st.stage}" ${count ? '' : 'disabled'}>
      <span class="gym-sprite">${getEnemySprite(st.enemy.spriteId)}</span>
      <span class="gym-copy">
        <span class="gym-no">第 ${st.stage} 道館${owned ? '・已過關' : ''}</span>
        <strong class="gym-topic">${escapeHtml(st.topic)}</strong>
        <span class="gym-meta">${escapeHtml(st.enemy.name)}・${count} 題</span>
      </span>
    </button>`;
  }).join('');
}

function wrongIdSet() {
  return new Set((progress.wrongs || []).map(Number));
}

function rememberWrong(id) {
  const n = Number(id);
  if (!Number.isFinite(n)) return;
  if (!Array.isArray(progress.wrongs)) progress.wrongs = [];
  if (progress.wrongs.some((item) => Number(item) === n)) return;
  progress.wrongs.push(n);
  saveProgress();
}

function forgetWrong(id) {
  const n = Number(id);
  if (!Array.isArray(progress.wrongs)) return;
  const next = progress.wrongs.filter((item) => Number(item) !== n);
  if (next.length === progress.wrongs.length) return;
  progress.wrongs = next;
  saveProgress();
}

function stageWrongQuestions(stageNum) {
  const st = gymData && gymData.stages.find((item) => item.stage === Number(stageNum));
  if (!st) return [];
  const ids = wrongIdSet();
  return st.questions.filter((q) => ids.has(Number(q.id)));
}

function paperRef(q) {
  const match = String(q.explanation || '').match(/(20\d\d).*?第\s*(\d+)\s*題/);
  if (!match) return null;
  return { year: match[1], num: Number(match[2]) };
}

function beginBattle(stageNum, questions, mode) {
  const stage = Number(stageNum);
  const st = gymData && gymData.stages.find((item) => item.stage === stage);
  if (!st || !questions.length) return;
  audio.playClick();
  battle.gymStage = stage;
  battle.mode = mode;
  battle.potions = mode === 'all' ? 3 : 0;
  battle.runStages = [{ ...st, questions }];
  battle.stageIndex = 0;
  battle.questionIndexInStage = 0;
  battle.globalQuestionIndex = 0;
  battle.totalQuestions = questions.length;
  battle.playerHp = 100;
  battle.maxPlayerHp = 100;
  battle.enemyHp = 100;
  battle.stageCorrectCount = 0;
  battle.combo = 0;
  battle.correctCount = 0;
  battle.answeredCount = 0;
  battle.mistakes = [];
  battle.locked = false;

  el.playerSpriteBox.innerHTML = getPlayerSprite();
  el.modalExplanation.classList.add('hidden');
  showScreen('battle');
  loadStageEnemy();
  renderCurrentQuestion();
}

function startGymBattle(stageNum) {
  const built = buildBattleStages(selectedMode, stageNum);
  if (!built.length) return;
  beginBattle(stageNum, built[0].questions, selectedMode);
}

function startWrongRedo(stageNum) {
  beginBattle(stageNum, stageWrongQuestions(stageNum), 'redo');
}

function getCurrentStage() {
  return battle.runStages[battle.stageIndex];
}

function getCurrentQuestion() {
  const stage = getCurrentStage();
  return stage.questions[battle.questionIndexInStage];
}

function loadStageEnemy() {
  const stage = getCurrentStage();
  const enemy = stage.enemy;
  battle.enemyHp = 100;
  battle.stageCorrectCount = 0;

  el.enemyName.textContent = enemy.name;
  el.enemyLevel.textContent = `LV.${enemy.level}`;
  el.enemyElement.textContent = enemy.element;
  el.stageIndicator.textContent = battle.mode === 'redo'
    ? `錯題訂正・第 ${stage.stage} 館`
    : `第 ${stage.stage} 道館・${stage.topic || ''}`;

  el.enemySpriteBox.innerHTML = getEnemySprite(enemy.spriteId);
  el.enemySpriteBox.classList.toggle('boss-size', Boolean(stage.isBoss));
  el.enemySpriteBox.classList.add('enemy-idle');

  updateHpBar(el.enemyHpBar, battle.enemyHp);
  updatePlayerStatusUI();
}

function updateHpBar(barEl, percent) {
  const clamped = Math.max(0, Math.min(100, percent));
  barEl.style.width = `${clamped}%`;
  barEl.parentElement.setAttribute('aria-valuenow', String(clamped));
  barEl.classList.remove('hp-high', 'hp-mid', 'hp-low');
  if (clamped > 50) {
    barEl.classList.add('hp-high');
  } else if (clamped > 25) {
    barEl.classList.add('hp-mid');
  } else {
    barEl.classList.add('hp-low');
  }
}

function updatePlayerStatusUI() {
  updateHpBar(el.playerHpBar, (battle.playerHp / battle.maxPlayerHp) * 100);
  el.playerHpText.textContent = `${battle.playerHp} / ${battle.maxPlayerHp}`;
  el.comboBadge.textContent = `COMBO ${battle.combo}`;
  el.questionProgress.textContent = `題目 ${Math.min(battle.globalQuestionIndex + 1, battle.totalQuestions)} / ${battle.totalQuestions}`;

  // 全題庫特訓模式顯示「數學傷藥」補血按鈕
  const showHealBar = battle.mode === 'all';
  el.healActionRow.classList.toggle('hidden', !showHealBar);
  if (showHealBar) {
    el.potionCount.textContent = `x${battle.potions}`;
    el.btnUsePotion.disabled =
      battle.potions <= 0 || battle.playerHp <= 0 || battle.playerHp >= battle.maxPlayerHp;
  }
}

function healPlayer(amount) {
  const before = battle.playerHp;
  battle.playerHp = Math.min(battle.maxPlayerHp, battle.playerHp + amount);
  const gained = battle.playerHp - before;
  if (gained > 0) {
    audio.playHeal();
    triggerTempClass(el.playerSpriteBox, 'anim-player-heal', 580);
    updatePlayerStatusUI();
  }
  return gained;
}

function handleUsePotion() {
  if (battle.mode !== 'all' || battle.potions <= 0) return;
  if (battle.playerHp <= 0 || battle.playerHp >= battle.maxPlayerHp) return;
  battle.potions--;
  healPlayer(50);
}

function renderCurrentQuestion() {
  const q = getCurrentQuestion();
  battle.locked = false;

  el.questionTag.textContent = q.tag;
  el.correctFeedbackPanel.classList.add('hidden');
  el.optionsGrid.classList.remove('hidden');

  q.options.forEach((optText, idx) => {
    const btn = el.optionBtns[idx];
    btn.disabled = false;
    btn.classList.remove('is-correct', 'is-wrong');
    btn.querySelector('.move-text').innerHTML = formatRichText(optText);
  });

  updatePlayerStatusUI();
  startTypewriter(q.question);
  showQuestionFigure(q);
}

// 打字機逐字顯示效果（點擊對話框即時顯示全文與高亮）
function startTypewriter(text) {
  stopTypewriter();
  typewriterFullText = text;
  el.dialogText.textContent = '';
  if (text.includes('$') || text.includes('\\')) {
    finishTypewriter();
    return;
  }
  el.typewriterHint.textContent = '點擊對話框即時顯示全文';

  let idx = 0;
  typewriterTimer = setInterval(() => {
    idx += 2;
    el.dialogText.textContent = typewriterFullText.slice(0, idx);
    if (idx >= typewriterFullText.length) {
      finishTypewriter();
    }
  }, 24);
}

function finishTypewriter() {
  stopTypewriter();
  if (typewriterFullText) {
    el.dialogText.innerHTML = formatRichText(typewriterFullText);
  }
  el.typewriterHint.textContent = '請選擇下方招式作答';
}

function closeFigureReader() {
  if (el.figureReader) el.figureReader.classList.add('hidden');
  document.body.classList.remove('figure-open');
}

let figureScale = 1;
let figurePan = { x: 0, y: 0 };
let figureDrag = null;
let figurePinch = null;
const figurePointers = new Map();
let figureTap = null;

function applyFigureTransform() {
  const target = el.figureReaderStage && el.figureReaderStage.querySelector('.figure-zoom-target');
  if (!target) return;
  target.style.transform = `translate(${figurePan.x}px, ${figurePan.y}px) scale(${figureScale})`;
}

function fitFigure() {
  const stage = el.figureReaderStage;
  const svg = stage && stage.querySelector('svg');
  if (!svg) return;
  const box = svg.viewBox && svg.viewBox.baseVal;
  const aspect = box && box.width && box.height ? box.width / box.height : 1.5;
  const availW = Math.max(48, stage.clientWidth - 12);
  const availH = Math.max(48, stage.clientHeight - 12);
  let width = availW;
  let height = width / aspect;
  if (height > availH) {
    height = availH;
    width = height * aspect;
  }
  svg.style.width = `${width}px`;
  svg.style.height = `${height}px`;
  svg.style.maxWidth = 'none';
  figureScale = 1;
  figurePan = { x: 0, y: 0 };
  applyFigureTransform();
}

function readFigure() {
  const svg = el.questionFigure && el.questionFigure.querySelector('svg');
  if (!svg || !el.figureReaderStage) return;
  audio.playClick();
  const holder = document.createElement('div');
  holder.className = 'figure-zoom-target';
  holder.appendChild(svg.cloneNode(true));
  el.figureReaderStage.innerHTML = '';
  el.figureReaderStage.appendChild(holder);
  el.figureReader.classList.remove('hidden');
  document.body.classList.add('figure-open');
  requestAnimationFrame(fitFigure);
}

function zoomFigure(next) {
  figureScale = Math.min(4, Math.max(0.7, next));
  applyFigureTransform();
}

async function showQuestionFigure(q) {
  closeFigureReader();
  if (!el.questionFigureWrap || !el.questionFigure) return;
  el.questionFigure.innerHTML = '';
  el.questionFigureWrap.classList.add('hidden');
  if (el.btnReadFigure) el.btnReadFigure.classList.add('hidden');
  if (!q.figure) return;
  try {
    const res = await fetch(q.figure);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const svg = await res.text();
    if (!svg.includes('<svg')) throw new Error('not svg');
    el.questionFigure.innerHTML = svg;
    el.questionFigureWrap.classList.remove('hidden');
    if (el.btnReadFigure) el.btnReadFigure.classList.remove('hidden');
  } catch (err) {
    console.error('讀圖失敗：', err);
  }
}

function stopTypewriter() {
  if (typewriterTimer) {
    clearInterval(typewriterTimer);
    typewriterTimer = null;
  }
}

function triggerTempClass(node, className, durationMs = 460) {
  node.classList.remove(className);
  void node.offsetWidth;
  node.classList.add(className);
  setTimeout(() => node.classList.remove(className), durationMs);
}

function handleOptionSelect(selectedIndex) {
  if (battle.locked) return;
  battle.locked = true;
  finishTypewriter();

  const stage = getCurrentStage();
  const q = getCurrentQuestion();
  const isCorrect = q.answerIndex != null && selectedIndex === q.answerIndex;
  battle.answeredCount++;

  el.optionBtns.forEach((btn) => {
    btn.disabled = true;
  });

  if (q.answerIndex == null) {
    el.correctComboNote.textContent = '此題未附官方答案，不計分、不扣血。';
    el.correctExplanation.innerHTML = formatRichText(q.explanation || '');
    el.optionsGrid.classList.add('hidden');
    el.correctFeedbackPanel.classList.remove('hidden');
    battle.answeredCount--;
    return;
  }

  if (isCorrect) {
    battle.correctCount++;
    battle.stageCorrectCount++;
    battle.combo++;
    forgetWrong(q.id);
    el.optionBtns[selectedIndex].classList.add('is-correct');

    const totalStageQs = stage.questions.length;
    const remaining = Math.max(0, totalStageQs - battle.stageCorrectCount);
    battle.enemyHp = Math.round((remaining / totalStageQs) * 100);

    audio.playAttack();
    audio.playHit();
    triggerTempClass(el.playerSpriteBox, 'anim-player-attack', 340);
    triggerTempClass(el.attackFlash, 'active', 380);
    triggerTempClass(el.enemySpriteBox, 'anim-enemy-hit', 460);

    updateHpBar(el.enemyHpBar, battle.enemyHp);
    updatePlayerStatusUI();

    // 全題庫特訓模式：每連續答對 3 題自動回血 +25 HP
    let comboHealGained = 0;
    if (battle.mode === 'all' && battle.combo > 0 && battle.combo % 3 === 0) {
      comboHealGained = healPlayer(25);
    }

    if (comboHealGained > 0) {
      el.correctComboNote.textContent = `COMBO x${battle.combo}・💚回血 +${comboHealGained} HP!`;
    } else {
      el.correctComboNote.textContent = battle.combo >= 2 ? `COMBO x${battle.combo}!` : '命中弱點！';
    }
    el.correctExplanation.innerHTML = formatRichText(q.explanation || '');
    el.optionsGrid.classList.add('hidden');
    el.correctFeedbackPanel.classList.remove('hidden');
  } else {
    battle.combo = 0;
    const redo = battle.mode === 'redo';
    if (!redo) battle.playerHp = Math.max(0, battle.playerHp - 25);
    el.optionBtns[selectedIndex].classList.add('is-wrong');
    el.optionBtns[q.answerIndex].classList.add('is-correct');

    battle.mistakes.push({
      tag: q.tag,
      question: q.question,
      userAnswer: `${OPTION_LABELS[selectedIndex]}. ${q.options[selectedIndex]}`,
      correctAnswer: `${OPTION_LABELS[q.answerIndex]}. ${q.options[q.answerIndex]}`,
      explanation: q.explanation
    });
    rememberWrong(q.id);

    audio.playWrong();
    if (!redo && battle.playerHp > 0 && battle.playerHp <= 25) {
      audio.playLowHpAlert();
    }
    triggerTempClass(el.battleArena, 'anim-screen-shake', 420);
    updatePlayerStatusUI();

    el.modalCounterText.textContent = redo
      ? '這題還未訂正，會留在錯題本。看完解析再做下一題。'
      : `${stage.enemy.name}使出「${stage.enemy.attackName}」反擊！訓練家失去 25 HP。`;
    if (el.modalHpLoss) el.modalHpLoss.textContent = redo ? '仍在錯題本' : '-25 HP';
    el.modalUserAnswer.innerHTML = formatRichText(
      `${OPTION_LABELS[selectedIndex]}. ${q.options[selectedIndex]}`
    );
    el.modalCorrectAnswer.innerHTML = formatRichText(
      `${OPTION_LABELS[q.answerIndex]}. ${q.options[q.answerIndex]}`
    );
    el.modalExplanationText.innerHTML = formatRichText(q.explanation || '');
    el.modalExplanation.classList.remove('hidden');
  }
}

function advanceBattle() {
  audio.playClick();

  if (battle.playerHp <= 0) {
    enterDefeatScreen();
    return;
  }

  const stage = getCurrentStage();
  battle.questionIndexInStage++;
  battle.globalQuestionIndex++;

  if (battle.questionIndexInStage < stage.questions.length) {
    renderCurrentQuestion();
    return;
  }

  battle.stageIndex++;
  battle.questionIndexInStage = 0;

  if (battle.stageIndex < battle.runStages.length) {
    audio.playStageClear();
    if (battle.mode === 'all' && battle.playerHp < battle.maxPlayerHp) {
      healPlayer(25);
    }
    loadStageEnemy();
    renderCurrentQuestion();
  } else if (battle.mode === 'redo') {
    finishRedo();
  } else {
    enterCaptureScreen();
  }
}

function finishRedo() {
  const left = stageWrongQuestions(battle.gymStage).length;
  notesStage = battle.gymStage || notesStage;
  notesFlash = left
    ? `這一輪訂正完。本館還有 ${left} 題未做對，可以再重做。`
    : '本館錯題已全部訂正。';
  showScreen('pokedex');
}

// ==================== 畫面 C：收服算靈與頒發徽章 ====================
function enterCaptureScreen() {
  audio.playStageClear();
  const accuracy = Math.round((battle.correctCount / battle.totalQuestions) * 100);
  if (progress.bestAccuracy === null || accuracy > progress.bestAccuracy) {
    progress.bestAccuracy = accuracy;
    saveProgress();
  }

  const stage = battle.runStages[0];
  el.captureTitle.textContent = `擊敗第 ${stage.stage} 道館「${stage.enemy.name}」！`;
  el.captureTargetSprite.innerHTML = getEnemySprite(stage.enemy.spriteId);
  el.captureTargetSprite.classList.remove('absorbed');
  el.captureBallWrap.innerHTML = getSpiritBallSprite();
  el.captureBallWrap.className = 'capture-ball-wrap hidden';
  el.captureStars.classList.add('hidden');
  el.captureMessage.textContent =
    `「${stage.enemy.name}」已被削弱。投擲算靈球，領取「${stage.topic}」徽章。`;

  el.btnThrowBall.disabled = false;
  el.btnThrowBall.classList.remove('hidden');
  el.badgeAwardPanel.classList.add('hidden');

  el.awardBadgeSprite.innerHTML = getBadgeSprite();
  el.awardBadgeName.textContent = `${stage.topic}徽章`;
  el.awardAccuracySummary.textContent = `本次答對 ${battle.correctCount} / ${battle.totalQuestions} 題（答對率 ${accuracy}%）`;

  showScreen('capture');
}

function handleThrowSpiritBall() {
  el.btnThrowBall.disabled = true;
  el.btnThrowBall.classList.add('hidden');
  el.captureMessage.textContent = '投擲算靈球！搖晃中……';

  el.captureTargetSprite.classList.add('absorbed');
  el.captureBallWrap.classList.remove('hidden');
  el.captureBallWrap.classList.add('shaking');

  audio.playBallShake(0.05);
  audio.playBallShake(0.6);
  audio.playBallShake(1.15);

  setTimeout(() => {
    el.captureBallWrap.classList.remove('shaking');
    el.captureBallWrap.classList.add('caught');
    el.captureStars.classList.remove('hidden');
    const stage = battle.runStages[0];
    el.captureMessage.textContent = `太好了！成功收服「${stage.enemy.name}」，解鎖「${stage.topic}」徽章！`;

    const badgeId = `gym-${stage.stage}`;
    if (!progress.badges.includes(badgeId)) {
      progress.badges.push(badgeId);
    }
    if (!progress.unlockedDex.includes(gymData.id)) {
      progress.unlockedDex.push(gymData.id);
    }
    saveProgress();

    audio.playVictoryFanfare();
    el.badgeAwardPanel.classList.remove('hidden');
  }, 1700);
}

// ==================== 畫面 D：課題筆記 ====================
function renderDexRoster() {
  const lineup = document.getElementById('dex-lineup');
  if (!gymData || !lineup) return;
  lineup.innerHTML = gymData.stages.map((st) => {
    const owned = progress.badges.includes(`gym-${st.stage}`);
    const selected = st.stage === notesStage;
    const wrongCount = stageWrongQuestions(st.stage).length;
    return `<button class="dex-mon${owned ? '' : ' is-locked'}${selected ? ' is-selected' : ''}" type="button" data-stage="${st.stage}" aria-pressed="${selected}">
      ${getEnemySprite(st.enemy.spriteId)}
      <span>第 ${st.stage} 館</span>
      <strong>${escapeHtml(st.enemy.name)}</strong>
      ${wrongCount ? `<em class="dex-wrong-count">${wrongCount} 錯</em>` : ''}
    </button>`;
  }).join('');
}

function renderSectionNotes(st) {
  const notes = SECTION_NOTES[st.stage] || [];
  if (el.dexStageNo) el.dexStageNo.textContent = `No.${String(st.stage).padStart(2, '0')}`;
  el.dexNoteTitle.textContent = `◆ 第 ${st.stage} 館　${st.topic}`;
  el.dexNoteLead.textContent = `${st.enemy.name}・${st.description || ''}`;
  el.dexNoteList.innerHTML = notes.map((item) => `<li>${formatRichText(item)}</li>`).join('');

  const groups = new Map();
  st.questions.forEach((q) => {
    const ref = paperRef(q);
    if (!ref) return;
    if (!groups.has(ref.year)) groups.set(ref.year, []);
    groups.get(ref.year).push(ref.num);
  });
  const cards = [...groups.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([year, nums]) => {
      const unique = [...new Set(nums)].sort((a, b) => a - b);
      const href = `https://mathseasy.hk/articles/hkdse-${year}-p2-ans/`;
      const label = unique.map((n) => n).join('、');
      return `<a class="dex-sol" href="${href}" target="_blank" rel="noopener noreferrer">
        <strong>${year} 試卷二題解</strong>
        <span>本館：第 ${escapeHtml(label)} 題</span>
      </a>`;
    });
  el.dexSolutionLinks.innerHTML = cards.join('') || '<p class="dex-paragraph">這館暫時沒有可對上年份的題目。</p>';

  const wrongs = stageWrongQuestions(st.stage);
  el.dexErrorLead.textContent = wrongs.length
    ? `本館有 ${wrongs.length} 題曾經答錯。做對之後會自動從錯題本剔除。`
    : '這館還沒有錯題。挑戰時答錯的題會留在這裡，可以整館重做。';
  el.dexErrorList.innerHTML = wrongs.map((q) => {
    const ref = paperRef(q);
    const label = ref ? `${ref.year} 年第 ${ref.num} 題` : `題目 ${q.id}`;
    return `<li>${escapeHtml(label)}</li>`;
  }).join('');
  el.btnRedoWrongs.disabled = wrongs.length === 0;
  el.btnRedoWrongs.textContent = wrongs.length ? `重做本館錯題（${wrongs.length}）` : '本館未有錯題';

  if (notesFlash) {
    el.dexNoteFlash.textContent = notesFlash;
    el.dexNoteFlash.classList.remove('hidden');
  } else {
    el.dexNoteFlash.textContent = '';
    el.dexNoteFlash.classList.add('hidden');
  }
}

function renderPokedex() {
  if (!gymData) return;
  if (!gymData.stages.some((st) => st.stage === notesStage)) notesStage = gymData.stages[0].stage;
  const st = gymData.stages.find((item) => item.stage === notesStage);
  const owned = progress.badges.includes(`gym-${st.stage}`);
  renderDexRoster();

  el.pokedexStatusPill.textContent = owned ? '本館已收服' : '本館未收服';
  el.pokedexStatusPill.style.background = owned ? '#2e7d5b' : '#64748b';
  renderSectionNotes(st);
}

// ==================== 畫面 E：眼前一黑與錯題回顧 ====================
function enterDefeatScreen() {
  audio.playDefeat();

  if (battle.answeredCount > 0) {
    const accuracy = Math.round((battle.correctCount / battle.answeredCount) * 100);
    if (progress.bestAccuracy === null || accuracy > progress.bestAccuracy) {
      progress.bestAccuracy = accuracy;
      saveProgress();
    }
  }

  el.mistakeList.innerHTML = battle.mistakes
    .map(
      (m, idx) => `
      <li class="mistake-item">
        <div class="mistake-q">${idx + 1}. [${escapeHtml(m.tag)}] ${formatRichText(m.question)}</div>
        <div class="mistake-ans">正確答案：${formatRichText(m.correctAnswer)}</div>
        <div class="mistake-exp">解析：${escapeHtml(m.explanation)}</div>
      </li>
    `
    )
    .join('');

  const redo = battle.mode === 'redo';
  if (el.defeatSub) {
    el.defeatSub.textContent = redo
      ? '做對的題已從錯題本剔除。剩下的可以再訂正。'
      : '先溫習以下錯題，熟讀數學概念與運算技巧後再戰道館！';
  }
  if (el.btnRetryGym) {
    el.btnRetryGym.textContent = redo ? '↺ 再做剩下的錯題' : '↺ 重新挑戰道館';
  }

  showScreen('defeat');
}

function listen(node, type, handler) {
  if (node) node.addEventListener(type, handler);
}

// ==================== 事件綁定與初始化 ====================
function bindEvents() {
  listen(el.btnMute, 'click', () => {
    audio.toggleMute();
    syncMuteButton();
  });

  listen(el.btnBackHome, 'click', () => {
    audio.playClick();
    if (el.modalExplanation) el.modalExplanation.classList.add('hidden');
    showScreen('home');
  });

  listen(el.modeQuick, 'click', () => {
    audio.playClick();
    selectedMode = 'quick';
    syncModeButtons();
  });

  listen(el.modeAll, 'click', () => {
    audio.playClick();
    selectedMode = 'all';
    syncModeButtons();
  });

  const gymList = document.getElementById('gym-list');
  const homeRoster = document.getElementById('home-roster');
  const startFromCard = (event) => {
    const card = event.target.closest('[data-stage]');
    if (!card || card.disabled) return;
    startGymBattle(Number(card.dataset.stage));
  };
  if (gymList) gymList.addEventListener('click', startFromCard);
  if (homeRoster) homeRoster.addEventListener('click', startFromCard);
  const lineup = document.getElementById('dex-lineup');
  if (lineup) {
    lineup.addEventListener('click', (event) => {
      const card = event.target.closest('[data-stage]');
      if (!card) return;
      audio.playClick();
      notesStage = Number(card.dataset.stage);
      notesFlash = '';
      renderPokedex();
    });
  }
  listen(el.btnRedoWrongs, 'click', () => startWrongRedo(notesStage));
  listen(el.btnRetryGym, 'click', () => {
    if (battle.mode === 'redo') startWrongRedo(battle.gymStage);
    else startGymBattle(battle.gymStage);
  });

  listen(el.btnOpenPokedex, 'click', () => {
    audio.playClick();
    notesFlash = '';
    showScreen('pokedex');
  });

  listen(el.btnCapturePokedex, 'click', () => {
    audio.playClick();
    if (battle.gymStage) notesStage = battle.gymStage;
    notesFlash = '';
    showScreen('pokedex');
  });

  listen(el.btnCaptureHome, 'click', () => {
    audio.playClick();
    showScreen('home');
  });

  listen(el.btnDefeatNotes, 'click', () => {
    audio.playClick();
    if (battle.gymStage) notesStage = battle.gymStage;
    notesFlash = '';
    showScreen('pokedex');
  });

  listen(el.btnDefeatHome, 'click', () => {
    audio.playClick();
    showScreen('home');
  });

  listen(el.btnResetProgress, 'click', () => {
    audio.playClick();
    if (el.btnResetProgress.dataset.armed !== 'true') {
      el.btnResetProgress.dataset.armed = 'true';
      el.btnResetProgress.textContent = '⚠ 確定重置？再按一次清除';
      clearTimeout(resetConfirmTimer);
      resetConfirmTimer = setTimeout(() => {
        el.btnResetProgress.dataset.armed = 'false';
        el.btnResetProgress.textContent = '↺ 重置進度';
      }, 3200);
      return;
    }

    progress = defaultProgress();
    saveProgress();
    renderHome();
  });

  listen(el.dialogBox, 'click', () => {
    if (typewriterTimer) {
      finishTypewriter();
    }
  });

  el.optionBtns.forEach((btn) => {
    if (!btn) return;
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.index);
      handleOptionSelect(idx);
    });
  });

  listen(el.btnCorrectContinue, 'click', advanceBattle);

  listen(el.btnModalContinue, 'click', () => {
    el.modalExplanation.classList.add('hidden');
    advanceBattle();
  });

  listen(el.btnReadFigure, 'click', (event) => {
    event.stopPropagation();
    readFigure();
  });
  listen(el.questionFigureWrap, 'click', (event) => {
    event.stopPropagation();
    readFigure();
  });
  listen(el.btnCloseFigure, 'click', () => {
    audio.playClick();
    closeFigureReader();
  });
  listen(el.btnZoomIn, 'click', () => zoomFigure(figureScale + 0.4));
  listen(el.btnZoomOut, 'click', () => zoomFigure(figureScale - 0.4));
  listen(el.btnZoomReset, 'click', fitFigure);
  if (el.figureReaderStage) {
    const stage = el.figureReaderStage;
    stage.addEventListener('pointerdown', (event) => {
      stage.setPointerCapture(event.pointerId);
      figurePointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (figurePointers.size === 1) {
        figureDrag = {
          x: event.clientX,
          y: event.clientY,
          px: figurePan.x,
          py: figurePan.y
        };
        figureTap = { x: event.clientX, y: event.clientY, t: Date.now() };
        figurePinch = null;
      } else if (figurePointers.size === 2) {
        figureDrag = null;
        figureTap = null;
        const pts = [...figurePointers.values()];
        figurePinch = {
          dist: Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) || 1,
          scale: figureScale
        };
      }
    });
    stage.addEventListener('pointermove', (event) => {
      if (!figurePointers.has(event.pointerId)) return;
      figurePointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (figurePointers.size >= 2 && figurePinch) {
        const pts = [...figurePointers.values()];
        const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        zoomFigure(figurePinch.scale * (dist / figurePinch.dist));
        return;
      }
      if (!figureDrag) return;
      figurePan.x = figureDrag.px + (event.clientX - figureDrag.x);
      figurePan.y = figureDrag.py + (event.clientY - figureDrag.y);
      applyFigureTransform();
    });
    const endPointer = (event) => {
      const start = figurePointers.get(event.pointerId);
      figurePointers.delete(event.pointerId);
      if (figurePointers.size < 2) figurePinch = null;
      if (figurePointers.size === 0) {
        if (figureTap && start) {
          const moved = Math.hypot(event.clientX - figureTap.x, event.clientY - figureTap.y);
          const now = Date.now();
          if (moved < 12 && now - figureTap.t < 300) {
            if (now - figureLastTap < 320) {
              if (figureScale > 1.25) fitFigure();
              else zoomFigure(2.2);
              figureLastTap = 0;
            } else {
              figureLastTap = now;
            }
          }
        }
        figureDrag = null;
      } else if (figurePointers.size === 1) {
        const left = [...figurePointers.values()][0];
        figureDrag = { x: left.x, y: left.y, px: figurePan.x, py: figurePan.y };
      }
    };
    stage.addEventListener('pointerup', endPointer);
    stage.addEventListener('pointercancel', endPointer);
    stage.addEventListener('wheel', (event) => {
      event.preventDefault();
      zoomFigure(figureScale + (event.deltaY < 0 ? 0.15 : -0.15));
    }, { passive: false });
  }

  listen(el.btnThrowBall, 'click', handleThrowSpiritBall);
  listen(el.btnUsePotion, 'click', handleUsePotion);
  setupInstallPrompt();
}

function setupInstallPrompt() {
  const button = document.getElementById('btn-install');
  const hint = document.getElementById('install-hint');
  if (!button) return;
  const standalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  if (standalone) return;

  let deferredPrompt = null;
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredPrompt = event;
    button.classList.remove('hidden');
  });

  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent)
    || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (ios) button.classList.remove('hidden');

  button.addEventListener('click', async () => {
    audio.playClick();
    if (deferredPrompt) {
      deferredPrompt.prompt();
      try { await deferredPrompt.userChoice; } catch (err) { /* 使用者取消 */ }
      deferredPrompt = null;
      button.classList.add('hidden');
      if (hint) hint.classList.add('hidden');
      return;
    }
    if (!hint) return;
    hint.textContent = '用 Safari 按「分享」，再選「加入主畫面」。';
    hint.classList.remove('hidden');
  });
}

function reloadFreshShell() {
  const url = new URL(location.href);
  if (url.searchParams.get('build') === '3') return false;
  url.searchParams.set('build', '3');
  location.replace(url.href);
  return true;
}

async function init() {
  // 重新抓 DOM。若模組太早執行，頂層抓到的會是 null，靜音鍵 setAttribute 會把整段初始化打斷。
  el.btnBackHome = document.getElementById('btn-back-home');
  el.btnMute = document.getElementById('btn-mute');
  el.muteIcon = document.getElementById('mute-icon');
  el.muteText = document.getElementById('mute-text');
  el.modeQuick = document.getElementById('mode-quick');
  el.modeAll = document.getElementById('mode-all');
  el.btnEnterGym = document.getElementById('btn-enter-gym');
  el.screens.home = document.getElementById('screen-home');
  el.screens.battle = document.getElementById('screen-battle');

  // 舊版頁面沒有靜音鍵，新 app.js 會在 setAttribute 炸掉，按鈕因此沒綁上。
  if (!el.btnMute || !el.screens.battle) {
    if (reloadFreshShell()) return;
  }

  syncMuteButton();
  bindEvents();

  try {
    const res = await fetch('./data/math.json?v=14');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const raw = await res.json();
    gymData = normalizeGymData(raw);
    renderHome();
  } catch (err) {
    console.error('載入題庫失敗：', err);
    el.screens.home.innerHTML = `
      <div class="pixel-box">
        <h2>題庫載入失敗</h2>
        <p>無法讀取 <code>data/math.json</code>。請透過本地伺服器開啟本頁（例如 <code>python3 -m http.server</code>）。</p>
      </div>
    `;
  }
}

init();
