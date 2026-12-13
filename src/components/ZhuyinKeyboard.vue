<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue';
import { DAQIAN_KEYBOARD_ROWS, type ZhuyinKeyDef } from '../data/zhuyinQuestions';

const props = withDefaults(
  defineProps<{
    disabled?: boolean;
    wrongKey?: string | null;
    correctKey?: string | null;
  }>(),
  {
    disabled: false,
    wrongKey: null,
    correctKey: null
  }
);

const emit = defineEmits<{
  (e: 'press', symbol: string): void;
}>();

const keyMap = new Map<string, string>();
for (const row of DAQIAN_KEYBOARD_ROWS) {
  for (const item of row) {
    keyMap.set(item.keyCode.toLowerCase(), item.symbol);
  }
}

function handleTap(item: ZhuyinKeyDef) {
  if (props.disabled) return;
  emit('press', item.symbol);
}

function onPhysicalKeyDown(e: KeyboardEvent) {
  if (props.disabled) return;
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const target = e.target as HTMLElement | null;
  if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) {
    return;
  }
  const symbol = keyMap.get(e.key.toLowerCase());
  if (symbol) {
    e.preventDefault();
    emit('press', symbol);
  }
}

onMounted(() => {
  window.addEventListener('keydown', onPhysicalKeyDown);
});

onUnmounted(() => {
  window.removeEventListener('keydown', onPhysicalKeyDown);
});
</script>

<template>
  <div class="zhuyin-keyboard" role="group" aria-label="標準大千式注音鍵盤">
    <!-- 顏色圖例（幫助小朋友快速找鍵） -->
    <div class="kb-legend">
      <span class="legend-chip legend-initial">聲母</span>
      <span class="legend-chip legend-medial">介音 (ㄧㄨㄩ)</span>
      <span class="legend-chip legend-final">韻母</span>
      <span class="legend-chip legend-tone">聲調</span>
    </div>

    <div class="kb-rows">
      <div
        v-for="(row, rowIdx) in DAQIAN_KEYBOARD_ROWS"
        :key="rowIdx"
        class="kb-row"
        :class="`kb-row-${rowIdx}`"
      >
        <button
          v-for="item in row"
          :key="item.symbol"
          type="button"
          class="kb-key"
          :class="[
            `key-${item.type}`,
            {
              'is-wrong': wrongKey === item.symbol,
              'is-correct': correctKey === item.symbol
            }
          ]"
          :disabled="disabled"
          :aria-label="`注音 ${item.symbol}`"
          @click="handleTap(item)"
        >
          <span class="key-symbol">{{ item.symbol }}</span>
          <span class="key-hint">{{ item.keyCode }}</span>
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.zhuyin-keyboard {
  width: 100%;
  background: rgba(255, 255, 255, 0.94);
  backdrop-filter: blur(10px);
  border: 1px solid var(--border);
  border-radius: 20px;
  padding: 0.75rem 0.75rem 0.85rem;
  box-shadow: var(--shadow-md);
  user-select: none;
  touch-action: manipulation;
}

.kb-legend {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 0.45rem;
  margin-bottom: 0.6rem;
}

.legend-chip {
  font-size: 0.75rem;
  font-weight: 700;
  padding: 0.15rem 0.55rem;
  border-radius: 999px;
}

.legend-initial {
  background: #e0e7ff;
  color: #3730a3;
}

.legend-medial {
  background: #fef3c7;
  color: #b45309;
  border: 1px solid #fcd34d;
}

.legend-final {
  background: #d1fae5;
  color: #065f46;
}

.legend-tone {
  background: #fce7f3;
  color: #9d174d;
}

.kb-rows {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.kb-row {
  display: flex;
  justify-content: center;
  gap: 6px;
}

.kb-row-1,
.kb-row-2,
.kb-row-3 {
  padding-inline: 1.5%;
}

.kb-key {
  position: relative;
  flex: 1 1 0;
  min-width: 0;
  max-width: 58px;
  height: 52px;
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 0;
  gap: 0;
  font-weight: 700;
  cursor: pointer;
  touch-action: manipulation;
  transition: transform 0.12s ease, box-shadow 0.12s ease, background-color 0.15s ease;
}

.kb-key:active:not(:disabled) {
  transform: translateY(2px) scale(0.96);
}

.key-symbol {
  font-size: 1.3rem;
  line-height: 1.1;
}

.key-hint {
  position: absolute;
  top: 3px;
  right: 5px;
  font-size: 0.62rem;
  font-weight: 600;
  opacity: 0.45;
  line-height: 1;
}

/* 聲母 */
.key-initial {
  background: #eef2ff;
  color: #312e81;
  border: 1px solid #c7d2fe;
  box-shadow: 0 3px 0 #c7d2fe;
}
.key-initial:hover:not(:disabled) {
  background: #e0e7ff;
}

/* 介音（結合韻核心：ㄧ ㄨ ㄩ） */
.key-medial {
  background: #fef3c7;
  color: #92400e;
  border: 1.5px solid #f59e0b;
  box-shadow: 0 3px 0 #f59e0b;
}
.key-medial:hover:not(:disabled) {
  background: #fde68a;
}

/* 韻母 */
.key-final {
  background: #ecfdf5;
  color: #065f46;
  border: 1px solid #a7f3d0;
  box-shadow: 0 3px 0 #a7f3d0;
}
.key-final:hover:not(:disabled) {
  background: #d1fae5;
}

/* 聲調 */
.key-tone {
  background: #fdf2f8;
  color: #9d174d;
  border: 1px solid #fbcfe8;
  box-shadow: 0 3px 0 #fbcfe8;
}
.key-tone:hover:not(:disabled) {
  background: #fce7f3;
}

/* 答對 / 答錯即時反饋 */
.kb-key.is-correct {
  background: #10b981 !important;
  color: #ffffff !important;
  border-color: #059669 !important;
  box-shadow: 0 3px 0 #047857 !important;
  transform: scale(1.06);
}

.kb-key.is-wrong {
  background: #ef4444 !important;
  color: #ffffff !important;
  border-color: #dc2626 !important;
  box-shadow: 0 3px 0 #b91c1c !important;
}

/* 手機 / 窄螢幕 RWD */
@media (max-width: 640px) {
  .zhuyin-keyboard {
    padding: 0.5rem 0.3rem 0.6rem;
    border-radius: 16px;
  }

  .kb-legend {
    gap: 0.3rem;
    margin-bottom: 0.4rem;
  }

  .legend-chip {
    font-size: 0.68rem;
    padding: 0.1rem 0.42rem;
  }

  .kb-rows {
    gap: 4px;
  }

  .kb-row {
    gap: 3px;
  }

  .kb-row-1,
  .kb-row-2,
  .kb-row-3 {
    padding-inline: 0.8%;
  }

  .kb-key {
    height: 44px;
    border-radius: 8px;
  }

  .key-symbol {
    font-size: 1.1rem;
  }

  .key-hint {
    display: none;
  }
}

@media (max-width: 380px) {
  .kb-key {
    height: 40px;
  }

  .key-symbol {
    font-size: 1rem;
  }
}
</style>
