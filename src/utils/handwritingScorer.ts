export type HandwritingCategory = 'zhuyin' | 'upper' | 'lower' | 'digit';

export interface NormalizedPoint {
  x: number; // 0..1
  y: number; // 0..1
}

export type Stroke = NormalizedPoint[];

export interface HandwritingScoringConfig {
  /** 過關門檻分數（1~10），達標才跳慶祝動畫並進入下一題 */
  passScore: number;
  /** 容錯半徑（以 160px 評分畫布計，越小越嚴格，預設 4.0） */
  toleranceRadius: number;
  /** 嚴格曲線指數（越高對高分要求越嚴苛，預設 1.8） */
  strictnessExponent: number;
  /** 防亂塗墨水上限倍率（超過此倍率開始扣分，預設 1.65） */
  maxInkRatio: number;
  /** 筆畫完整度權重（0.2~0.8，其餘為對齊準確度權重，預設 0.5） */
  coverageWeight: number;
  /** 底圖透明度（0 ~ 0.8，0 表示完全隱藏底圖，預設 0.28） */
  guideOpacity: number;
  /** 畫筆顏色（Hex 色碼，預設 #1e293b） */
  penColor: string;
}

export const HANDWRITING_SCORING_STORAGE_KEY = 'kid_handwriting_scoring_config';

export const DEFAULT_HANDWRITING_SCORING_CONFIG: HandwritingScoringConfig = {
  passScore: 7,
  toleranceRadius: 4.0,
  strictnessExponent: 1.8,
  maxInkRatio: 1.65,
  coverageWeight: 0.5,
  guideOpacity: 0.28,
  penColor: '#1e293b'
};

export const HANDWRITING_SCORING_PRESETS: {
  id: string;
  label: string;
  config: Partial<HandwritingScoringConfig>;
}[] = [
  {
    id: 'ultra',
    label: '魔鬼嚴格',
    config: {
      passScore: 8,
      toleranceRadius: 2.8,
      strictnessExponent: 2.1,
      maxInkRatio: 1.45,
      coverageWeight: 0.5
    }
  },
  {
    id: 'strict',
    label: '標準嚴格（預設）',
    config: {
      passScore: DEFAULT_HANDWRITING_SCORING_CONFIG.passScore,
      toleranceRadius: DEFAULT_HANDWRITING_SCORING_CONFIG.toleranceRadius,
      strictnessExponent: DEFAULT_HANDWRITING_SCORING_CONFIG.strictnessExponent,
      maxInkRatio: DEFAULT_HANDWRITING_SCORING_CONFIG.maxInkRatio,
      coverageWeight: DEFAULT_HANDWRITING_SCORING_CONFIG.coverageWeight
    }
  },
  {
    id: 'gentle',
    label: '幼兒寬鬆',
    config: {
      passScore: 6,
      toleranceRadius: 7.5,
      strictnessExponent: 1.25,
      maxInkRatio: 2.2,
      coverageWeight: 0.5
    }
  }
];

export function loadHandwritingScoringConfig(): HandwritingScoringConfig {
  try {
    const raw = localStorage.getItem(HANDWRITING_SCORING_STORAGE_KEY);
    if (raw) {
      return { ...DEFAULT_HANDWRITING_SCORING_CONFIG, ...JSON.parse(raw) };
    }
  } catch (e) {
    console.error('Failed to load handwriting scoring config:', e);
  }
  return { ...DEFAULT_HANDWRITING_SCORING_CONFIG };
}

export function saveHandwritingScoringConfig(config: HandwritingScoringConfig): void {
  try {
    localStorage.setItem(HANDWRITING_SCORING_STORAGE_KEY, JSON.stringify(config));
  } catch (e) {
    console.error('Failed to save handwriting scoring config:', e);
  }
}

export interface HandwritingScoreResult {
  score: number; // 1..10
  coveragePct: number; // 0..100
  precisionPct: number; // 0..100
  title: string;
  feedback: string;
}

export const ZHUYIN_CHARS: string[] = [
  'ㄅ', 'ㄆ', 'ㄇ', 'ㄈ',
  'ㄉ', 'ㄊ', 'ㄋ', 'ㄌ',
  'ㄍ', 'ㄎ', 'ㄏ',
  'ㄐ', 'ㄑ', 'ㄒ',
  'ㄓ', 'ㄔ', 'ㄕ', 'ㄖ',
  'ㄗ', 'ㄘ', 'ㄙ',
  'ㄧ', 'ㄨ', 'ㄩ',
  'ㄚ', 'ㄛ', 'ㄜ', 'ㄝ',
  'ㄞ', 'ㄟ', 'ㄠ', 'ㄡ',
  'ㄢ', 'ㄣ', 'ㄤ', 'ㄥ', 'ㄦ'
];

export const ENGLISH_UPPER_CHARS: string[] = Array.from({ length: 26 }, (_, i) =>
  String.fromCharCode(65 + i)
);

export const ENGLISH_LOWER_CHARS: string[] = Array.from({ length: 26 }, (_, i) =>
  String.fromCharCode(97 + i)
);

export const DIGIT_CHARS: string[] = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

export function getCharsByCategory(category: HandwritingCategory): string[] {
  if (category === 'upper') return ENGLISH_UPPER_CHARS;
  if (category === 'lower') return ENGLISH_LOWER_CHARS;
  if (category === 'digit') return DIGIT_CHARS;
  return ZHUYIN_CHARS;
}

export function getCharsByCategories(categories: HandwritingCategory[]): string[] {
  const unique = new Set<string>();
  for (const cat of categories) {
    for (const ch of getCharsByCategory(cat)) {
      unique.add(ch);
    }
  }
  return Array.from(unique);
}

/**
 * 取得適合練習手寫的字體與大小設定
 */
function getTemplateFont(char: string, size: number): string {
  const isLatinOrDigit = /^[A-Za-z0-9]$/.test(char);
  const fontSize = Math.round(size * (isLatinOrDigit ? 0.68 : 0.66));
  if (isLatinOrDigit) {
    return `600 ${fontSize}px "Plus Jakarta Sans", "Arial Rounded MT Bold", "Helvetica Neue", Arial, sans-serif`;
  }
  return `500 ${fontSize}px "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif`;
}

/**
 * 在指定 Canvas 上繪製標準底圖字元（使用 actualBoundingBox 精準置中，確保顯示層與評分層 100% 對齊）
 */
export function drawTemplateCharacter(
  ctx: CanvasRenderingContext2D,
  char: string,
  size: number,
  color: string
): void {
  ctx.save();
  ctx.font = getTemplateFont(char, size);
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';

  const metrics = ctx.measureText(char);
  const ascent = metrics.actualBoundingBoxAscent || size * 0.45;
  const descent = metrics.actualBoundingBoxDescent || size * 0.1;
  const centerY = size / 2 + (ascent - descent) / 2;

  ctx.fillText(char, size / 2, centerY);
  ctx.restore();
}

/**
 * 2-pass Chamfer 3-4 距離場轉換（在 160x160 網格上只需 ~1ms）
 * 回傳每個像素距離最近目標像素的近似歐氏距離（以像素為單位）
 */
function computeDistanceField(mask: Uint8Array, width: number, height: number): Float32Array {
  const INF = 1e6;
  const len = width * height;
  const dist = new Float32Array(len);

  for (let i = 0; i < len; i++) {
    dist[i] = mask[i] ? 0 : INF;
  }

  const ORTH = 1;
  const DIAG = 1.414;

  // Forward pass (top-left -> bottom-right)
  for (let y = 0; y < height; y++) {
    const row = y * width;
    for (let x = 0; x < width; x++) {
      const idx = row + x;
      let d = dist[idx];
      if (d === 0) continue;
      if (x > 0) d = Math.min(d, dist[idx - 1] + ORTH);
      if (y > 0) {
        d = Math.min(d, dist[idx - width] + ORTH);
        if (x > 0) d = Math.min(d, dist[idx - width - 1] + DIAG);
        if (x < width - 1) d = Math.min(d, dist[idx - width + 1] + DIAG);
      }
      dist[idx] = d;
    }
  }

  // Backward pass (bottom-right -> top-left)
  for (let y = height - 1; y >= 0; y--) {
    const row = y * width;
    for (let x = width - 1; x >= 0; x--) {
      const idx = row + x;
      let d = dist[idx];
      if (d === 0) continue;
      if (x < width - 1) d = Math.min(d, dist[idx + 1] + ORTH);
      if (y < height - 1) {
        d = Math.min(d, dist[idx + width] + ORTH);
        if (x > 0) d = Math.min(d, dist[idx + width - 1] + DIAG);
        if (x < width - 1) d = Math.min(d, dist[idx + width + 1] + DIAG);
      }
      dist[idx] = d;
    }
  }

  return dist;
}

/**
 * 評估手寫筆畫與標準底圖字元的相似度，依參數設定給出 1～10 分
 */
export function evaluateHandwriting(
  char: string,
  strokes: Stroke[],
  strokeWidthRatio = 0.055,
  config: HandwritingScoringConfig = DEFAULT_HANDWRITING_SCORING_CONFIG
): HandwritingScoreResult {
  const EVAL_SIZE = 160;

  if (strokes.length === 0) {
    return {
      score: 1,
      coveragePct: 0,
      precisionPct: 0,
      title: '還沒寫字喔！',
      feedback: '先在格子裡照著底圖寫寫看，再按評分吧！'
    };
  }

  // 1. 繪製標準答案層
  const refCanvas = document.createElement('canvas');
  refCanvas.width = EVAL_SIZE;
  refCanvas.height = EVAL_SIZE;
  const refCtx = refCanvas.getContext('2d');

  // 2. 繪製使用者手寫層
  const userCanvas = document.createElement('canvas');
  userCanvas.width = EVAL_SIZE;
  userCanvas.height = EVAL_SIZE;
  const userCtx = userCanvas.getContext('2d');

  if (!refCtx || !userCtx) {
    return {
      score: 5,
      coveragePct: 50,
      precisionPct: 50,
      title: '評分完成',
      feedback: '繼續加油練習！'
    };
  }

  drawTemplateCharacter(refCtx, char, EVAL_SIZE, '#000000');

  userCtx.lineCap = 'round';
  userCtx.lineJoin = 'round';
  userCtx.strokeStyle = '#000000';
  userCtx.fillStyle = '#000000';
  const lineWidth = Math.max(6, EVAL_SIZE * strokeWidthRatio);
  userCtx.lineWidth = lineWidth;

  for (const stroke of strokes) {
    if (stroke.length === 0) continue;
    if (stroke.length === 1) {
      userCtx.beginPath();
      userCtx.arc(
        stroke[0].x * EVAL_SIZE,
        stroke[0].y * EVAL_SIZE,
        lineWidth / 2,
        0,
        Math.PI * 2
      );
      userCtx.fill();
      continue;
    }

    userCtx.beginPath();
    userCtx.moveTo(stroke[0].x * EVAL_SIZE, stroke[0].y * EVAL_SIZE);
    for (let i = 1; i < stroke.length; i++) {
      const prev = stroke[i - 1];
      const curr = stroke[i];
      const midX = ((prev.x + curr.x) / 2) * EVAL_SIZE;
      const midY = ((prev.y + curr.y) / 2) * EVAL_SIZE;
      userCtx.quadraticCurveTo(prev.x * EVAL_SIZE, prev.y * EVAL_SIZE, midX, midY);
    }
    const last = stroke[stroke.length - 1];
    userCtx.lineTo(last.x * EVAL_SIZE, last.y * EVAL_SIZE);
    userCtx.stroke();
  }

  // 3. 萃取二值化遮罩
  const refData = refCtx.getImageData(0, 0, EVAL_SIZE, EVAL_SIZE).data;
  const userData = userCtx.getImageData(0, 0, EVAL_SIZE, EVAL_SIZE).data;
  const totalPixels = EVAL_SIZE * EVAL_SIZE;

  const refMask = new Uint8Array(totalPixels);
  const userMask = new Uint8Array(totalPixels);
  let refCount = 0;
  let userCount = 0;

  for (let i = 0; i < totalPixels; i++) {
    if (refData[i * 4 + 3] > 60) {
      refMask[i] = 1;
      refCount++;
    }
    if (userData[i * 4 + 3] > 60) {
      userMask[i] = 1;
      userCount++;
    }
  }

  if (refCount === 0 || userCount < 16) {
    return {
      score: 1,
      coveragePct: 0,
      precisionPct: 0,
      title: '筆畫太少囉！',
      feedback: '再多寫幾筆，把整個字完整描出來喔！'
    };
  }

  // 4. 計算雙向距離場
  const distToRef = computeDistanceField(refMask, EVAL_SIZE, EVAL_SIZE);
  const distToUser = computeDistanceField(userMask, EVAL_SIZE, EVAL_SIZE);

  // 依家長參數設定容錯半徑（以 160px 畫布計）
  const tol = Math.max(1.5, config.toleranceRadius);
  const covFullTol = tol;
  const covMaxTol = tol * 2.2;
  const precFullTol = tol * 0.9;
  const precMaxTol = tol * 2.1;

  let covSum = 0;
  for (let i = 0; i < totalPixels; i++) {
    if (!refMask[i]) continue;
    const d = distToUser[i];
    if (d <= covFullTol) {
      covSum += 1;
    } else if (d < covMaxTol) {
      covSum += (covMaxTol - d) / (covMaxTol - covFullTol);
    }
  }
  const coverage = covSum / refCount;

  let precSum = 0;
  for (let i = 0; i < totalPixels; i++) {
    if (!userMask[i]) continue;
    const d = distToRef[i];
    if (d <= precFullTol) {
      precSum += 1;
    } else if (d < precMaxTol) {
      precSum += (precMaxTol - d) / (precMaxTol - precFullTol);
    }
  }
  const precision = precSum / userCount;

  // 防亂塗與防過短的墨水量懲罰
  const inkRatio = userCount / refCount;
  let inkPenalty = 1;
  if (inkRatio > config.maxInkRatio) {
    inkPenalty = Math.max(0.15, 1 - (inkRatio - config.maxInkRatio) * 0.45);
  } else if (inkRatio < 0.45) {
    inkPenalty = Math.max(0.25, inkRatio / 0.45);
  }

  // 加權調和平均 + 嚴格曲線映射至 1 ~ 10 分
  const wCov = Math.max(0.1, Math.min(0.9, config.coverageWeight));
  const wPrec = 1 - wCov;
  const harmonic =
    coverage > 0 && precision > 0
      ? 1 / (wCov / coverage + wPrec / precision)
      : 0;

  const combined = Math.max(0, Math.min(1, harmonic * inkPenalty));
  const curved = Math.pow(combined, Math.max(0.8, config.strictnessExponent));
  const score = Math.max(1, Math.min(10, Math.round(1 + curved * 9)));

  const coveragePct = Math.round(coverage * 100);
  const precisionPct = Math.round(precision * 100);

  return {
    score,
    coveragePct,
    precisionPct,
    title: `${score} / 10`,
    feedback: ''
  };
}
