<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from 'vue';
import type { SpeechSettings } from '../types';
import { LyricSpeaker } from '../utils/speechHelper';
import {
  getCharsByCategory,
  drawTemplateCharacter,
  evaluateHandwriting,
  type HandwritingCategory,
  type Stroke,
  type HandwritingScoreResult
} from '../utils/handwritingScorer';
import {
  playStepCorrectSound,
  playSuccessChime,
  playErrorBuzz
} from '../utils/soundEffects';

const props = defineProps<{
  speechSettings: SpeechSettings;
}>();

type GuideMode = 'strong' | 'light' | 'hidden';

const CATEGORIES: { value: HandwritingCategory; label: string }[] = [
  { value: 'zhuyin', label: '注音符號' },
  { value: 'upper', label: '英文大寫' },
  { value: 'lower', label: '英文小寫' }
];

const GUIDE_MODES: { value: GuideMode; label: string }[] = [
  { value: 'strong', label: '描紅底圖' },
  { value: 'light', label: '淡色底圖' },
  { value: 'hidden', label: '隱藏底圖' }
];

const PEN_COLORS = [
  { name: '深藍筆', value: '#1e293b' },
  { name: '靛藍筆', value: '#4338ca' },
  { name: '粉紅筆', value: '#db2777' },
  { name: '翠綠筆', value: '#059669' }
];

const category = ref<HandwritingCategory>('zhuyin');
const guideMode = ref<GuideMode>('strong');
const penColor = ref<string>(PEN_COLORS[0].value);
const currentIndex = ref<number>(0);

const canvasRef = ref<HTMLCanvasElement | null>(null);
const canvasWrapRef = ref<HTMLDivElement | null>(null);
const canvasDisplaySize = ref<number>(320);

const strokes = ref<Stroke[]>([]);
const activeStroke = ref<Stroke | null>(null);
const isDrawing = ref<boolean>(false);
const activePointerId = ref<number | null>(null);

const scoreResult = ref<HandwritingScoreResult | null>(null);
const sessionBestScores = ref<Record<string, number>>({});
const isSpeaking = ref<boolean>(false);

const speaker = new LyricSpeaker();
let resizeObserver: ResizeObserver | null = null;

const charList = computed(() => getCharsByCategory(category.value));
const currentChar = computed(() => charList.value[currentIndex.value] || charList.value[0]);

const hasStrokes = computed(() => strokes.value.length > 0);
const practicedCount = computed(() => Object.keys(sessionBestScores.value).length);

function getStrokeWidthRatio(): number {
  return 0.055;
}

function getGuideColor(): string | null {
  if (guideMode.value === 'hidden') return null;
  if (guideMode.value === 'light') return 'rgba(148, 163, 184, 0.22)';
  return 'rgba(99, 102, 241, 0.28)';
}

function syncCanvasSize() {
  const wrap = canvasWrapRef.value;
  const canvas = canvasRef.value;
  if (!wrap || !canvas) return;

  const availableWidth = wrap.clientWidth;
  const targetSize = Math.max(220, Math.min(360, Math.floor(availableWidth)));
  canvasDisplaySize.value = targetSize;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(targetSize * dpr);
  canvas.height = Math.round(targetSize * dpr);
  canvas.style.width = `${targetSize}px`;
  canvas.style.height = `${targetSize}px`;

  redrawCanvas();
}

function drawGridLines(ctx: CanvasRenderingContext2D, size: number) {
  ctx.save();

  // 外框內縮微線
  ctx.strokeStyle = 'rgba(203, 213, 225, 0.75)';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([6, 6]);

  // 水平中線
  ctx.beginPath();
  ctx.moveTo(0, size / 2);
  ctx.lineTo(size, size / 2);
  ctx.stroke();

  // 垂直中線
  ctx.beginPath();
  ctx.moveTo(size / 2, 0);
  ctx.lineTo(size / 2, size);
  ctx.stroke();

  // 對角輔助淡線
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.7)';
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 8]);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(size, size);
  ctx.moveTo(size, 0);
  ctx.lineTo(0, size);
  ctx.stroke();

  ctx.restore();
}

function drawStrokePath(ctx: CanvasRenderingContext2D, stroke: Stroke, size: number) {
  if (stroke.length === 0) return;

  const lineWidth = Math.max(8, size * getStrokeWidthRatio());
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = penColor.value;
  ctx.fillStyle = penColor.value;
  ctx.lineWidth = lineWidth;

  if (stroke.length === 1) {
    ctx.beginPath();
    ctx.arc(stroke[0].x * size, stroke[0].y * size, lineWidth / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  ctx.beginPath();
  ctx.moveTo(stroke[0].x * size, stroke[0].y * size);
  for (let i = 1; i < stroke.length; i++) {
    const prev = stroke[i - 1];
    const curr = stroke[i];
    const midX = ((prev.x + curr.x) / 2) * size;
    const midY = ((prev.y + curr.y) / 2) * size;
    ctx.quadraticCurveTo(prev.x * size, prev.y * size, midX, midY);
  }
  const last = stroke[stroke.length - 1];
  ctx.lineTo(last.x * size, last.y * size);
  ctx.stroke();
  ctx.restore();
}

function redrawCanvas() {
  const canvas = canvasRef.value;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const dpr = canvas.width / canvasDisplaySize.value;
  const size = canvasDisplaySize.value;

  ctx.save();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, size, size);

  // 1. 田字格輔助線
  drawGridLines(ctx, size);

  // 2. 標準底圖字元
  const guideColor = getGuideColor();
  if (guideColor) {
    drawTemplateCharacter(ctx, currentChar.value, size, guideColor);
  }

  // 3. 已完成筆畫
  for (const stroke of strokes.value) {
    drawStrokePath(ctx, stroke, size);
  }

  // 4. 正在書寫中的筆畫
  if (activeStroke.value) {
    drawStrokePath(ctx, activeStroke.value, size);
  }

  ctx.restore();
}

function getNormalizedPoint(e: PointerEvent) {
  const canvas = canvasRef.value;
  if (!canvas) return { x: 0.5, y: 0.5 };
  const rect = canvas.getBoundingClientRect();
  const x = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
  const y = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
  return { x, y };
}

function onPointerDown(e: PointerEvent) {
  if (e.button !== 0 && e.pointerType === 'mouse') return;
  const canvas = canvasRef.value;
  if (!canvas) return;

  canvas.setPointerCapture(e.pointerId);
  activePointerId.value = e.pointerId;
  isDrawing.value = true;
  scoreResult.value = null;

  const pt = getNormalizedPoint(e);
  activeStroke.value = [pt];
  redrawCanvas();
}

function onPointerMove(e: PointerEvent) {
  if (!isDrawing.value || activePointerId.value !== e.pointerId || !activeStroke.value) return;
  const pt = getNormalizedPoint(e);
  const last = activeStroke.value[activeStroke.value.length - 1];
  const distSq = (pt.x - last.x) ** 2 + (pt.y - last.y) ** 2;
  // 過濾極小抖動點，保持筆畫滑順
  if (distSq < 0.00004) return;
  activeStroke.value.push(pt);
  redrawCanvas();
}

function finishStroke(e: PointerEvent) {
  if (!isDrawing.value || activePointerId.value !== e.pointerId) return;
  const canvas = canvasRef.value;
  if (canvas && canvas.hasPointerCapture(e.pointerId)) {
    canvas.releasePointerCapture(e.pointerId);
  }

  if (activeStroke.value && activeStroke.value.length > 0) {
    strokes.value = [...strokes.value, activeStroke.value];
  }
  activeStroke.value = null;
  isDrawing.value = false;
  activePointerId.value = null;
  redrawCanvas();
}

function clearCanvas() {
  strokes.value = [];
  activeStroke.value = null;
  scoreResult.value = null;
  redrawCanvas();
}

function undoLastStroke() {
  if (strokes.value.length === 0) return;
  strokes.value = strokes.value.slice(0, -1);
  scoreResult.value = null;
  redrawCanvas();
}

function handleEvaluate() {
  const result = evaluateHandwriting(
    currentChar.value,
    strokes.value,
    getStrokeWidthRatio()
  );
  scoreResult.value = result;

  // 記錄當次練習此字的最高分
  const prevBest = sessionBestScores.value[currentChar.value] || 0;
  if (result.score > prevBest) {
    sessionBestScores.value = {
      ...sessionBestScores.value,
      [currentChar.value]: result.score
    };
  }

  if (result.score >= 8) {
    playSuccessChime();
  } else if (result.score >= 5) {
    playStepCorrectSound();
  } else {
    playErrorBuzz();
  }
}

function selectCharIndex(idx: number) {
  const list = charList.value;
  if (list.length === 0) return;
  currentIndex.value = (idx + list.length) % list.length;
  clearCanvas();
}

function pickRandomChar() {
  const list = charList.value;
  if (list.length <= 1) return;
  let nextIdx = currentIndex.value;
  while (nextIdx === currentIndex.value) {
    nextIdx = Math.floor(Math.random() * list.length);
  }
  selectCharIndex(nextIdx);
}

async function speakCurrentChar() {
  const char = currentChar.value;
  if (!char) return;
  speaker.stop();
  isSpeaking.value = true;
  try {
    if (category.value === 'zhuyin') {
      await speaker.speakParagraph(char, {
        ...props.speechSettings,
        rate: Math.min(props.speechSettings.rate || 0.85, 0.85)
      });
    } else if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      await new Promise<void>((resolve) => {
        const u = new SpeechSynthesisUtterance(char);
        u.lang = 'en-US';
        u.rate = 0.85;
        u.pitch = 1.05;
        u.onend = () => resolve();
        u.onerror = () => resolve();
        window.speechSynthesis.speak(u);
      });
    }
  } finally {
    isSpeaking.value = false;
  }
}

const scoreBadgeClass = computed(() => {
  if (!scoreResult.value) return '';
  if (scoreResult.value.score >= 8) return 'score-high';
  if (scoreResult.value.score >= 5) return 'score-mid';
  return 'score-low';
});

const starCount = computed(() => {
  if (!scoreResult.value) return 0;
  return Math.max(1, Math.min(5, Math.ceil(scoreResult.value.score / 2)));
});

watch(category, () => {
  currentIndex.value = 0;
  clearCanvas();
});

watch([guideMode, penColor], () => {
  redrawCanvas();
});

onMounted(async () => {
  await nextTick();
  syncCanvasSize();
  if (typeof ResizeObserver !== 'undefined' && canvasWrapRef.value) {
    resizeObserver = new ResizeObserver(() => {
      syncCanvasSize();
    });
    resizeObserver.observe(canvasWrapRef.value);
  }
});

onUnmounted(() => {
  speaker.stop();
  if (resizeObserver) {
    resizeObserver.disconnect();
    resizeObserver = null;
  }
});
</script>

<template>
  <main class="handwriting-page">
    <!-- 頂部控制列：字庫分類 & 底圖深淺 -->
    <section class="hw-toolbar">
      <div class="cat-pills" role="tablist" aria-label="練習字庫分類">
        <button
          v-for="cat in CATEGORIES"
          :key="cat.value"
          type="button"
          class="cat-pill"
          :class="{ active: category === cat.value }"
          @click="category = cat.value"
        >
          {{ cat.label }}
        </button>
      </div>

      <div class="guide-switch" role="group" aria-label="底圖顯示模式">
        <button
          v-for="gm in GUIDE_MODES"
          :key="gm.value"
          type="button"
          class="guide-btn"
          :class="{ active: guideMode === gm.value }"
          @click="guideMode = gm.value"
        >
          {{ gm.label }}
        </button>
      </div>
    </section>

    <!-- 快捷選字橫向列表 -->
    <section class="char-strip-card">
      <div class="char-strip-header">
        <span class="strip-label">✏️ 點選要練習的字（已練 {{ practicedCount }} 字）</span>
        <div class="nav-mini-btns">
          <button type="button" class="mini-nav-btn" @click="selectCharIndex(currentIndex - 1)">
            ‹ 上一字
          </button>
          <button type="button" class="mini-nav-btn" @click="pickRandomChar">
            🎲 隨機
          </button>
          <button type="button" class="mini-nav-btn" @click="selectCharIndex(currentIndex + 1)">
            下一字 ›
          </button>
        </div>
      </div>

      <div class="char-strip" role="listbox" aria-label="字元選擇列表">
        <button
          v-for="(ch, idx) in charList"
          :key="ch"
          type="button"
          class="char-chip"
          :class="{
            active: idx === currentIndex,
            practiced: sessionBestScores[ch] !== undefined
          }"
          @click="selectCharIndex(idx)"
        >
          <span>{{ ch }}</span>
          <span v-if="sessionBestScores[ch]" class="chip-best">{{ sessionBestScores[ch] }}</span>
        </button>
      </div>
    </section>

    <!-- 主要手寫練字板 -->
    <section class="board-card">
      <div class="board-header">
        <div class="current-char-meta">
          <span class="pencil-badge">✏️</span>
          <div>
            <div class="meta-title">
              練習寫：<strong class="meta-char">{{ currentChar }}</strong>
            </div>
            <span class="meta-sub">用手指或觸控筆照著格子裡的底圖慢慢寫</span>
          </div>
        </div>

        <div class="board-header-right">
          <button
            type="button"
            class="btn-speak-char"
            :class="{ speaking: isSpeaking }"
            @click="speakCurrentChar"
            title="唸出這個字"
          >
            <span class="material-symbols-outlined">
              {{ isSpeaking ? 'graphic_eq' : 'volume_up' }}
            </span>
            <span>唸出來</span>
          </button>
        </div>
      </div>

      <!-- 畫布區（置中正方形田字格，禁止捲動干擾手寫） -->
      <div ref="canvasWrapRef" class="canvas-stage">
        <div class="canvas-frame">
          <canvas
            ref="canvasRef"
            class="writing-canvas"
            @pointerdown="onPointerDown"
            @pointermove="onPointerMove"
            @pointerup="finishStroke"
            @pointercancel="finishStroke"
          ></canvas>
        </div>
      </div>

      <!-- 筆色與操作按鈕列 -->
      <div class="canvas-controls">
        <div class="pen-palette" aria-label="畫筆顏色">
          <button
            v-for="color in PEN_COLORS"
            :key="color.value"
            type="button"
            class="color-dot"
            :class="{ active: penColor === color.value }"
            :style="{ backgroundColor: color.value }"
            :title="color.name"
            :aria-label="color.name"
            @click="penColor = color.value"
          ></button>
        </div>

        <div class="action-btns">
          <button
            type="button"
            class="btn-tool"
            :disabled="!hasStrokes"
            @click="undoLastStroke"
          >
            <span class="material-symbols-outlined">undo</span>
            <span>復原</span>
          </button>

          <button
            type="button"
            class="btn-tool"
            :disabled="!hasStrokes"
            @click="clearCanvas"
          >
            <span class="material-symbols-outlined">ink_eraser</span>
            <span>重寫</span>
          </button>

          <button
            type="button"
            class="btn-evaluate"
            :disabled="!hasStrokes"
            @click="handleEvaluate"
          >
            <span class="material-symbols-outlined">grade</span>
            <span>評分</span>
          </button>
        </div>
      </div>
    </section>

    <!-- 評分結果回饋卡片（1 ~ 10 分） -->
    <Transition name="fade-up">
      <section v-if="scoreResult" class="score-card" :class="scoreBadgeClass">
        <div class="score-left">
          <div class="score-circle">
            <span class="score-num">{{ scoreResult.score }}</span>
            <span class="score-max">/ 10 分</span>
          </div>
          <div class="score-stars" :aria-label="`${starCount} 顆星`">
            <span v-for="n in 5" :key="n" class="star-icon">
              {{ n <= starCount ? '⭐' : '☆' }}
            </span>
          </div>
        </div>

        <div class="score-right">
          <h3 class="score-title">{{ scoreResult.title }}</h3>
          <p class="score-feedback">{{ scoreResult.feedback }}</p>

          <div class="metric-bars">
            <div class="metric-row">
              <span class="metric-label">筆畫完整度</span>
              <div class="metric-track">
                <div class="metric-fill fill-cov" :style="{ width: `${scoreResult.coveragePct}%` }"></div>
              </div>
              <span class="metric-val">{{ scoreResult.coveragePct }}%</span>
            </div>
            <div class="metric-row">
              <span class="metric-label">對齊準確度</span>
              <div class="metric-track">
                <div class="metric-fill fill-prec" :style="{ width: `${scoreResult.precisionPct}%` }"></div>
              </div>
              <span class="metric-val">{{ scoreResult.precisionPct }}%</span>
            </div>
          </div>

          <div class="score-next-actions">
            <button type="button" class="btn-retry" @click="clearCanvas">
              ✏️ 再寫一次
            </button>
            <button type="button" class="btn-next-char" @click="selectCharIndex(currentIndex + 1)">
              練下一個字 →
            </button>
          </div>
        </div>
      </section>
    </Transition>
  </main>
</template>

<style scoped>
.handwriting-page {
  flex: 1;
  width: 100%;
  max-width: 780px;
  margin: 0 auto;
  padding: 0.9rem 1rem 2rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

/* 頂部控制列 */
.hw-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.cat-pills {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.35rem;
}

.cat-pill {
  padding: 0.35rem 0.85rem;
  border-radius: 999px;
  font-size: 0.86rem;
  font-weight: 700;
  background: rgba(255, 255, 255, 0.9);
  color: var(--text-muted);
  border: 1px solid var(--border);
}

.cat-pill.active {
  background: var(--primary);
  color: #ffffff;
  border-color: var(--primary);
  box-shadow: 0 3px 10px rgba(99, 102, 241, 0.25);
}

.guide-switch {
  display: inline-flex;
  background: rgba(255, 255, 255, 0.9);
  border: 1px solid var(--border);
  border-radius: 999px;
  padding: 2px;
}

.guide-btn {
  padding: 0.28rem 0.7rem;
  border-radius: 999px;
  font-size: 0.8rem;
  font-weight: 700;
  background: transparent;
  color: var(--text-muted);
}

.guide-btn.active {
  background: var(--accent);
  color: #ffffff;
}

/* 選字橫條 */
.char-strip-card {
  background: rgba(255, 255, 255, 0.94);
  border: 1.5px solid var(--border);
  border-radius: 18px;
  padding: 0.65rem 0.85rem;
  box-shadow: var(--shadow-sm);
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
}

.char-strip-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.4rem;
}

.strip-label {
  font-size: 0.82rem;
  font-weight: 700;
  color: var(--text-muted);
}

.nav-mini-btns {
  display: flex;
  align-items: center;
  gap: 0.35rem;
}

.mini-nav-btn {
  padding: 0.22rem 0.6rem;
  border-radius: 999px;
  font-size: 0.78rem;
  font-weight: 700;
  background: var(--surface-alt);
  color: var(--text-main);
  border: 1px solid var(--border);
}

.mini-nav-btn:hover {
  background: var(--primary-light);
  color: var(--primary-hover);
}

.char-strip {
  display: flex;
  align-items: center;
  gap: 0.38rem;
  overflow-x: auto;
  padding: 0.2rem 0.1rem 0.3rem;
  scrollbar-width: thin;
}

.char-chip {
  position: relative;
  flex: 0 0 auto;
  min-width: 40px;
  height: 40px;
  border-radius: 12px;
  background: #f8fafc;
  color: var(--text-main);
  border: 1.5px solid var(--border);
  font-size: 1.08rem;
  font-weight: 800;
  padding: 0 0.45rem;
}

.char-chip.practiced {
  border-color: #a7f3d0;
  background: #ecfdf5;
}

.char-chip.active {
  background: var(--primary);
  color: #ffffff;
  border-color: var(--primary);
  box-shadow: 0 3px 10px rgba(99, 102, 241, 0.28);
}

.chip-best {
  position: absolute;
  top: -5px;
  right: -5px;
  min-width: 18px;
  height: 18px;
  border-radius: 999px;
  background: #f59e0b;
  color: #ffffff;
  font-size: 0.64rem;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0 3px;
  border: 1.5px solid #ffffff;
}

/* 練字板主卡 */
.board-card {
  background: rgba(255, 255, 255, 0.96);
  border: 2px solid var(--border);
  border-radius: 24px;
  padding: 1rem 1.2rem;
  box-shadow: var(--shadow-md);
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
}

.board-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.6rem;
}

.current-char-meta {
  display: flex;
  align-items: center;
  gap: 0.65rem;
}

.pencil-badge {
  width: 44px;
  height: 44px;
  border-radius: 14px;
  background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
  border: 1.5px solid #fcd34d;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 1.55rem;
}

.meta-title {
  font-size: 1.08rem;
  font-weight: 800;
  color: var(--text-main);
}

.meta-char {
  display: inline-block;
  margin-left: 0.15rem;
  padding: 0.05rem 0.5rem;
  border-radius: 10px;
  background: var(--primary-light);
  color: var(--primary-hover);
  font-size: 1.3rem;
}

.meta-sub {
  font-size: 0.78rem;
  color: var(--text-muted);
  font-weight: 600;
}

.btn-speak-char {
  background: var(--sky-light);
  color: #0369a1;
  padding: 0.42rem 0.9rem;
  border-radius: 999px;
  font-size: 0.88rem;
  font-weight: 700;
}

.btn-speak-char.speaking {
  background: var(--secondary);
  color: #ffffff;
}

/* 畫布區 */
.canvas-stage {
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
}

.canvas-frame {
  border-radius: 22px;
  border: 3px solid #c7d2fe;
  background: #ffffff;
  box-shadow: inset 0 2px 10px rgba(99, 102, 241, 0.06), 0 8px 20px rgba(15, 23, 42, 0.06);
  overflow: hidden;
  line-height: 0;
}

.writing-canvas {
  display: block;
  touch-action: none;
  cursor: crosshair;
  user-select: none;
  -webkit-user-select: none;
}

/* 筆色與控制按鈕 */
.canvas-controls {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.65rem;
  padding-top: 0.2rem;
}

.pen-palette {
  display: flex;
  align-items: center;
  gap: 0.45rem;
}

.color-dot {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: 2.5px solid #ffffff;
  box-shadow: 0 0 0 1.5px #cbd5e1;
  padding: 0;
}

.color-dot.active {
  box-shadow: 0 0 0 2.5px var(--primary);
  transform: scale(1.12);
}

.action-btns {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.btn-tool {
  background: var(--surface-alt);
  color: var(--text-main);
  border: 1.5px solid var(--border);
  padding: 0.52rem 0.95rem;
  border-radius: 999px;
  font-size: 0.9rem;
  font-weight: 700;
}

.btn-tool:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.btn-evaluate {
  background: linear-gradient(135deg, #6366f1 0%, #4f46e5 100%);
  color: #ffffff;
  padding: 0.55rem 1.35rem;
  border-radius: 999px;
  font-size: 0.98rem;
  font-weight: 800;
  box-shadow: 0 4px 14px rgba(99, 102, 241, 0.32);
}

.btn-evaluate:disabled {
  opacity: 0.45;
  cursor: not-allowed;
  box-shadow: none;
}

/* 評分結果卡 */
.score-card {
  background: #ffffff;
  border-radius: 22px;
  padding: 1.1rem 1.25rem;
  border: 2px solid var(--border);
  box-shadow: var(--shadow-md);
  display: flex;
  align-items: center;
  gap: 1.2rem;
}

.score-card.score-high {
  border-color: #6ee7b7;
  background: linear-gradient(135deg, #ffffff 0%, #ecfdf5 100%);
}

.score-card.score-mid {
  border-color: #fcd34d;
  background: linear-gradient(135deg, #ffffff 0%, #fffbeb 100%);
}

.score-card.score-low {
  border-color: #fca5a5;
  background: linear-gradient(135deg, #ffffff 0%, #fef2f2 100%);
}

.score-left {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.35rem;
  flex-shrink: 0;
}

.score-circle {
  width: 92px;
  height: 92px;
  border-radius: 50%;
  background: #ffffff;
  border: 4px solid var(--primary);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  box-shadow: var(--shadow-sm);
}

.score-high .score-circle {
  border-color: #10b981;
  color: #059669;
}

.score-mid .score-circle {
  border-color: #f59e0b;
  color: #d97706;
}

.score-low .score-circle {
  border-color: #ef4444;
  color: #dc2626;
}

.score-num {
  font-size: 2.1rem;
  font-weight: 800;
  line-height: 1;
}

.score-max {
  font-size: 0.72rem;
  font-weight: 700;
  opacity: 0.75;
}

.score-stars {
  font-size: 0.95rem;
  letter-spacing: 1px;
}

.score-right {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
}

.score-title {
  font-size: 1.2rem;
  font-weight: 800;
  color: var(--text-main);
}

.score-feedback {
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--text-muted);
}

.metric-bars {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  margin-top: 0.15rem;
}

.metric-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.8rem;
  font-weight: 700;
}

.metric-label {
  width: 72px;
  color: var(--text-muted);
  flex-shrink: 0;
}

.metric-track {
  flex: 1;
  height: 8px;
  border-radius: 999px;
  background: #e2e8f0;
  overflow: hidden;
}

.metric-fill {
  height: 100%;
  border-radius: 999px;
  transition: width 0.35s ease;
}

.fill-cov {
  background: linear-gradient(90deg, #6366f1, #818cf8);
}

.fill-prec {
  background: linear-gradient(90deg, #10b981, #34d399);
}

.metric-val {
  width: 38px;
  text-align: right;
  color: var(--text-main);
}

.score-next-actions {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  margin-top: 0.3rem;
  flex-wrap: wrap;
}

.btn-retry {
  background: #ffffff;
  color: var(--text-main);
  border: 1.5px solid var(--border);
  padding: 0.45rem 0.95rem;
  border-radius: 999px;
  font-size: 0.86rem;
  font-weight: 700;
}

.btn-next-char {
  background: var(--success);
  color: #ffffff;
  padding: 0.45rem 1.05rem;
  border-radius: 999px;
  font-size: 0.86rem;
  font-weight: 700;
}

.fade-up-enter-active,
.fade-up-leave-active {
  transition: opacity 0.22s ease, transform 0.22s ease;
}

.fade-up-enter-from,
.fade-up-leave-to {
  opacity: 0;
  transform: translateY(8px);
}

/* 手機版 RWD */
@media (max-width: 640px) {
  .handwriting-page {
    padding: 0.5rem 0.5rem 1.4rem;
    gap: 0.55rem;
  }

  .hw-toolbar {
    gap: 0.4rem;
  }

  .cat-pills,
  .guide-switch {
    width: 100%;
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .cat-pill,
  .guide-btn {
    padding: 0.28rem 0.35rem;
    font-size: 0.78rem;
    justify-content: center;
  }

  .board-card {
    padding: 0.8rem 0.75rem;
    border-radius: 18px;
    gap: 0.65rem;
  }

  .pencil-badge {
    width: 38px;
    height: 38px;
    font-size: 1.3rem;
  }

  .meta-sub {
    display: none;
  }

  .canvas-controls {
    flex-direction: column;
    align-items: stretch;
  }

  .pen-palette {
    justify-content: center;
  }

  .action-btns {
    display: grid;
    grid-template-columns: 1fr 1fr 1.35fr;
    gap: 0.4rem;
  }

  .btn-tool,
  .btn-evaluate {
    padding: 0.5rem 0.5rem;
    font-size: 0.86rem;
  }

  .score-card {
    flex-direction: column;
    text-align: center;
    padding: 1rem 0.9rem;
    gap: 0.8rem;
  }

  .score-right {
    width: 100%;
  }

  .score-next-actions {
    justify-content: center;
  }
}
</style>
