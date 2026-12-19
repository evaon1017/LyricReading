export type HandwritingCategory = 'zhuyin' | 'upper' | 'lower' | 'digit';

export interface NormalizedPoint {
  x: number; // 0..1
  y: number; // 0..1
}

export type Stroke = NormalizedPoint[];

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
 * 評估手寫筆畫與標準底圖字元的相似度，給出 1～10 分與兒童友善回饋
 */
export function evaluateHandwriting(
  char: string,
  strokes: Stroke[],
  strokeWidthRatio = 0.055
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

  if (refCount === 0 || userCount < 12) {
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

  // 兒童手機觸控容錯半徑（以 160px 畫布計）
  const COV_FULL_TOL = 10.5;
  const COV_MAX_TOL = 24;
  const PREC_FULL_TOL = 9.5;
  const PREC_MAX_TOL = 25;

  let covSum = 0;
  for (let i = 0; i < totalPixels; i++) {
    if (!refMask[i]) continue;
    const d = distToUser[i];
    if (d <= COV_FULL_TOL) {
      covSum += 1;
    } else if (d < COV_MAX_TOL) {
      covSum += (COV_MAX_TOL - d) / (COV_MAX_TOL - COV_FULL_TOL);
    }
  }
  const coverage = covSum / refCount;

  let precSum = 0;
  for (let i = 0; i < totalPixels; i++) {
    if (!userMask[i]) continue;
    const d = distToRef[i];
    if (d <= PREC_FULL_TOL) {
      precSum += 1;
    } else if (d < PREC_MAX_TOL) {
      precSum += (PREC_MAX_TOL - d) / (PREC_MAX_TOL - PREC_FULL_TOL);
    }
  }
  const precision = precSum / userCount;

  // 避免整個畫面塗黑拿高分的墨水量懲罰
  const inkRatio = userCount / refCount;
  let inkPenalty = 1;
  if (inkRatio > 3.2) {
    inkPenalty = Math.max(0.25, 1 - (inkRatio - 3.2) * 0.22);
  }

  // 調和平均 (F1) 搭配墨水懲罰
  const f1 = ((2 * coverage * precision) / (coverage + precision + 1e-6)) * inkPenalty;

  // 映射到 1 ~ 10 分（偏鼓勵但有清楚鑑別度）
  const score = Math.max(1, Math.min(10, Math.round(1 + f1 * 9.35)));
  const coveragePct = Math.round(coverage * 100);
  const precisionPct = Math.round(precision * 100);

  let title = '';
  let feedback = '';

  if (score >= 9) {
    title = score === 10 ? '滿分小書法家！' : '寫得超級棒！';
    feedback = '筆畫既完整又工整，幾乎跟標準字一模一樣！';
  } else if (score >= 7) {
    title = '很棒喔！越來越好看！';
    if (coverage < precision - 0.12) {
      feedback = '字形很對齊喔，再把漏掉的小角落補齊就滿分了！';
    } else if (precision < coverage - 0.12) {
      feedback = '都有寫到喔，下筆再慢一點、貼著底圖會更漂亮！';
    } else {
      feedback = '已經非常像標準字了，再練一次挑戰滿分吧！';
    }
  } else if (score >= 5) {
    title = '不錯喔，繼續加油！';
    if (coverage < precision - 0.12) {
      feedback = '還有一些筆畫沒有描到，看著底圖再補完整一點吧！';
    } else if (precision < coverage - 0.12) {
      feedback = '有幾筆寫得稍微偏出底圖囉，慢慢沿著線寫會更棒！';
    } else {
      feedback = '方向對囉！放慢速度照著底圖再寫一次看看！';
    }
  } else {
    title = '再試一次沒關係！';
    if (inkRatio > 3.2) {
      feedback = '塗太多囉～跟著淡色底圖的線條慢慢寫就好！';
    } else if (coverage < 0.35) {
      feedback = '還有很多筆畫還沒寫完喔，試著把整個字都描一遍！';
    } else {
      feedback = '跟底圖的位置有點差距，對準格子裡的字再寫一次吧！';
    }
  }

  return {
    score,
    coveragePct,
    precisionPct,
    title,
    feedback
  };
}
