<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import {
  createLotteryDraw,
  fetchLotteryDraw,
  drawLotteryOption,
  type LotteryDraw
} from '../utils/firebaseService';

// === 狀態：設定模式 vs 使用模式 ===
const drawKeyFromUrl = ref<string>('');
const isLoading = ref<boolean>(false);
const loadError = ref<string>('');
const currentDraw = ref<LotteryDraw | null>(null);

// 設定模式表單
const showCreateForm = ref<boolean>(false);
const formTitle = ref<string>('');
const formOptionsText = ref<string>('');
const formParticipantsText = ref<string>('');
const isSubmitting = ref<boolean>(false);
const formError = ref<string>('');

// 設定模式建立成功 Modal
const showCreatedModal = ref<boolean>(false);
const createdResult = ref<{
  key: string;
  title: string;
  url: string;
  optionsCount: number;
  participantsCount: number;
} | null>(null);
const copiedShareMessage = ref<boolean>(false);

// 使用模式操作
const selectedParticipant = ref<string>('');
const isDrawing = ref<boolean>(false);
const copiedLink = ref<boolean>(false);

function parseLines(raw: string): string[] {
  return raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

const parsedOptions = computed(() => parseLines(formOptionsText.value));
const parsedParticipants = computed(() => parseLines(formParticipantsText.value));

const isUseMode = computed(() => Boolean(drawKeyFromUrl.value && currentDraw.value));

const remainingParticipants = computed(() => {
  if (!currentDraw.value) return [];
  const drawnSet = new Set(currentDraw.value.results.map((r) => r.participant));
  return currentDraw.value.participants.filter((p) => !drawnSet.has(p));
});

const remainingOptions = computed(() => {
  if (!currentDraw.value) return [];
  const usedSet = new Set(currentDraw.value.results.map((r) => r.option));
  return currentDraw.value.options.filter((o) => !usedSet.has(o));
});

const shareUrl = computed(() => {
  if (typeof window === 'undefined' || !currentDraw.value) return '';
  const url = new URL(window.location.href);
  url.searchParams.set('draw', currentDraw.value.key);
  url.hash = '#/lottery';
  return url.toString();
});

async function loadDrawFromQuery() {
  if (typeof window === 'undefined') return;
  const params = new URLSearchParams(window.location.search);
  const key = params.get('draw')?.trim() || '';
  drawKeyFromUrl.value = key;

  if (!key) {
    currentDraw.value = null;
    loadError.value = '';
    return;
  }

  isLoading.value = true;
  loadError.value = '';
  try {
    const data = await fetchLotteryDraw(key);
    currentDraw.value = data;
    // 預設選取第一位尚未抽籤的人員
    const drawnSet = new Set(data.results.map((r) => r.participant));
    const firstRemaining = data.participants.find((p) => !drawnSet.has(p));
    selectedParticipant.value = firstRemaining || '';
  } catch (err) {
    currentDraw.value = null;
    loadError.value = err instanceof Error ? err.message : '讀取抽籤資料失敗';
  } finally {
    isLoading.value = false;
  }
}

async function handleCreateSubmit() {
  formError.value = '';

  const title = formTitle.value.trim();
  const options = parsedOptions.value;
  const participants = parsedParticipants.value;

  if (!title) {
    formError.value = '請輸入抽籤標題';
    return;
  }
  if (options.length === 0) {
    formError.value = '請至少輸入一個選項（一行一個）';
    return;
  }
  if (participants.length === 0) {
    formError.value = '請至少輸入一位人員（一行一位）';
    return;
  }
  if (new Set(participants).size !== participants.length) {
    formError.value = '人員名單中有重複的名稱，請確認每位人員名稱不重複';
    return;
  }
  if (options.length < participants.length) {
    formError.value = `選項數量（${options.length}）不可少於人員數量（${participants.length}）`;
    return;
  }

  if (!window.confirm('是否確定送出並建立抽籤？')) {
    return;
  }

  isSubmitting.value = true;
  try {
    const key = await createLotteryDraw({ title, options, participants });
    const url = new URL(window.location.href);
    url.searchParams.set('draw', key);
    url.hash = '#/lottery';

    createdResult.value = {
      key,
      title,
      url: url.toString(),
      optionsCount: options.length,
      participantsCount: participants.length
    };
    copiedShareMessage.value = false;
    showCreatedModal.value = true;
  } catch (err) {
    formError.value = err instanceof Error ? err.message : '送出失敗，請稍後再試';
  } finally {
    isSubmitting.value = false;
  }
}

const shareMessageText = computed(() => {
  if (!createdResult.value) return '';
  const r = createdResult.value;
  return [
    `🎲 【${r.title}】抽籤開始囉！`,
    `共有 ${r.optionsCount} 個選項、${r.participantsCount} 位參與者（代碼：${r.key}）。`,
    `請點下方連結進入，在最下方「我是誰」選擇自己的名字就可以抽籤囉 👇`,
    r.url
  ].join('\n');
});

async function copyShareMessage() {
  if (!shareMessageText.value) return;
  try {
    await navigator.clipboard.writeText(shareMessageText.value);
    copiedShareMessage.value = true;
    setTimeout(() => {
      copiedShareMessage.value = false;
    }, 2500);
  } catch {
    window.prompt('請複製以下訊息貼到 LINE：', shareMessageText.value);
  }
}

function goToCreatedUrl() {
  if (!createdResult.value) return;
  window.location.href = createdResult.value.url;
}

async function handleDrawLot() {
  if (!currentDraw.value || !selectedParticipant.value) return;

  isDrawing.value = true;
  try {
    const { option } = await drawLotteryOption(
      currentDraw.value.key,
      selectedParticipant.value
    );
    window.alert(`🎉 「${selectedParticipant.value}」抽到了：\n\n${option}`);

    // 重新導向自己頁面看最新結果
    const url = new URL(window.location.href);
    url.searchParams.set('draw', currentDraw.value.key);
    url.hash = '#/lottery';
    window.location.href = url.toString();
    window.location.reload();
  } catch (err) {
    window.alert(err instanceof Error ? err.message : '抽籤失敗，請重新整理再試');
    await loadDrawFromQuery();
  } finally {
    isDrawing.value = false;
  }
}

function goToSetupMode() {
  if (typeof window === 'undefined') return;
  const url = new URL(window.location.href);
  url.searchParams.delete('draw');
  url.hash = '#/lottery';
  window.history.replaceState({}, '', url.toString());
  drawKeyFromUrl.value = '';
  currentDraw.value = null;
  loadError.value = '';
  showCreateForm.value = false;
}

async function copyShareLink() {
  if (!shareUrl.value) return;
  try {
    await navigator.clipboard.writeText(shareUrl.value);
    copiedLink.value = true;
    setTimeout(() => {
      copiedLink.value = false;
    }, 2000);
  } catch {
    window.prompt('請複製以下抽籤連結：', shareUrl.value);
  }
}

onMounted(() => {
  loadDrawFromQuery();
});
</script>

<template>
  <main class="lottery-page">
    <!-- 載入中 -->
    <div v-if="isLoading" class="lottery-card center-card">
      <div class="loading-spinner">🎲</div>
      <p>正在讀取抽籤資料...</p>
    </div>

    <!-- URL 有 ?draw= 但解碼/讀取失敗 -->
    <div v-else-if="drawKeyFromUrl && loadError" class="lottery-card center-card">
      <div class="error-icon">⚠️</div>
      <h2>無法載入抽籤</h2>
      <p class="error-msg">{{ loadError }}</p>
      <button type="button" class="btn-primary-lg" @click="goToSetupMode">
        回到設定模式建立新抽籤
      </button>
    </div>

    <!-- === 使用模式 === -->
    <template v-else-if="isUseMode && currentDraw">
      <!-- 1. 設定內容 -->
      <section class="lottery-card">
        <div class="card-header-row">
          <div>
            <span class="mode-tag tag-use">抽籤進行中 ‧ #{{ currentDraw.key }}</span>
            <h2 class="draw-title">{{ currentDraw.title }}</h2>
          </div>
          <div class="header-btns">
            <button type="button" class="btn-copy" @click="copyShareLink">
              <span class="material-symbols-outlined">link</span>
              <span>{{ copiedLink ? '已複製連結！' : '複製抽籤連結' }}</span>
            </button>
            <button type="button" class="btn-outline-sm" @click="goToSetupMode">
              ＋ 新建抽籤
            </button>
          </div>
        </div>

        <div class="setup-summary-grid">
          <div class="summary-box">
            <h3>📋 抽籤選項（共 {{ currentDraw.options.length }} 項）</h3>
            <ul class="chip-list">
              <li
                v-for="opt in currentDraw.options"
                :key="opt"
                class="info-chip"
                :class="{ 'is-used': !remainingOptions.includes(opt) }"
              >
                {{ opt }}
              </li>
            </ul>
          </div>

          <div class="summary-box">
            <h3>👨‍👩‍👧 參與人員（共 {{ currentDraw.participants.length }} 位）</h3>
            <ul class="chip-list">
              <li
                v-for="person in currentDraw.participants"
                :key="person"
                class="info-chip"
                :class="{ 'is-used': !remainingParticipants.includes(person) }"
              >
                {{ person }}
              </li>
            </ul>
          </div>
        </div>
      </section>

      <!-- 2. 已經抽籤的結果 -->
      <section class="lottery-card">
        <h3 class="section-heading">🎉 已抽籤結果</h3>
        <div v-if="currentDraw.results.length === 0" class="empty-results">
          目前還沒有人抽籤，快在下方選擇名字抽籤吧！
        </div>
        <ul v-else class="results-list">
          <li
            v-for="(res, idx) in currentDraw.results"
            :key="`${res.participant}-${res.option}`"
            class="result-row"
          >
            <span class="result-index">{{ idx + 1 }}</span>
            <span class="result-option">{{ res.option }}</span>
            <span class="result-arrow">→</span>
            <span class="result-person">{{ res.participant }}</span>
          </li>
        </ul>
      </section>

      <!-- 3. 最下方：我是誰 & 我要抽籤 -->
      <section class="lottery-card draw-action-card">
        <template v-if="remainingParticipants.length > 0 && remainingOptions.length > 0">
          <h3 class="section-heading">🙋 我是誰</h3>
          <div class="draw-controls">
            <select
              v-model="selectedParticipant"
              class="who-select"
              aria-label="選擇我是誰"
              :disabled="isDrawing"
            >
              <option value="" disabled>請選擇尚未抽籤的人員</option>
              <option
                v-for="person in remainingParticipants"
                :key="person"
                :value="person"
              >
                {{ person }}
              </option>
            </select>

            <button
              type="button"
              class="btn-draw-now"
              :disabled="!selectedParticipant || isDrawing"
              @click="handleDrawLot"
            >
              <span class="material-symbols-outlined">casino</span>
              <span>{{ isDrawing ? '抽籤中...' : '我要抽籤' }}</span>
            </button>
          </div>
        </template>

        <div v-else class="all-done-box">
          <p class="all-done-text">🎊 所有人都已經抽籤完成了！</p>
          <button type="button" class="btn-outline-sm" @click="goToSetupMode">
            建立下一個抽籤
          </button>
        </div>
      </section>
    </template>

    <!-- === 設定模式 === -->
    <template v-else>
      <section class="lottery-card">
        <div class="setup-hero">
          <div>
            <span class="mode-tag tag-setup">設定模式</span>
            <h2 class="draw-title">🎲 抽籤小幫手</h2>
            <p class="setup-desc">建立抽籤項目與人員名單後，會產生專屬連結讓大家各自點選抽籤！</p>
          </div>

          <button
            v-if="!showCreateForm"
            type="button"
            class="btn-primary-lg"
            @click="showCreateForm = true"
          >
            <span class="material-symbols-outlined">add_circle</span>
            <span>新增</span>
          </button>
        </div>

        <form v-if="showCreateForm" class="create-form" @submit.prevent="handleCreateSubmit">
          <div class="form-field">
            <label for="lottery-title">標題</label>
            <input
              id="lottery-title"
              v-model="formTitle"
              type="text"
              placeholder="例如：週末民宿分房抽籤"
              class="text-input"
              required
            />
          </div>

          <div class="form-field">
            <div class="label-row">
              <label for="lottery-options">選項（一行一個選項）</label>
              <span class="count-pill">已輸入 {{ parsedOptions.length }} 項</span>
            </div>
            <textarea
              id="lottery-options"
              v-model="formOptionsText"
              rows="5"
              class="textarea-input"
              placeholder="A棟雙人房2F&#10;A棟雙人房3F&#10;B棟雙人房2F&#10;B棟雙人房3F"
              required
            ></textarea>
          </div>

          <div class="form-field">
            <div class="label-row">
              <label for="lottery-participants">人員（一行一位人員）</label>
              <span class="count-pill">已輸入 {{ parsedParticipants.length }} 位</span>
            </div>
            <textarea
              id="lottery-participants"
              v-model="formParticipantsText"
              rows="5"
              class="textarea-input"
              placeholder="菓菓家&#10;柔君家&#10;沐沐家&#10;古妹家"
              required
            ></textarea>
          </div>

          <p v-if="formError" class="form-error">{{ formError }}</p>

          <div class="form-actions">
            <button
              type="button"
              class="btn-cancel"
              :disabled="isSubmitting"
              @click="showCreateForm = false"
            >
              取消
            </button>
            <button
              type="submit"
              class="btn-primary-lg"
              :disabled="isSubmitting"
            >
              <span class="material-symbols-outlined">send</span>
              <span>{{ isSubmitting ? '儲存中...' : '送出' }}</span>
            </button>
          </div>
        </form>
      </section>
    </template>

    <!-- 設定成功 Modal -->
    <div v-if="showCreatedModal && createdResult" class="created-modal-backdrop" @click.self="showCreatedModal = false">
      <div class="created-modal">
        <div class="created-modal-header">
          <div class="created-badge">🎉 建立成功 ‧ 代碼 #{{ createdResult.key }}</div>
          <button type="button" class="btn-modal-close" @click="showCreatedModal = false" aria-label="關閉">✕</button>
        </div>

        <h3 class="created-modal-title">{{ createdResult.title }}</h3>
        <p class="created-modal-sub">
          複製下方說明與網址貼到 LINE 群組，大家點開連結就能直接選名字抽籤！
        </p>

        <pre class="share-preview-box">{{ shareMessageText }}</pre>

        <div class="created-modal-actions">
          <button
            type="button"
            class="btn-copy-share"
            :class="{ copied: copiedShareMessage }"
            @click="copyShareMessage"
          >
            <span class="material-symbols-outlined">
              {{ copiedShareMessage ? 'check_circle' : 'content_copy' }}
            </span>
            <span>{{ copiedShareMessage ? '已複製說明與網址！' : '複製說明與網址（貼到 LINE）' }}</span>
          </button>

          <button type="button" class="btn-go-draw" @click="goToCreatedUrl">
            <span class="material-symbols-outlined">open_in_new</span>
            <span>前往抽籤頁面</span>
          </button>
        </div>
      </div>
    </div>
  </main>
</template>

<style scoped>
.lottery-page {
  flex: 1;
  width: 100%;
  max-width: 780px;
  margin: 0 auto;
  padding: 1.25rem 1rem 2rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.lottery-card {
  background: rgba(255, 255, 255, 0.96);
  border: 1.5px solid var(--border);
  border-radius: 22px;
  padding: 1.25rem 1.35rem;
  box-shadow: var(--shadow-md);
}

.center-card {
  text-align: center;
  padding: 2.5rem 1.5rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
}

.loading-spinner {
  font-size: 2.5rem;
  animation: spin-bounce 1.2s ease-in-out infinite;
}

@keyframes spin-bounce {
  0%, 100% { transform: translateY(0) rotate(0deg); }
  50% { transform: translateY(-6px) rotate(12deg); }
}

.error-icon {
  font-size: 2.5rem;
}

.error-msg {
  color: var(--danger);
  font-weight: 600;
}

.mode-tag {
  display: inline-block;
  font-size: 0.75rem;
  font-weight: 700;
  padding: 0.2rem 0.65rem;
  border-radius: 999px;
  margin-bottom: 0.4rem;
}

.tag-setup {
  background: var(--primary-light);
  color: var(--primary-hover);
}

.tag-use {
  background: var(--success-light);
  color: #065f46;
}

.draw-title {
  font-size: 1.45rem;
  font-weight: 800;
  color: var(--text-main);
}

.setup-desc {
  margin-top: 0.35rem;
  color: var(--text-muted);
  font-size: 0.92rem;
}

.setup-hero {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 1rem;
}

.btn-primary-lg {
  background: linear-gradient(135deg, #6366f1 0%, #4f46e5 100%);
  color: #ffffff;
  font-size: 1rem;
  font-weight: 700;
  padding: 0.65rem 1.35rem;
  border-radius: 999px;
  box-shadow: 0 4px 14px rgba(99, 102, 241, 0.28);
}

.btn-primary-lg:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.create-form {
  margin-top: 1.25rem;
  padding-top: 1.25rem;
  border-top: 1.5px dashed var(--border);
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.form-field {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.form-field label {
  font-weight: 700;
  font-size: 0.92rem;
  color: var(--text-main);
}

.label-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.count-pill {
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--primary);
  background: var(--primary-light);
  padding: 0.15rem 0.55rem;
  border-radius: 999px;
}

.text-input,
.textarea-input {
  width: 100%;
  font-family: inherit;
  font-size: 0.98rem;
  padding: 0.7rem 0.85rem;
  border: 1.5px solid var(--border);
  border-radius: 12px;
  background: var(--surface-alt);
  color: var(--text-main);
  transition: border-color 0.2s ease, background-color 0.2s ease;
}

.text-input:focus,
.textarea-input:focus {
  outline: none;
  border-color: var(--primary);
  background: #ffffff;
}

.form-error {
  color: var(--danger);
  font-size: 0.9rem;
  font-weight: 700;
  background: var(--danger-light);
  padding: 0.55rem 0.85rem;
  border-radius: 10px;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.65rem;
}

.btn-cancel {
  background: var(--surface-alt);
  color: var(--text-muted);
  border: 1px solid var(--border);
  padding: 0.65rem 1.2rem;
  border-radius: 999px;
  font-weight: 700;
}

/* 使用模式 */
.card-header-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-bottom: 1rem;
}

.header-btns {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.btn-copy {
  background: var(--sky-light);
  color: #0369a1;
  padding: 0.42rem 0.9rem;
  border-radius: 999px;
  font-size: 0.85rem;
  font-weight: 700;
}

.btn-outline-sm {
  background: var(--surface-alt);
  color: var(--text-main);
  border: 1px solid var(--border);
  padding: 0.42rem 0.85rem;
  border-radius: 999px;
  font-size: 0.85rem;
  font-weight: 700;
}

.setup-summary-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.85rem;
}

.summary-box {
  background: var(--surface-alt);
  border: 1px solid var(--border);
  border-radius: 14px;
  padding: 0.85rem;
}

.summary-box h3 {
  font-size: 0.9rem;
  font-weight: 700;
  margin-bottom: 0.55rem;
  color: var(--text-main);
}

.chip-list {
  list-style: none;
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}

.info-chip {
  font-size: 0.84rem;
  font-weight: 600;
  padding: 0.25rem 0.65rem;
  border-radius: 999px;
  background: #ffffff;
  border: 1px solid var(--border);
  color: var(--text-main);
}

.info-chip.is-used {
  opacity: 0.5;
  text-decoration: line-through;
}

.section-heading {
  font-size: 1.05rem;
  font-weight: 800;
  margin-bottom: 0.75rem;
  color: var(--text-main);
}

.empty-results {
  padding: 1rem;
  text-align: center;
  color: var(--text-muted);
  background: var(--surface-alt);
  border-radius: 12px;
  font-weight: 600;
}

.results-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
}

.result-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem;
  padding: 0.65rem 0.9rem;
  border-radius: 12px;
  background: #f0fdf4;
  border: 1px solid #bbf7d0;
  font-weight: 700;
}

.result-index {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: #10b981;
  color: #ffffff;
  font-size: 0.78rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.result-option {
  color: #065f46;
  font-size: 1rem;
}

.result-arrow {
  color: #10b981;
  font-weight: 800;
}

.result-person {
  color: #1e293b;
  background: #ffffff;
  padding: 0.15rem 0.6rem;
  border-radius: 999px;
  border: 1px solid #d1fae5;
}

.draw-action-card {
  border-color: #c7d2fe;
  background: linear-gradient(135deg, #ffffff 0%, #eef2ff 100%);
}

.draw-controls {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.who-select {
  flex: 1;
  min-width: 180px;
  font-family: inherit;
  font-size: 1rem;
  font-weight: 700;
  padding: 0.72rem 0.9rem;
  border-radius: 14px;
  border: 2px solid #c7d2fe;
  background: #ffffff;
  color: var(--text-main);
}

.btn-draw-now {
  background: linear-gradient(135deg, #ec4899 0%, #db2777 100%);
  color: #ffffff;
  font-size: 1.05rem;
  font-weight: 800;
  padding: 0.72rem 1.5rem;
  border-radius: 999px;
  box-shadow: 0 4px 14px rgba(236, 72, 153, 0.32);
}

.btn-draw-now:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.all-done-box {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.all-done-text {
  font-weight: 800;
  color: #059669;
  font-size: 1.05rem;
}

@media (max-width: 640px) {
  .lottery-page {
    padding: 0.75rem 0.65rem 1.5rem;
  }

  .lottery-card {
    padding: 1rem;
    border-radius: 18px;
  }

  .setup-summary-grid {
    grid-template-columns: 1fr;
  }

  .btn-draw-now {
    width: 100%;
  }
}

/* 建立成功 Modal */
.created-modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 2000;
  background: rgba(15, 23, 42, 0.5);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
}

.created-modal {
  width: 100%;
  max-width: 460px;
  background: #ffffff;
  border-radius: 24px;
  padding: 1.4rem 1.35rem;
  box-shadow: 0 24px 48px rgba(0, 0, 0, 0.22);
  border: 2px solid #c7d2fe;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.created-modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.created-badge {
  background: var(--success-light);
  color: #065f46;
  font-size: 0.8rem;
  font-weight: 800;
  padding: 0.25rem 0.7rem;
  border-radius: 999px;
}

.btn-modal-close {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: var(--surface-alt);
  color: var(--text-muted);
  font-weight: 700;
}

.created-modal-title {
  font-size: 1.28rem;
  font-weight: 800;
  color: var(--text-main);
}

.created-modal-sub {
  font-size: 0.88rem;
  color: var(--text-muted);
  line-height: 1.5;
}

.share-preview-box {
  font-family: inherit;
  font-size: 0.85rem;
  line-height: 1.55;
  white-space: pre-wrap;
  word-break: break-all;
  background: var(--surface-alt);
  border: 1.5px dashed #cbd5e1;
  border-radius: 14px;
  padding: 0.85rem;
  color: var(--text-main);
}

.created-modal-actions {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
  margin-top: 0.25rem;
}

.btn-copy-share {
  width: 100%;
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  color: #ffffff;
  font-size: 0.96rem;
  font-weight: 800;
  padding: 0.75rem 1rem;
  border-radius: 999px;
  box-shadow: 0 4px 12px rgba(16, 185, 129, 0.28);
}

.btn-copy-share.copied {
  background: #047857;
}

.btn-go-draw {
  width: 100%;
  background: linear-gradient(135deg, #6366f1 0%, #4f46e5 100%);
  color: #ffffff;
  font-size: 0.96rem;
  font-weight: 800;
  padding: 0.75rem 1rem;
  border-radius: 999px;
  box-shadow: 0 4px 12px rgba(99, 102, 241, 0.28);
}
</style>
