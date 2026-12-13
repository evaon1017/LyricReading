import { initializeApp } from 'firebase/app';
import { getFirestore, doc, setDoc, getDoc, runTransaction } from 'firebase/firestore';
import type { Song } from '../types';

// 使用者提供的 Firebase 設定
const firebaseConfig = {
  apiKey: "AIzaSyDDYmC0PhJB_FYKi6f6eA34yXewCrVA4Js",
  authDomain: "haha-lyric-reading.firebaseapp.com",
  projectId: "haha-lyric-reading",
  storageBucket: "haha-lyric-reading.firebasestorage.app",
  messagingSenderId: "354705462927",
  appId: "1:354705462927:web:dfdec66e25dc4bb78242fa",
  measurementId: "G-HHCZ4HLRB6"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const COLLECTION_NAME = 'shared_songs';

/**
 * 產生 6 碼大寫英數字分享碼 (排除容易混淆的 0, O, 1, I)
 */
export function generateShareCode(): string {
  const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

export interface SharedData {
  format: 'HanaSong' | 'HanaSongs';
  createdAt: number;
  expiresAt: number; // 過期時間戳記
  song?: Song;
  songs?: Song[];
}

/**
 * 清除物件中所有值為 undefined 的欄位 (Firestore setDoc 不支援 undefined)
 */
function cleanForFirestore<T>(data: T): T {
  return JSON.parse(JSON.stringify(data));
}

/**
 * 上傳歌曲至 Firestore 並返回短分享碼
 * @param data 欲分享的單曲或多曲
 * @param expireHours 有效小時數 (預設 24 小時)
 */
export async function uploadSongShare(
  data: { song?: Song; songs?: Song[] },
  expireHours = 24
): Promise<string> {
  const shareCode = generateShareCode();
  const now = Date.now();
  const expiresAt = now + expireHours * 3600 * 1000;

  const payload: SharedData = {
    format: data.songs ? 'HanaSongs' : 'HanaSong',
    createdAt: now,
    expiresAt,
    ...(data.song ? { song: data.song } : {}),
    ...(data.songs ? { songs: data.songs } : {})
  };

  const cleanPayload = cleanForFirestore(payload);
  const docRef = doc(db, COLLECTION_NAME, shareCode);
  await setDoc(docRef, cleanPayload);
  return shareCode;
}

/**
 * 透過短分享碼從 Firestore 獲取歌曲資料
 * @param code 6 碼英數代碼
 */
export async function fetchSongByCode(code: string): Promise<SharedData> {
  const cleanCode = code.trim().toUpperCase();
  if (!cleanCode) {
    throw new Error('請輸入分享代碼');
  }

  const docRef = doc(db, COLLECTION_NAME, cleanCode);
  const snap = await getDoc(docRef);

  if (!snap.exists()) {
    throw new Error(`找不到分享代碼【${cleanCode}】，請確認代碼是否正確。`);
  }

  const data = snap.data() as SharedData;

  // 檢查是否已過期
  if (data.expiresAt && Date.now() > data.expiresAt) {
    throw new Error(`該分享代碼【${cleanCode}】已過期失效（超過24小時）。`);
  }

  return data;
}

// ==========================================
// 抽籤小幫手 Firestore 服務
// ==========================================
const LOTTERY_COLLECTION = 'lottery_draws';

export interface LotteryResultItem {
  option: string;
  participant: string;
  drawnAt: number;
}

export interface LotteryDraw {
  key: string;
  title: string;
  options: string[];
  participants: string[];
  results: LotteryResultItem[];
  createdAt: number;
}

/**
 * 產生 6 位數字亂數 Key (000000 ~ 999999)
 */
export function generateNumericDrawKey(): string {
  return String(Math.floor(Math.random() * 1000000)).padStart(6, '0');
}

/**
 * 建立抽籤並存至 Firestore，回傳 6 位數字 key
 */
export async function createLotteryDraw(input: {
  title: string;
  options: string[];
  participants: string[];
}): Promise<string> {
  const key = generateNumericDrawKey();
  const payload: LotteryDraw = {
    key,
    title: input.title.trim(),
    options: input.options,
    participants: input.participants,
    results: [],
    createdAt: Date.now()
  };

  const docRef = doc(db, LOTTERY_COLLECTION, key);
  await setDoc(docRef, cleanForFirestore(payload));
  return key;
}

/**
 * 依 6 位數字 key 讀取抽籤資料並驗證各欄位格式
 */
export async function fetchLotteryDraw(key: string): Promise<LotteryDraw> {
  const cleanKey = key.trim();
  if (!/^\d{6}$/.test(cleanKey)) {
    throw new Error('抽籤代碼格式不正確（需為 6 位數字）。');
  }

  const docRef = doc(db, LOTTERY_COLLECTION, cleanKey);
  const snap = await runTransaction(db, async (tx) => tx.get(docRef));

  if (!snap.exists()) {
    throw new Error(`找不到代碼【${cleanKey}】的抽籤資料。`);
  }

  const data = snap.data() as Partial<LotteryDraw>;
  if (
    typeof data.title !== 'string' ||
    !data.title.trim() ||
    !Array.isArray(data.options) ||
    data.options.length === 0 ||
    !Array.isArray(data.participants) ||
    data.participants.length === 0 ||
    !Array.isArray(data.results)
  ) {
    throw new Error('抽籤資料格式不完整或已損毀。');
  }

  return data as LotteryDraw;
}

/**
 * 使用 Firestore Transaction 執行抽籤，避免多人同時點擊抽到重複選項
 */
export async function drawLotteryOption(
  key: string,
  participant: string
): Promise<{ option: string; draw: LotteryDraw }> {
  const cleanKey = key.trim();
  const docRef = doc(db, LOTTERY_COLLECTION, cleanKey);

  return runTransaction(db, async (tx) => {
    const snap = await tx.get(docRef);
    if (!snap.exists()) {
      throw new Error(`找不到代碼【${cleanKey}】的抽籤資料。`);
    }

    const draw = snap.data() as LotteryDraw;
    const alreadyDrawn = draw.results.find((r) => r.participant === participant);
    if (alreadyDrawn) {
      throw new Error(`「${participant}」已經抽過籤了（結果：${alreadyDrawn.option}）！`);
    }

    const usedOptions = new Set(draw.results.map((r) => r.option));
    const remainingOptions = draw.options.filter((opt) => !usedOptions.has(opt));

    if (remainingOptions.length === 0) {
      throw new Error('所有選項都已經被抽完了！');
    }

    const pickedOption =
      remainingOptions[Math.floor(Math.random() * remainingOptions.length)];

    const nextResults: LotteryResultItem[] = [
      ...draw.results,
      {
        option: pickedOption,
        participant,
        drawnAt: Date.now()
      }
    ];

    tx.update(docRef, { results: nextResults });

    return {
      option: pickedOption,
      draw: {
        ...draw,
        results: nextResults
      }
    };
  });
}
