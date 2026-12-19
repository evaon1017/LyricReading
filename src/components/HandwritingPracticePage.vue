<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from 'vue';
import type { SpeechSettings } from '../types';
import { LyricSpeaker } from '../utils/speechHelper';
import {
  getCharsByCategories,
  drawTemplateCharacter,
  evaluateHandwriting,
  DEFAULT_HANDWRITING_SCORING_CONFIG,
  HANDWRITING_SCORING_PRESETS,
  loadHandwritingScoringConfig,
  saveHandwritingScoringConfig,
  type HandwritingCategory,
  type HandwritingScoringConfig,
  type Stroke
} from '../utils/handwritingScorer';
import {
  playSuccessChime,
  playErrorBuzz
} from '../utils/soundEffects';

const props = withDefaults(
  defineProps<{
    speechSettings: SpeechSettings;
    showSettings?: boolean;
  }>(),
  {
    showSettings: false
  }
);

const emit = defineEmits<{
  (e: 'close-settings'): void;
}>();

const SCOPES: { value: HandwritingCategory; symbol: string; label: string }[] = [
  { value: 'zhuyin', symbol: 'ㄅ', label: '注音' },
  { value: 'upper', symbol: 'A', label: '大寫' },
  { value: 'lower', symbol: 'a', label: '小寫' },
  { value: 'digit', symbol: '9', label: '數字' }
];

const scoringConfig = ref<HandwritingScoringConfig>(loadHandwritingScoringConfig());
const showSavedBadge = ref<boolean>(false);

function applyPreset(config: Partial<HandwritingScoringConfig>) {
  scoringConfig.value = { ...scoringConfig.value, ...config };
  saveHandwritingScoringConfig(scoringConfig.value);
  flashSavedBadge();
}

function resetScoringConfig() {
  scoringConfig.value = { ...DEFAULT_HANDWRITING_SCORING_CONFIG };
  saveHandwritingScoringConfig(scoringConfig.value);
  flashSavedBadge();
}

function handleSaveScoringConfig() {
  saveHandwritingScoringConfig(scoringConfig.value);
  flashSavedBadge();
}

function flashSavedBadge() {
  showSavedBadge.value = true;
  setTimeout(() => {
    showSavedBadge.value = false;
  }, 1800);
}

const selectedScopes = ref<HandwritingCategory[]>(['upper', 'lower', 'digit']);

const charQueue = ref<string[]>([]);
const queueIndex = ref<number>(0);

const canvasRef = ref<HTMLCanvasElement | null>(null);
const canvasWrapRef = ref<HTMLDivElement | null>(null);
const canvasDisplaySize = ref<number>(320);

const strokes = ref<Stroke[]>([]);
const activeStroke = ref<Stroke | null>(null);
const isDrawing = ref<boolean>(false);
const activePointerId = ref<number | null>(null);

const isSpeaking = ref<boolean>(false);
const isShaking = ref<boolean>(false);
const retryScore = ref<number | null>(null);

// 3 秒答對慶祝 Modal（當次頁面累積總分，不落地儲存，重整歸零）
const showSuccessModal = ref<boolean>(false);
const lastSuccessScore = ref<number>(10);
const sessionTotalScore = ref<number>(0);
const countdownSeconds = ref<number>(3);

const speaker = new LyricSpeaker();
let resizeObserver: ResizeObserver | null = null;
let shakeTimer: number | null = null;
let retryBadgeTimer: number | null = null;
let modalTimer: number | null = null;
let countdownInterval: number | null = null;

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

const activePool = computed(() => getCharsByCategories(selectedScopes.value));

const currentChar = computed(() => {
  return charQueue.value[queueIndex.value] || activePool.value[0] || 'A';
});

const hasStrokes = computed(() => strokes.value.length > 0);

const starCount = computed(() => {
  return Math.max(1, Math.min(5, Math.ceil(lastSuccessScore.value / 2)));
});

function toggleScope(scope: HandwritingCategory) {
  const current = selectedScopes.value;
  if (current.includes(scope)) {
    // 至少保留一個範圍被選取
    if (current.length <= 1) return;
    selectedScopes.value = current.filter((s) => s !== scope);
  } else {
    selectedScopes.value = [...current, scope];
  }
}

function rebuildQueue() {
  charQueue.value = shuffleArray(activePool.value);
  queueIndex.value = 0;
  clearCanvas();
}

function clearModalTimers() {
  if (modalTimer !== null) {
    clearTimeout(modalTimer);
    modalTimer = null;
  }
  if (countdownInterval !== null) {
    clearInterval(countdownInterval);
    countdownInterval = null;
  }
}

function goToNextRandomChar() {
  clearModalTimers();
  showSuccessModal.value = false;
  if (queueIndex.value + 1 < charQueue.value.length) {
    queueIndex.value += 1;
  } else {
    charQueue.value = shuffleArray(activePool.value);
    queueIndex.value = 0;
  }
  clearCanvas();
}

function getStrokeWidthRatio(): number {
  return 0.055;
}

function getGuideColor(): string | null {
  const op = scoringConfig.value.guideOpacity;
  if (op <= 0) return null;
  return `rgba(99, 102, 241, ${op})`;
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
  ctx.strokeStyle = 'rgba(203, 213, 225, 0.75)';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([6, 6]);

  ctx.beginPath();
  ctx.moveTo(0, size / 2);
  ctx.lineTo(size, size / 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(size / 2, 0);
  ctx.lineTo(size / 2, size);
  ctx.stroke();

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
  ctx.strokeStyle = scoringConfig.value.penColor;
  ctx.fillStyle = scoringConfig.value.penColor;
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

  drawGridLines(ctx, size);

  const guideColor = getGuideColor();
  if (guideColor) {
    drawTemplateCharacter(ctx, currentChar.value, size, guideColor);
  }

  for (const stroke of strokes.value) {
    drawStrokePath(ctx, stroke, size);
  }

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
  if (showSuccessModal.value) return;
  if (e.button !== 0 && e.pointerType === 'mouse') return;
  const canvas = canvasRef.value;
  if (!canvas) return;

  canvas.setPointerCapture(e.pointerId);
  activePointerId.value = e.pointerId;
  isDrawing.value = true;
  retryScore.value = null;

  const pt = getNormalizedPoint(e);
  activeStroke.value = [pt];
  redrawCanvas();
}

function onPointerMove(e: PointerEvent) {
  if (!isDrawing.value || activePointerId.value !== e.pointerId || !activeStroke.value) return;
  const pt = getNormalizedPoint(e);
  const last = activeStroke.value[activeStroke.value.length - 1];
  const distSq = (pt.x - last.x) ** 2 + (pt.y - last.y) ** 2;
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
  retryScore.value = null;
  redrawCanvas();
}

function undoLastStroke() {
  if (strokes.value.length === 0) return;
  strokes.value = strokes.value.slice(0, -1);
  retryScore.value = null;
  redrawCanvas();
}

function triggerSuccessModal(score: number) {
  playSuccessChime();
  lastSuccessScore.value = score;
  sessionTotalScore.value += score;
  countdownSeconds.value = 3;
  showSuccessModal.value = true;

  clearModalTimers();
  countdownInterval = window.setInterval(() => {
    if (countdownSeconds.value > 1) {
      countdownSeconds.value -= 1;
    }
  }, 1000);

  modalTimer = window.setTimeout(() => {
    goToNextRandomChar();
  }, 3000);
}

function triggerRetryShake(score: number) {
  playErrorBuzz();
  retryScore.value = score;

  isShaking.value = false;
  requestAnimationFrame(() => {
    isShaking.value = true;
  });

  if (shakeTimer !== null) clearTimeout(shakeTimer);
  shakeTimer = window.setTimeout(() => {
    isShaking.value = false;
    shakeTimer = null;
  }, 1000);

  if (retryBadgeTimer !== null) clearTimeout(retryBadgeTimer);
  retryBadgeTimer = window.setTimeout(() => {
    retryScore.value = null;
    retryBadgeTimer = null;
  }, 2200);
}

function handleEvaluate() {
  if (showSuccessModal.value || !hasStrokes.value) return;
  const result = evaluateHandwriting(
    currentChar.value,
    strokes.value,
    getStrokeWidthRatio(),
    scoringConfig.value
  );

  if (result.score >= scoringConfig.value.passScore) {
    triggerSuccessModal(result.score);
  } else {
    triggerRetryShake(result.score);
  }
}

async function speakCurrentChar() {
  const char = currentChar.value;
  if (!char) return;
  speaker.stop();
  isSpeaking.value = true;
  try {
    const isEnglish = /^[A-Za-z]$/.test(char);
    if (!isEnglish) {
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

watch(selectedScopes, () => {
  rebuildQueue();
});

watch(
  () => [scoringConfig.value.guideOpacity, scoringConfig.value.penColor],
  () => {
    redrawCanvas();
  }
);

onMounted(async () => {
  rebuildQueue();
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
  clearModalTimers();
  if (shakeTimer !== null) clearTimeout(shakeTimer);
  if (retryBadgeTimer !== null) clearTimeout(retryBadgeTimer);
  if (resizeObserver) {
    resizeObserver.disconnect();
    resizeObserver = null;
  }
});
</script>

<template>
  <main class="handwriting-page" :class="{ 'is-shaking': isShaking }">
    <!-- 家長專區：手寫評分標準設定面板（從頂部「家長專區」開啟，避免小朋友誤按） -->
    <section v-if="showSettings" class="hw-settings-drawer" aria-label="家長手寫評分標準設定">
      <div class="hw-settings-header">
        <div class="hw-settings-title">
          <span class="material-symbols-outlined">edit_note</span>
          <h3>家長設定：手寫評分標準</h3>
        </div>
        <div class="hw-settings-actions">
          <span v-if="showSavedBadge" class="saved-pill">✓ 已儲存</span>
          <button type="button" class="btn-settings-reset" @click="resetScoringConfig">
            恢復預設
          </button>
          <button type="button" class="btn-settings-save" @click="handleSaveScoringConfig">
            儲存
          </button>
          <button
            type="button"
            class="btn-settings-close"
            aria-label="關閉設定"
            @click="emit('close-settings')"
          >
            ✕
          </button>
        </div>
      </div>

      <!-- 快速套用預設嚴格度 -->
      <div class="preset-row">
        <span class="preset-label">快速套用：</span>
        <button
          v-for="preset in HANDWRITING_SCORING_PRESETS"
          :key="preset.id"
          type="button"
          class="preset-btn"
          @click="applyPreset(preset.config)"
        >
          {{ preset.label }}
        </button>
      </div>

      <!-- 細部評分參數滑桿 -->
      <div class="hw-settings-grid">
        <div class="setting-item">
          <div class="setting-label-row">
            <label>過關門檻分數</label>
            <span class="setting-val">{{ scoringConfig.passScore }} 分</span>
          </div>
          <input
            v-model.number="scoringConfig.passScore"
            type="range"
            min="4"
            max="9"
            step="1"
            class="setting-slider"
          />
          <small>達到此分數以上才會跳出 3 秒慶祝並換下一題。</small>
        </div>

        <div class="setting-item">
          <div class="setting-label-row">
            <label>容錯半徑（越小越嚴）</label>
            <span class="setting-val">{{ scoringConfig.toleranceRadius.toFixed(1) }} px</span>
          </div>
          <input
            v-model.number="scoringConfig.toleranceRadius"
            type="range"
            min="2.0"
            max="10.0"
            step="0.5"
            class="setting-slider"
          />
          <small>筆畫偏離底圖的允許誤差範圍，調小會要求更貼齊底圖。</small>
        </div>

        <div class="setting-item">
          <div class="setting-label-row">
            <label>高分嚴格曲線指數</label>
            <span class="setting-val">{{ scoringConfig.strictnessExponent.toFixed(2) }}</span>
          </div>
          <input
            v-model.number="scoringConfig.strictnessExponent"
            type="range"
            min="1.0"
            max="2.5"
            step="0.05"
            class="setting-slider"
          />
          <small>數值越高，越需要極度標準工整才能拿到 9～10 分。</small>
        </div>

        <div class="setting-item">
          <div class="setting-label-row">
            <label>防亂塗墨水上限</label>
            <span class="setting-val">{{ scoringConfig.maxInkRatio.toFixed(2) }}x</span>
          </div>
          <input
            v-model.number="scoringConfig.maxInkRatio"
            type="range"
            min="1.2"
            max="3.0"
            step="0.05"
            class="setting-slider"
          />
          <small>手寫面積超過標準字的此倍率即扣分，防止亂塗拿分。</small>
        </div>

        <div class="setting-item">
          <div class="setting-label-row">
            <label>底圖透明度</label>
            <span class="setting-val">
              {{
                scoringConfig.guideOpacity <= 0
                  ? '隱藏 (0%)'
                  : `${Math.round(scoringConfig.guideOpacity * 100)}%`
              }}
            </span>
          </div>
          <input
            v-model.number="scoringConfig.guideOpacity"
            type="range"
            min="0"
            max="0.8"
            step="0.02"
            class="setting-slider"
          />
          <small>往左調到 0% 為完全隱藏底圖（默寫模式），往右越深越清楚。</small>
        </div>

        <div class="setting-item">
          <div class="setting-label-row">
            <label for="hw-pen-color">畫筆顏色（調色盤）</label>
            <span class="setting-val color-hex-val">
              <span
                class="color-preview-dot"
                :style="{ backgroundColor: scoringConfig.penColor }"
              ></span>
              {{ scoringConfig.penColor.toUpperCase() }}
            </span>
          </div>
          <div class="color-picker-row">
            <input
              id="hw-pen-color"
              v-model="scoringConfig.penColor"
              type="color"
              class="color-picker-input"
              aria-label="選擇畫筆顏色"
            />
            <span class="color-picker-hint">點擊色塊自由挑選畫筆顏色</span>
          </div>
        </div>

        <div class="setting-item setting-item-wide">
          <div class="setting-label-row">
            <label>完整度 / 準確度配重</label>
            <span class="setting-val">
              完整 {{ Math.round(scoringConfig.coverageWeight * 100) }}% / 準確 {{ Math.round((1 - scoringConfig.coverageWeight) * 100) }}%
            </span>
          </div>
          <input
            v-model.number="scoringConfig.coverageWeight"
            type="range"
            min="0.2"
            max="0.8"
            step="0.05"
            class="setting-slider"
          />
          <small>往左偏重「不寫出界」，往右偏重「每一筆都要描到」。</small>
        </div>
      </div>
    </section>

    <!-- 頂部控制列：多選隨機範圍 (ㄅ / A / a / 9) -->
    <section class="hw-toolbar">
      <div class="scope-pills" role="group" aria-label="練習範圍（可複選）">
        <button
          v-for="sc in SCOPES"
          :key="sc.value"
          type="button"
          class="scope-pill"
          :class="{ active: selectedScopes.includes(sc.value) }"
          :aria-pressed="selectedScopes.includes(sc.value)"
          @click="toggleScope(sc.value)"
        >
          <span class="scope-symbol">{{ sc.symbol }}</span>
          <span class="scope-check" v-if="selectedScopes.includes(sc.value)">✓</span>
        </button>
      </div>
    </section>

    <!-- 主要手寫練字板 -->
    <section class="board-card" :class="{ 'card-wrong': retryScore !== null }">
      <div class="board-header">
        <div class="current-char-meta">
          <span class="pencil-badge">✏️</span>
          <strong class="meta-char">{{ currentChar }}</strong>
          <span v-if="retryScore !== null" class="retry-score-pill">
            {{ retryScore }} / 10
          </span>
        </div>

        <div class="board-header-right">
          <button
            type="button"
            class="btn-speak-char"
            :class="{ speaking: isSpeaking }"
            @click="speakCurrentChar"
            title="唸出來"
          >
            <span class="material-symbols-outlined">
              {{ isSpeaking ? 'graphic_eq' : 'volume_up' }}
            </span>
          </button>

          <button
            type="button"
            class="btn-skip-char"
            @click="goToNextRandomChar"
            title="換一題"
          >
            <span class="material-symbols-outlined">skip_next</span>
            <span>換一題</span>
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

      <!-- 操作按鈕列 -->
      <div class="canvas-controls">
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
            <span class="material-symbols-outlined">check_circle</span>
            <span>寫好了</span>
          </button>
        </div>
      </div>
    </section>

    <!-- 3 秒答對慶祝 Popup Modal（答對時才顯示本次分數與累積總分） -->
    <Transition name="pop">
      <div v-if="showSuccessModal" class="celebration-backdrop" @click="goToNextRandomChar">
        <div class="celebration-modal" @click.stop>
          <div class="confetti-layer" aria-hidden="true">
            <span class="confetti c1">🎉</span>
            <span class="confetti c2">⭐</span>
            <span class="confetti c3">✨</span>
            <span class="confetti c4">🌟</span>
            <span class="confetti c5">🎈</span>
            <span class="confetti c6">🎊</span>
          </div>

          <div class="celebration-badge-wrap">
            <span class="celebration-char">{{ currentChar }}</span>
          </div>

          <div class="celebration-score-row">
            <span class="big-score">{{ lastSuccessScore }}</span>
            <span class="big-score-max">/ 10</span>
          </div>

          <div class="celebration-stars" :aria-label="`${starCount} 顆星`">
            <span v-for="n in 5" :key="n" class="star-item">
              {{ n <= starCount ? '⭐' : '☆' }}
            </span>
          </div>

          <div class="session-total-pill">
            🏆 總分：{{ sessionTotalScore }} 分
          </div>

          <div class="celebration-countdown">
            <div class="countdown-bar">
              <div class="countdown-fill"></div>
            </div>
            <p class="countdown-text">{{ countdownSeconds }} 秒後下一題</p>
          </div>

          <button type="button" class="btn-next-now" @click="goToNextRandomChar">
            下一題 →
          </button>
        </div>
      </div>
    </Transition>
  </main>
</template>

<style scoped>
.handwriting-page {
  flex: 1;
  width: 100%;
  max-width: 720px;
  margin: 0 auto;
  padding: 0.9rem 1rem 1.8rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.handwriting-page.is-shaking {
  animation: screen-shake 0.95s cubic-bezier(0.36, 0.07, 0.19, 0.97) both;
}

@keyframes screen-shake {
  0%, 100% { transform: translate3d(0, 0, 0); }
  10%, 30%, 50%, 70%, 90% { transform: translate3d(-8px, 0, 0); }
  20%, 40%, 60%, 80% { transform: translate3d(8px, 0, 0); }
}

/* 頂部控制列 */
.hw-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.scope-pills {
  display: flex;
  align-items: center;
  gap: 0.4rem;
}

.scope-pill {
  position: relative;
  min-width: 56px;
  height: 38px;
  padding: 0 0.85rem;
  border-radius: 999px;
  font-size: 1.05rem;
  font-weight: 800;
  background: rgba(255, 255, 255, 0.92);
  color: var(--text-muted);
  border: 1.5px solid var(--border);
  gap: 0.25rem;
}

.scope-pill.active {
  background: var(--primary);
  color: #ffffff;
  border-color: var(--primary);
  box-shadow: 0 3px 10px rgba(99, 102, 241, 0.28);
}

.scope-check {
  font-size: 0.78rem;
  font-weight: 900;
}

.guide-switch {
  display: inline-flex;
  background: rgba(255, 255, 255, 0.92);
  border: 1.5px solid var(--border);
  border-radius: 999px;
  padding: 2px;
}

.guide-btn {
  padding: 0.28rem 0.72rem;
  border-radius: 999px;
  font-size: 0.82rem;
  font-weight: 700;
  background: transparent;
  color: var(--text-muted);
}

.guide-btn.active {
  background: var(--accent);
  color: #ffffff;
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
  transition: border-color 0.2s ease, background-color 0.2s ease;
}

.board-card.card-wrong {
  border-color: #f87171;
  background: #fff5f5;
}

.board-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.6rem;
}

.current-char-meta {
  display: flex;
  align-items: center;
  gap: 0.55rem;
}

.pencil-badge {
  width: 42px;
  height: 42px;
  border-radius: 14px;
  background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
  border: 1.5px solid #fcd34d;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 1.45rem;
}

.meta-char {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 46px;
  height: 44px;
  padding: 0 0.6rem;
  border-radius: 12px;
  background: var(--primary-light);
  color: var(--primary-hover);
  font-size: 1.65rem;
  font-weight: 800;
}

.retry-score-pill {
  padding: 0.22rem 0.65rem;
  border-radius: 999px;
  background: #fee2e2;
  color: #dc2626;
  font-size: 0.92rem;
  font-weight: 800;
  border: 1px solid #fca5a5;
}

.board-header-right {
  display: flex;
  align-items: center;
  gap: 0.45rem;
}

.btn-speak-char {
  width: 42px;
  height: 42px;
  border-radius: 50%;
  background: var(--sky-light);
  color: #0369a1;
  padding: 0;
}

.btn-speak-char.speaking {
  background: var(--secondary);
  color: #ffffff;
}

.btn-skip-char {
  background: var(--surface-alt);
  color: var(--text-muted);
  border: 1.5px solid var(--border);
  padding: 0.45rem 0.85rem;
  border-radius: 999px;
  font-size: 0.86rem;
  font-weight: 700;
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
  padding-top: 0.15rem;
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
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  color: #ffffff;
  padding: 0.55rem 1.35rem;
  border-radius: 999px;
  font-size: 0.98rem;
  font-weight: 800;
  box-shadow: 0 4px 14px rgba(16, 185, 129, 0.32);
}

.btn-evaluate:disabled {
  opacity: 0.45;
  cursor: not-allowed;
  box-shadow: none;
}

/* === 3 秒答對慶祝 Modal（同結合韻練習風格） === */
.celebration-backdrop {
  position: fixed;
  inset: 0;
  z-index: 2000;
  background: rgba(15, 23, 42, 0.48);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
}

.celebration-modal {
  position: relative;
  width: 100%;
  max-width: 340px;
  background: #ffffff;
  border-radius: 28px;
  padding: 1.8rem 1.4rem 1.4rem;
  text-align: center;
  box-shadow: 0 24px 48px rgba(0, 0, 0, 0.22);
  border: 3px solid #fde68a;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
}

.confetti-layer {
  position: absolute;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
}

.confetti {
  position: absolute;
  font-size: 1.65rem;
  animation: confetti-fall 2.6s ease-out infinite;
}

.c1 { left: 10%; top: -10%; animation-delay: 0s; }
.c2 { left: 28%; top: -12%; animation-delay: 0.25s; }
.c3 { left: 48%; top: -8%; animation-delay: 0.1s; }
.c4 { left: 68%; top: -14%; animation-delay: 0.35s; }
.c5 { left: 84%; top: -10%; animation-delay: 0.15s; }
.c6 { left: 92%; top: -16%; animation-delay: 0.45s; }

@keyframes confetti-fall {
  0% { transform: translateY(0) rotate(0deg) scale(0.8); opacity: 1; }
  100% { transform: translateY(320px) rotate(320deg) scale(1.1); opacity: 0; }
}

.celebration-badge-wrap {
  width: 104px;
  height: 104px;
  border-radius: 50%;
  background: linear-gradient(135deg, #fef3c7 0%, #d1fae5 100%);
  border: 3px solid #86efac;
  display: flex;
  align-items: center;
  justify-content: center;
  animation: celebrate-bounce 0.75s ease infinite alternate;
}

.celebration-char {
  font-size: 3.4rem;
  font-weight: 800;
  color: #065f46;
  line-height: 1;
}

@keyframes celebrate-bounce {
  0% { transform: translateY(0) scale(1); }
  100% { transform: translateY(-8px) scale(1.07); }
}

.celebration-score-row {
  display: inline-flex;
  align-items: baseline;
  gap: 0.25rem;
  color: #059669;
  font-weight: 800;
}

.big-score {
  font-size: 2.6rem;
  line-height: 1;
}

.big-score-max {
  font-size: 1.15rem;
  opacity: 0.7;
}

.celebration-stars {
  font-size: 1.55rem;
  letter-spacing: 3px;
}

.celebration-countdown {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.countdown-bar {
  width: 100%;
  height: 8px;
  background: #e2e8f0;
  border-radius: 999px;
  overflow: hidden;
}

.countdown-fill {
  height: 100%;
  width: 100%;
  background: linear-gradient(90deg, #10b981, #f59e0b);
  transform-origin: left center;
  animation: countdown-shrink 3s linear forwards;
}

@keyframes countdown-shrink {
  from { transform: scaleX(1); }
  to { transform: scaleX(0); }
}

.countdown-text {
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--text-muted);
}

.btn-next-now {
  background: var(--primary);
  color: #ffffff;
  font-size: 0.95rem;
  font-weight: 700;
  padding: 0.5rem 1.3rem;
  border-radius: 999px;
}

.pop-enter-active,
.pop-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.pop-enter-from,
.pop-leave-to {
  opacity: 0;
  transform: scale(0.92);
}

/* 手機版 RWD */
@media (max-width: 640px) {
  .handwriting-page {
    padding: 0.5rem 0.5rem 1rem;
    gap: 0.5rem;
  }

  .hw-toolbar {
    gap: 0.4rem;
  }

  .scope-pills {
    width: 100%;
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 0.35rem;
  }

  .scope-pill {
    min-width: 0;
    height: 36px;
    padding: 0 0.4rem;
    font-size: 0.98rem;
  }

  .guide-switch {
    width: 100%;
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .guide-btn {
    padding: 0.26rem 0.35rem;
    font-size: 0.78rem;
    justify-content: center;
  }

  .board-card {
    padding: 0.75rem 0.7rem;
    border-radius: 18px;
    gap: 0.6rem;
  }

  .pencil-badge {
    width: 36px;
    height: 36px;
    font-size: 1.25rem;
  }

  .meta-char {
    min-width: 40px;
    height: 38px;
    font-size: 1.4rem;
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
    padding: 0.5rem 0.45rem;
    font-size: 0.86rem;
  }

  .hw-settings-grid {
    grid-template-columns: 1fr;
  }

  .setting-item-wide {
    grid-column: span 1;
  }
}

/* 家長設定：手寫評分標準面板 */
.hw-settings-drawer {
  background: #ffffff;
  border: 2px solid #c7d2fe;
  border-radius: 20px;
  padding: 1rem 1.1rem;
  box-shadow: var(--shadow-md);
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
}

.hw-settings-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.5rem;
  padding-bottom: 0.6rem;
  border-bottom: 1px dashed var(--border);
}

.hw-settings-title {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  color: var(--primary-hover);
}

.hw-settings-title h3 {
  font-size: 1rem;
  font-weight: 800;
}

.hw-settings-actions {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  flex-wrap: wrap;
}

.saved-pill {
  font-size: 0.78rem;
  font-weight: 800;
  color: #059669;
  background: #d1fae5;
  padding: 0.2rem 0.55rem;
  border-radius: 999px;
}

.btn-settings-reset {
  background: var(--surface-alt);
  color: var(--text-muted);
  border: 1px solid var(--border);
  padding: 0.3rem 0.7rem;
  border-radius: 999px;
  font-size: 0.8rem;
  font-weight: 700;
}

.btn-settings-save {
  background: var(--primary);
  color: #ffffff;
  padding: 0.32rem 0.8rem;
  border-radius: 999px;
  font-size: 0.82rem;
  font-weight: 700;
}

.btn-settings-close {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: var(--surface-alt);
  color: var(--text-muted);
  font-weight: 700;
}

.preset-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.4rem;
}

.preset-label {
  font-size: 0.82rem;
  font-weight: 700;
  color: var(--text-muted);
}

.preset-btn {
  padding: 0.26rem 0.7rem;
  border-radius: 999px;
  font-size: 0.8rem;
  font-weight: 700;
  background: #eef2ff;
  color: #3730a3;
  border: 1px solid #c7d2fe;
}

.preset-btn:hover {
  background: var(--primary);
  color: #ffffff;
}

.hw-settings-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem;
}

.setting-item {
  background: var(--surface-alt);
  border: 1px solid var(--border);
  border-radius: 14px;
  padding: 0.65rem 0.8rem;
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
}

.setting-item-wide {
  grid-column: span 2;
}

.setting-label-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.4rem;
  font-size: 0.84rem;
  font-weight: 700;
  color: var(--text-main);
}

.setting-val {
  font-size: 0.8rem;
  font-weight: 800;
  color: var(--primary-hover);
  background: var(--primary-light);
  padding: 0.1rem 0.48rem;
  border-radius: 999px;
  white-space: nowrap;
}

.setting-slider {
  width: 100%;
  accent-color: var(--primary);
}

.setting-item small {
  font-size: 0.74rem;
  color: var(--text-muted);
  line-height: 1.35;
}

.color-hex-val {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
}

.color-preview-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  border: 1px solid rgba(15, 23, 42, 0.2);
}

.color-picker-row {
  display: flex;
  align-items: center;
  gap: 0.65rem;
}

.color-picker-input {
  width: 48px;
  height: 34px;
  border: 1.5px solid var(--border);
  border-radius: 10px;
  background: #ffffff;
  padding: 2px;
  cursor: pointer;
}

.color-picker-hint {
  font-size: 0.76rem;
  color: var(--text-muted);
  font-weight: 600;
}

.session-total-pill {
  padding: 0.35rem 0.95rem;
  border-radius: 999px;
  background: #fef3c7;
  color: #b45309;
  border: 1.5px solid #fcd34d;
  font-size: 1.02rem;
  font-weight: 800;
}

.canvas-controls {
  justify-content: center;
}

.hw-toolbar {
  justify-content: center;
}

@media (max-width: 640px) {
  .hw-settings-grid {
    grid-template-columns: 1fr;
  }

  .setting-item-wide {
    grid-column: span 1;
  }
}
</style>
