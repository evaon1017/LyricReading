<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue';
import type { SpeechSettings } from '../types';
import { LyricSpeaker } from '../utils/speechHelper';
import {
  ZHUYIN_QUESTIONS,
  getTwemojiUrl,
  type ZhuyinCategory,
  type ZhuyinQuestion
} from '../data/zhuyinQuestions';
import {
  playStepCorrectSound,
  playSuccessChime,
  playErrorBuzz
} from '../utils/soundEffects';
import ZhuyinKeyboard from './ZhuyinKeyboard.vue';

const props = defineProps<{
  speechSettings: SpeechSettings;
}>();

type PracticeMode = 'combined' | 'full' | 'full_with_tone';
type CategoryFilter = 'all' | ZhuyinCategory;

const CATEGORIES: { value: CategoryFilter; label: string }[] = [
  { value: 'all', label: '全部結合韻' },
  { value: 'ㄨ 結合韻', label: 'ㄨ 家族' },
  { value: 'ㄧ 結合韻', label: 'ㄧ 家族' },
  { value: 'ㄩ 結合韻', label: 'ㄩ 家族' }
];

const CELEBRATION_MESSAGES = [
  '太棒了！答對了！',
  '好厲害喔！完全正確！',
  '你真是注音小達人！',
  '答對了！給你拍拍手！'
];

const practiceMode = ref<PracticeMode>('full');
const categoryFilter = ref<CategoryFilter>('all');
const autoSpeak = ref<boolean>(true);

const questionQueue = ref<ZhuyinQuestion[]>([]);
const queueIndex = ref<number>(0);

const enteredSymbols = ref<string[]>([]);
const isSpeaking = ref<boolean>(false);
const isShaking = ref<boolean>(false);
const wrongKey = ref<string | null>(null);
const correctKey = ref<string | null>(null);
const slotWrongFlash = ref<boolean>(false);

const showSuccessModal = ref<boolean>(false);
const successMessage = ref<string>(CELEBRATION_MESSAGES[0]);
const countdownSeconds = ref<number>(3);
const correctCount = ref<number>(0);
const wrongCount = ref<number>(0);
const skipCount = ref<number>(0);
const imageLoadFailed = ref<boolean>(false);

const speaker = new LyricSpeaker();
let shakeTimer: number | null = null;
let keyFlashTimer: number | null = null;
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

const filteredQuestions = computed(() => {
  if (categoryFilter.value === 'all') return ZHUYIN_QUESTIONS;
  return ZHUYIN_QUESTIONS.filter((q) => q.category === categoryFilter.value);
});

const currentQuestion = computed<ZhuyinQuestion>(() => {
  return questionQueue.value[queueIndex.value] || filteredQuestions.value[0] || ZHUYIN_QUESTIONS[0];
});

/** 當次頁面統計總分：答對 +1、答錯 -2、跳過 -1 */
const totalScore = computed<number>(() => {
  return correctCount.value * 1 - wrongCount.value * 2 - skipCount.value * 1;
});

/** 依目前模式決定需要依序按下的注音符號序列 */
const expectedSequence = computed<string[]>(() => {
  const q = currentQuestion.value;
  if (practiceMode.value === 'combined') {
    return [q.combined[0], q.combined[1]];
  }
  const base = q.initial ? [q.initial, q.combined[0], q.combined[1]] : [q.combined[0], q.combined[1]];
  if (practiceMode.value === 'full_with_tone' && q.tone) {
    return [...base, q.tone];
  }
  return base;
});

/** 題目提示字拆解（把最後一個目標字凸顯出來） */
const phraseParts = computed(() => {
  const q = currentQuestion.value;
  const idx = q.phrase.lastIndexOf(q.targetChar);
  if (idx === -1) {
    return { prefix: q.phrase, target: '' };
  }
  return {
    prefix: q.phrase.slice(0, idx),
    target: q.phrase.slice(idx)
  };
});

function rebuildQueue(shouldSpeak = true) {
  questionQueue.value = shuffleArray(filteredQuestions.value);
  queueIndex.value = 0;
  resetQuestionState(shouldSpeak);
}

function resetQuestionState(shouldSpeak = true) {
  enteredSymbols.value = [];
  wrongKey.value = null;
  correctKey.value = null;
  slotWrongFlash.value = false;
  imageLoadFailed.value = false;
  clearModalTimers();
  showSuccessModal.value = false;

  if (shouldSpeak && autoSpeak.value) {
    speakCurrentQuestion();
  }
}

async function speakCurrentQuestion() {
  const q = currentQuestion.value;
  if (!q) return;
  speaker.stop();
  isSpeaking.value = true;
  try {
    await speaker.speakParagraph(q.phrase, {
      ...props.speechSettings,
      rate: Math.min(props.speechSettings.rate || 0.85, 0.9)
    });
  } finally {
    isSpeaking.value = false;
  }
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

function goToNextQuestion() {
  clearModalTimers();
  showSuccessModal.value = false;
  if (queueIndex.value + 1 < questionQueue.value.length) {
    queueIndex.value += 1;
  } else {
    questionQueue.value = shuffleArray(filteredQuestions.value);
    queueIndex.value = 0;
  }
  resetQuestionState(true);
}

function skipQuestion() {
  skipCount.value += 1;
  goToNextQuestion();
}

function triggerWrongFeedback(symbol: string) {
  wrongCount.value += 1;
  playErrorBuzz();
  wrongKey.value = symbol;
  slotWrongFlash.value = true;

  // 重置並觸發 1 秒螢幕抖動
  isShaking.value = false;
  requestAnimationFrame(() => {
    isShaking.value = true;
  });

  if (shakeTimer !== null) clearTimeout(shakeTimer);
  shakeTimer = window.setTimeout(() => {
    isShaking.value = false;
    shakeTimer = null;
  }, 1000);

  if (keyFlashTimer !== null) clearTimeout(keyFlashTimer);
  keyFlashTimer = window.setTimeout(() => {
    wrongKey.value = null;
    slotWrongFlash.value = false;
    keyFlashTimer = null;
  }, 550);
}

function triggerSuccessModal() {
  correctCount.value += 1;
  playSuccessChime();
  successMessage.value =
    CELEBRATION_MESSAGES[Math.floor(Math.random() * CELEBRATION_MESSAGES.length)];
  countdownSeconds.value = 3;
  showSuccessModal.value = true;

  clearModalTimers();
  countdownInterval = window.setInterval(() => {
    if (countdownSeconds.value > 1) {
      countdownSeconds.value -= 1;
    }
  }, 1000);

  modalTimer = window.setTimeout(() => {
    goToNextQuestion();
  }, 3000);
}

function handleKeyPress(symbol: string) {
  if (showSuccessModal.value) return;

  const nextIndex = enteredSymbols.value.length;
  const expectedSymbol = expectedSequence.value[nextIndex];

  if (symbol === expectedSymbol) {
    enteredSymbols.value = [...enteredSymbols.value, symbol];
    correctKey.value = symbol;

    if (keyFlashTimer !== null) clearTimeout(keyFlashTimer);
    keyFlashTimer = window.setTimeout(() => {
      correctKey.value = null;
      keyFlashTimer = null;
    }, 350);

    if (enteredSymbols.value.length === expectedSequence.value.length) {
      triggerSuccessModal();
    } else {
      playStepCorrectSound();
    }
  } else {
    triggerWrongFeedback(symbol);
  }
}

watch(categoryFilter, () => {
  rebuildQueue(true);
});

watch(practiceMode, () => {
  resetQuestionState(false);
});

onMounted(() => {
  rebuildQueue(true);
});

onUnmounted(() => {
  speaker.stop();
  clearModalTimers();
  if (shakeTimer !== null) clearTimeout(shakeTimer);
  if (keyFlashTimer !== null) clearTimeout(keyFlashTimer);
});
</script>

<template>
  <main class="zhuyin-page" :class="{ 'is-shaking': isShaking }">
    <!-- 頂部控制列：分類、模式、答對計數 -->
    <section class="zhuyin-toolbar">
      <div class="category-pills" role="tablist" aria-label="結合韻分類">
        <button
          v-for="cat in CATEGORIES"
          :key="cat.value"
          type="button"
          class="cat-pill"
          :class="{ active: categoryFilter === cat.value }"
          @click="categoryFilter = cat.value"
        >
          {{ cat.label }}
        </button>
      </div>

      <div class="toolbar-right">
        <div class="mode-switch" role="group" aria-label="練習模式">
          <button
            type="button"
            class="mode-btn"
            :class="{ active: practiceMode === 'combined' }"
            @click="practiceMode = 'combined'"
          >
            只輸入結合韻
          </button>
          <button
            type="button"
            class="mode-btn"
            :class="{ active: practiceMode === 'full' }"
            @click="practiceMode = 'full'"
          >
            輸入完整注音
          </button>
          <button
            type="button"
            class="mode-btn"
            :class="{ active: practiceMode === 'full_with_tone' }"
            @click="practiceMode = 'full_with_tone'"
          >
            含第幾聲
          </button>
        </div>
      </div>
    </section>

    <!-- 當次練習成績統計列（重整頁面歸零） -->
    <section class="stats-bar" aria-label="當次練習統計">
      <div class="stat-chip stat-score" title="答對 +1 分、答錯 -2 分、跳過 -1 分">
        <span>🏆 總分</span>
        <strong>{{ totalScore }} 分</strong>
      </div>
      <div class="stat-chip stat-correct" title="答對 1 題 +1 分">
        <span>✅ 答對</span>
        <strong>{{ correctCount }}</strong>
      </div>
      <div class="stat-chip stat-wrong" title="答錯 1 次 -2 分">
        <span>❌ 答錯</span>
        <strong>{{ wrongCount }}</strong>
      </div>
      <div class="stat-chip stat-skip" title="跳過 1 題 -1 分">
        <span>⏭️ 跳過</span>
        <strong>{{ skipCount }}</strong>
      </div>
    </section>

    <!-- 中央題目卡片 + 朗讀按鈕 + 有序答案格 -->
    <section class="question-card" :class="{ 'card-wrong': slotWrongFlash }">
      <div class="question-top">
        <!-- 免費開源 Twemoji 圖片（含 Emoji 備援） -->
        <div class="illustration-box">
          <img
            v-if="!imageLoadFailed"
            :src="getTwemojiUrl(currentQuestion.twemojiCode)"
            :alt="currentQuestion.phrase"
            class="question-img"
            @error="imageLoadFailed = true"
          />
          <span v-else class="question-emoji">{{ currentQuestion.emoji }}</span>
        </div>

        <div class="question-info">
          <div class="question-badges">
            <span class="badge-category">{{ currentQuestion.category }}</span>
            <label class="auto-speak-toggle">
              <input v-model="autoSpeak" type="checkbox" />
              <span>自動唸題</span>
            </label>
          </div>

          <div class="phrase-display">
            <span class="phrase-prefix">{{ phraseParts.prefix }}</span>
            <span v-if="phraseParts.target" class="phrase-target">{{ phraseParts.target }}</span>
          </div>

          <!-- 朗讀按鈕區（大按鈕方便小朋友反覆點擊聆聽） -->
          <div class="speak-actions">
            <button
              type="button"
              class="btn-speak-main"
              :class="{ 'is-speaking': isSpeaking }"
              @click="speakCurrentQuestion"
            >
              <span class="material-symbols-outlined">
                {{ isSpeaking ? 'graphic_eq' : 'volume_up' }}
              </span>
              <span>{{ isSpeaking ? '正在唸題目...' : '再聽一次' }}</span>
            </button>

            <button
              type="button"
              class="btn-skip"
              title="跳過此題（-1分）"
              @click="skipQuestion"
            >
              <span class="material-symbols-outlined">skip_next</span>
              <span class="skip-text">換一題</span>
            </button>
          </div>
        </div>
      </div>

      <!-- 有順序性的注音作答格子 -->
      <div class="answer-area">
        <span class="answer-hint-label">
          請依序按下 {{ expectedSequence.length }} 個注音：
        </span>

        <div class="slots-row">
          <!-- 在「只輸入結合韻」模式下，若該字有聲母，顯示為已給定的提示前綴 -->
          <div
            v-if="practiceMode === 'combined' && currentQuestion.initial"
            class="zhuyin-slot slot-given"
            title="已提供聲母"
          >
            {{ currentQuestion.initial }}
          </div>

          <div
            v-for="(_, idx) in expectedSequence"
            :key="`${currentQuestion.id}-${practiceMode}-${idx}`"
            class="zhuyin-slot"
            :class="{
              'slot-filled': idx < enteredSymbols.length,
              'slot-active': idx === enteredSymbols.length,
              'slot-error': idx === enteredSymbols.length && slotWrongFlash
            }"
          >
            <span v-if="idx < enteredSymbols.length" class="slot-char">
              {{ enteredSymbols[idx] }}
            </span>
            <span v-else class="slot-placeholder">{{ idx + 1 }}</span>
          </div>

          <!-- 非「含第幾聲」模式時，若該字有二/三/四/輕聲，顯示聲調提示 -->
          <div
            v-if="practiceMode !== 'full_with_tone' && currentQuestion.tone"
            class="zhuyin-slot slot-tone-given"
            title="聲調"
          >
            {{ currentQuestion.tone }}
          </div>
        </div>
      </div>
    </section>

    <!-- 螢幕注音鍵盤（RWD 貼合視窗下方，不需上下捲動即可作答） -->
    <section class="keyboard-dock">
      <ZhuyinKeyboard
        :disabled="showSuccessModal"
        :wrong-key="wrongKey"
        :correct-key="correctKey"
        @press="handleKeyPress"
      />
    </section>

    <!-- 答對慶祝 Modal（3 秒自動關閉並進入下一題） -->
    <Transition name="pop">
      <div v-if="showSuccessModal" class="celebration-backdrop" @click="goToNextQuestion">
        <div class="celebration-modal" @click.stop>
          <!-- 飄落彩帶 / 星星特效 -->
          <div class="confetti-layer" aria-hidden="true">
            <span class="confetti c1">🎉</span>
            <span class="confetti c2">⭐</span>
            <span class="confetti c3">✨</span>
            <span class="confetti c4">🌟</span>
            <span class="confetti c5">🎈</span>
            <span class="confetti c6">🎊</span>
          </div>

          <div class="celebration-img-wrap">
            <img
              v-if="!imageLoadFailed"
              :src="getTwemojiUrl(currentQuestion.twemojiCode)"
              :alt="currentQuestion.phrase"
              class="celebration-img"
            />
            <span v-else class="celebration-emoji">{{ currentQuestion.emoji }}</span>
          </div>

          <h2 class="celebration-title">{{ successMessage }}</h2>

          <div class="celebration-answer">
            <span class="answer-char">{{ currentQuestion.targetChar }}</span>
            <span class="answer-eq">＝</span>
            <span class="answer-zhuyin">
              {{ currentQuestion.initial }}{{ currentQuestion.combined.join('') }}{{ currentQuestion.tone }}
            </span>
          </div>

          <div class="celebration-countdown">
            <div class="countdown-bar">
              <div class="countdown-fill"></div>
            </div>
            <p class="countdown-text">{{ countdownSeconds }} 秒後自動下一題</p>
          </div>

          <button type="button" class="btn-next-now" @click="goToNextQuestion">
            馬上換下一題 →
          </button>
        </div>
      </div>
    </Transition>
  </main>
</template>

<style scoped>
.zhuyin-page {
  flex: 1;
  width: 100%;
  max-width: 860px;
  margin: 0 auto;
  padding: 0.9rem 1rem 1.2rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

/* 答錯時的 1 秒螢幕抖動特效 */
.zhuyin-page.is-shaking {
  animation: screen-shake 0.95s cubic-bezier(0.36, 0.07, 0.19, 0.97) both;
}

@keyframes screen-shake {
  0%, 100% { transform: translate3d(0, 0, 0); }
  10%, 30%, 50%, 70%, 90% { transform: translate3d(-8px, 0, 0); }
  20%, 40%, 60%, 80% { transform: translate3d(8px, 0, 0); }
}

/* 頂部工具列 */
.zhuyin-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.category-pills {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.35rem;
}

.cat-pill {
  padding: 0.35rem 0.8rem;
  border-radius: 999px;
  font-size: 0.85rem;
  font-weight: 700;
  background: rgba(255, 255, 255, 0.85);
  color: var(--text-muted);
  border: 1px solid var(--border);
}

.cat-pill.active {
  background: var(--primary);
  color: #ffffff;
  border-color: var(--primary);
  box-shadow: 0 3px 10px rgba(99, 102, 241, 0.25);
}

.toolbar-right {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.mode-switch {
  display: inline-flex;
  background: rgba(255, 255, 255, 0.9);
  border: 1px solid var(--border);
  border-radius: 999px;
  padding: 2px;
}

.mode-btn {
  padding: 0.28rem 0.7rem;
  border-radius: 999px;
  font-size: 0.8rem;
  font-weight: 700;
  background: transparent;
  color: var(--text-muted);
}

.mode-btn.active {
  background: var(--accent);
  color: #ffffff;
}

.score-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.28rem 0.7rem;
  border-radius: 999px;
  background: #fef3c7;
  color: #b45309;
  font-weight: 800;
  font-size: 0.9rem;
  border: 1px solid #fcd34d;
}

.stats-bar {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.45rem;
}

.stat-chip {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.35rem;
  padding: 0.38rem 0.65rem;
  border-radius: 14px;
  font-size: 0.85rem;
  font-weight: 700;
  border: 1px solid var(--border);
  background: rgba(255, 255, 255, 0.9);
  white-space: nowrap;
}

.stat-score {
  background: #fef3c7;
  color: #b45309;
  border-color: #fcd34d;
}

.stat-correct {
  background: #ecfdf5;
  color: #065f46;
  border-color: #a7f3d0;
}

.stat-wrong {
  background: #fef2f2;
  color: #b91c1c;
  border-color: #fecaca;
}

.stat-skip {
  background: #f1f5f9;
  color: #475569;
  border-color: #cbd5e1;
}

/* 題目卡片 */
.question-card {
  background: rgba(255, 255, 255, 0.96);
  border: 2px solid var(--border);
  border-radius: 24px;
  padding: 1rem 1.25rem;
  box-shadow: var(--shadow-md);
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
  transition: border-color 0.2s ease, background-color 0.2s ease;
}

.question-card.card-wrong {
  border-color: #f87171;
  background: #fff5f5;
}

.question-top {
  display: flex;
  align-items: center;
  gap: 1.1rem;
}

.illustration-box {
  width: 88px;
  height: 88px;
  flex-shrink: 0;
  border-radius: 20px;
  background: linear-gradient(135deg, #fef3c7 0%, #e0f2fe 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid #fde68a;
}

.question-img {
  width: 64px;
  height: 64px;
  object-fit: contain;
}

.question-emoji {
  font-size: 3rem;
  line-height: 1;
}

.question-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
}

.question-badges {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.badge-category {
  font-size: 0.75rem;
  font-weight: 700;
  padding: 0.15rem 0.55rem;
  border-radius: 999px;
  background: var(--sky-light);
  color: #0369a1;
}

.auto-speak-toggle {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--text-muted);
  cursor: pointer;
}

.phrase-display {
  font-size: 1.45rem;
  font-weight: 800;
  color: var(--text-main);
  line-height: 1.25;
}

.phrase-target {
  display: inline-block;
  margin-left: 0.15rem;
  padding: 0.05rem 0.45rem;
  border-radius: 10px;
  background: #fef3c7;
  color: #b45309;
  border: 1.5px dashed #f59e0b;
}

.speak-actions {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  flex-wrap: wrap;
}

.btn-speak-main {
  background: linear-gradient(135deg, #6366f1 0%, #4f46e5 100%);
  color: #ffffff;
  font-size: 1rem;
  font-weight: 700;
  padding: 0.55rem 1.2rem;
  border-radius: 999px;
  box-shadow: 0 4px 14px rgba(99, 102, 241, 0.32);
  touch-action: manipulation;
}

.btn-speak-main:hover {
  transform: translateY(-1px);
}

.btn-speak-main.is-speaking {
  background: linear-gradient(135deg, #ec4899 0%, #db2777 100%);
  animation: pulse-speak 1s infinite;
}

@keyframes pulse-speak {
  0%, 100% { box-shadow: 0 0 0 0 rgba(236, 72, 153, 0.45); }
  50% { box-shadow: 0 0 0 10px rgba(236, 72, 153, 0); }
}

.btn-skip {
  background: var(--surface-alt);
  color: var(--text-muted);
  border: 1px solid var(--border);
  padding: 0.5rem 0.85rem;
  border-radius: 999px;
  font-size: 0.85rem;
  font-weight: 700;
}

/* 有順序性的注音作答格子 */
.answer-area {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.6rem;
  padding-top: 0.65rem;
  border-top: 1px dashed var(--border);
}

.answer-hint-label {
  font-size: 0.88rem;
  font-weight: 700;
  color: var(--text-muted);
}

.slots-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.zhuyin-slot {
  width: 52px;
  height: 56px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.65rem;
  font-weight: 800;
  border: 2px dashed #cbd5e1;
  background: #f8fafc;
  color: #94a3b8;
  transition: all 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.zhuyin-slot.slot-given {
  border-style: solid;
  border-color: #c7d2fe;
  background: #eef2ff;
  color: #4338ca;
  width: 46px;
  height: 52px;
  font-size: 1.45rem;
}

.zhuyin-slot.slot-tone-given {
  border-style: solid;
  border-color: #fbcfe8;
  background: #fdf2f8;
  color: #be185d;
  width: 38px;
  height: 46px;
  font-size: 1.35rem;
}

.zhuyin-slot.slot-active {
  border-style: solid;
  border-color: var(--primary);
  background: #eef2ff;
  color: var(--primary);
  box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.16);
}

.zhuyin-slot.slot-filled {
  border-style: solid;
  border-color: #10b981;
  background: #d1fae5;
  color: #065f46;
  animation: slot-pop 0.28s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.zhuyin-slot.slot-error {
  border-color: #ef4444;
  background: #fee2e2;
  color: #dc2626;
}

.slot-placeholder {
  font-size: 0.95rem;
  font-weight: 700;
  opacity: 0.6;
}

@keyframes slot-pop {
  0% { transform: scale(0.75); }
  70% { transform: scale(1.12); }
  100% { transform: scale(1); }
}

.keyboard-dock {
  margin-top: 0.15rem;
}

.score-total {
  font-size: 0.76rem;
  font-weight: 600;
  opacity: 0.78;
}

/* === 3 秒答對慶祝 Modal === */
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
  max-width: 380px;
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
  gap: 0.85rem;
}

.confetti-layer {
  position: absolute;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
}

.confetti {
  position: absolute;
  font-size: 1.6rem;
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

.celebration-img-wrap {
  width: 112px;
  height: 112px;
  border-radius: 50%;
  background: linear-gradient(135deg, #fef3c7 0%, #d1fae5 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  animation: celebrate-bounce 0.8s ease infinite alternate;
}

.celebration-img {
  width: 82px;
  height: 82px;
  object-fit: contain;
}

.celebration-emoji {
  font-size: 4rem;
}

@keyframes celebrate-bounce {
  0% { transform: translateY(0) scale(1); }
  100% { transform: translateY(-8px) scale(1.06); }
}

.celebration-title {
  font-size: 1.5rem;
  font-weight: 800;
  color: #059669;
}

.celebration-answer {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.45rem 1rem;
  border-radius: 16px;
  background: #f0fdf4;
  border: 1.5px solid #86efac;
  font-size: 1.35rem;
  font-weight: 800;
  color: #166534;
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
  font-size: 0.92rem;
  font-weight: 700;
  padding: 0.5rem 1.2rem;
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

/* === 手機版 RWD：確保題目＋朗讀按鈕＋作答格＋注音鍵盤一頁掌握 === */
@media (max-width: 640px) {
  .zhuyin-page {
    padding: 0.45rem 0.45rem 0.75rem;
    gap: 0.5rem;
  }

  .zhuyin-toolbar {
    gap: 0.35rem;
  }

  .toolbar-right {
    width: 100%;
  }

  .mode-switch {
    width: 100%;
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .cat-pill {
    padding: 0.25rem 0.55rem;
    font-size: 0.75rem;
  }

  .mode-btn {
    padding: 0.26rem 0.3rem;
    font-size: 0.74rem;
    justify-content: center;
    white-space: nowrap;
  }

  .stats-bar {
    gap: 0.3rem;
  }

  .stat-chip {
    padding: 0.28rem 0.25rem;
    font-size: 0.72rem;
    gap: 0.2rem;
    border-radius: 10px;
  }

  .question-card {
    padding: 0.7rem 0.8rem;
    border-radius: 18px;
    gap: 0.55rem;
  }

  .question-top {
    gap: 0.7rem;
  }

  .illustration-box {
    width: 66px;
    height: 66px;
    border-radius: 14px;
  }

  .question-img {
    width: 48px;
    height: 48px;
  }

  .question-emoji {
    font-size: 2.2rem;
  }

  .phrase-display {
    font-size: 1.18rem;
  }

  .btn-speak-main {
    padding: 0.42rem 0.95rem;
    font-size: 0.9rem;
  }

  .btn-skip {
    padding: 0.4rem 0.65rem;
    font-size: 0.78rem;
  }

  .answer-area {
    padding-top: 0.45rem;
    gap: 0.4rem;
  }

  .answer-hint-label {
    font-size: 0.78rem;
  }

  .zhuyin-slot {
    width: 44px;
    height: 46px;
    font-size: 1.4rem;
    border-radius: 11px;
  }

  .zhuyin-slot.slot-given {
    width: 38px;
    height: 42px;
    font-size: 1.25rem;
  }

  .zhuyin-slot.slot-tone-given {
    width: 32px;
    height: 38px;
    font-size: 1.15rem;
  }
}
</style>
