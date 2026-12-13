export type ZhuyinCategory = 'ㄧ 結合韻' | 'ㄨ 結合韻' | 'ㄩ 結合韻';

export interface ZhuyinQuestion {
  id: string;
  /** 朗讀給小朋友聽的詞彙提示，例如「大黃狗的黃」 */
  phrase: string;
  /** 目標字，例如「黃」 */
  targetChar: string;
  /** 聲母（若為零聲母如「汪」則為空字串） */
  initial: string;
  /** 結合韻的順序（介音 + 韻母），例如 ['ㄨ', 'ㄤ'] */
  combined: [string, string];
  /** 聲調符號（一聲為空字串） */
  tone: '' | 'ˊ' | 'ˇ' | 'ˋ' | '˙';
  /** Twemoji 免費開源圖示代碼 */
  twemojiCode: string;
  /** 離線或圖片載入失敗時的備用 Emoji */
  emoji: string;
  /** 結合韻分類 */
  category: ZhuyinCategory;
}

export const ZHUYIN_QUESTIONS: ZhuyinQuestion[] = [
  // === ㄨ 結合韻 ===
  {
    id: 'wang-dog',
    phrase: '汪汪叫的汪',
    targetChar: '汪',
    initial: '',
    combined: ['ㄨ', 'ㄤ'],
    tone: '',
    twemojiCode: '1f436',
    emoji: '🐶',
    category: 'ㄨ 結合韻'
  },
  {
    id: 'huang-dog',
    phrase: '大黃狗的黃',
    targetChar: '黃',
    initial: 'ㄏ',
    combined: ['ㄨ', 'ㄤ'],
    tone: 'ˊ',
    twemojiCode: '1f415',
    emoji: '🐕',
    category: 'ㄨ 結合韻'
  },
  {
    id: 'wa-frog',
    phrase: '小青蛙的蛙',
    targetChar: '蛙',
    initial: '',
    combined: ['ㄨ', 'ㄚ'],
    tone: '',
    twemojiCode: '1f438',
    emoji: '🐸',
    category: 'ㄨ 結合韻'
  },
  {
    id: 'gua-watermelon',
    phrase: '大西瓜的瓜',
    targetChar: '瓜',
    initial: 'ㄍ',
    combined: ['ㄨ', 'ㄚ'],
    tone: '',
    twemojiCode: '1f349',
    emoji: '🍉',
    category: 'ㄨ 結合韻'
  },
  {
    id: 'wo-snail',
    phrase: '小蝸牛的蝸',
    targetChar: '蝸',
    initial: '',
    combined: ['ㄨ', 'ㄛ'],
    tone: '',
    twemojiCode: '1f40c',
    emoji: '🐌',
    category: 'ㄨ 結合韻'
  },
  {
    id: 'guo-apple',
    phrase: '紅蘋果的果',
    targetChar: '果',
    initial: 'ㄍ',
    combined: ['ㄨ', 'ㄛ'],
    tone: 'ˇ',
    twemojiCode: '1f34e',
    emoji: '🍎',
    category: 'ㄨ 結合韻'
  },
  {
    id: 'duo-flower',
    phrase: '一朵花的朵',
    targetChar: '朵',
    initial: 'ㄉ',
    combined: ['ㄨ', 'ㄛ'],
    tone: 'ˇ',
    twemojiCode: '1f338',
    emoji: '🌸',
    category: 'ㄨ 結合韻'
  },
  {
    id: 'guai-baby',
    phrase: '乖寶寶的乖',
    targetChar: '乖',
    initial: 'ㄍ',
    combined: ['ㄨ', 'ㄞ'],
    tone: '',
    twemojiCode: '1f476',
    emoji: '👶',
    category: 'ㄨ 結合韻'
  },
  {
    id: 'gui-turtle',
    phrase: '小烏龜的龜',
    targetChar: '龜',
    initial: 'ㄍ',
    combined: ['ㄨ', 'ㄟ'],
    tone: '',
    twemojiCode: '1f422',
    emoji: '🐢',
    category: 'ㄨ 結合韻'
  },
  {
    id: 'wei-tail',
    phrase: '搖尾巴的尾',
    targetChar: '尾',
    initial: '',
    combined: ['ㄨ', 'ㄟ'],
    tone: 'ˇ',
    twemojiCode: '1f98a',
    emoji: '🦊',
    category: 'ㄨ 結合韻'
  },
  {
    id: 'wan-bowl',
    phrase: '小碗公的碗',
    targetChar: '碗',
    initial: '',
    combined: ['ㄨ', 'ㄢ'],
    tone: 'ˇ',
    twemojiCode: '1f963',
    emoji: '🥣',
    category: 'ㄨ 結合韻'
  },
  {
    id: 'wen-mosquito',
    phrase: '小蚊子的蚊',
    targetChar: '蚊',
    initial: '',
    combined: ['ㄨ', 'ㄣ'],
    tone: 'ˊ',
    twemojiCode: '1f99f',
    emoji: '🦟',
    category: 'ㄨ 結合韻'
  },
  {
    id: 'long-dino',
    phrase: '大恐龍的龍',
    targetChar: '龍',
    initial: 'ㄌ',
    combined: ['ㄨ', 'ㄥ'],
    tone: 'ˊ',
    twemojiCode: '1f995',
    emoji: '🦕',
    category: 'ㄨ 結合韻'
  },
  {
    id: 'hong-rainbow',
    phrase: '大彩虹的虹',
    targetChar: '虹',
    initial: 'ㄏ',
    combined: ['ㄨ', 'ㄥ'],
    tone: 'ˊ',
    twemojiCode: '1f308',
    emoji: '🌈',
    category: 'ㄨ 結合韻'
  },

  // === ㄧ 結合韻 ===
  {
    id: 'ya-duck',
    phrase: '小鴨子的鴨',
    targetChar: '鴨',
    initial: '',
    combined: ['ㄧ', 'ㄚ'],
    tone: '',
    twemojiCode: '1f986',
    emoji: '🦆',
    category: 'ㄧ 結合韻'
  },
  {
    id: 'ye-leaf',
    phrase: '綠樹葉的葉',
    targetChar: '葉',
    initial: '',
    combined: ['ㄧ', 'ㄝ'],
    tone: 'ˋ',
    twemojiCode: '1f343',
    emoji: '🍃',
    category: 'ㄧ 結合韻'
  },
  {
    id: 'die-butterfly',
    phrase: '花蝴蝶的蝶',
    targetChar: '蝶',
    initial: 'ㄉ',
    combined: ['ㄧ', 'ㄝ'],
    tone: 'ˊ',
    twemojiCode: '1f98b',
    emoji: '🦋',
    category: 'ㄧ 結合韻'
  },
  {
    id: 'niao-bird',
    phrase: '小麻雀的鳥',
    targetChar: '鳥',
    initial: 'ㄋ',
    combined: ['ㄧ', 'ㄠ'],
    tone: 'ˇ',
    twemojiCode: '1f426',
    emoji: '🐦',
    category: 'ㄧ 結合韻'
  },
  {
    id: 'niu-cow',
    phrase: '大乳牛的牛',
    targetChar: '牛',
    initial: 'ㄋ',
    combined: ['ㄧ', 'ㄡ'],
    tone: 'ˊ',
    twemojiCode: '1f404',
    emoji: '🐄',
    category: 'ㄧ 結合韻'
  },
  {
    id: 'yan-firework',
    phrase: '放煙火的煙',
    targetChar: '煙',
    initial: '',
    combined: ['ㄧ', 'ㄢ'],
    tone: '',
    twemojiCode: '1f386',
    emoji: '🎆',
    category: 'ㄧ 結合韻'
  },
  {
    id: 'tian-sky',
    phrase: '藍藍天的天',
    targetChar: '天',
    initial: 'ㄊ',
    combined: ['ㄧ', 'ㄢ'],
    tone: '',
    twemojiCode: '2601',
    emoji: '☁️',
    category: 'ㄧ 結合韻'
  },
  {
    id: 'yin-music',
    phrase: '聽音樂的音',
    targetChar: '音',
    initial: '',
    combined: ['ㄧ', 'ㄣ'],
    tone: '',
    twemojiCode: '1f3b5',
    emoji: '🎵',
    category: 'ㄧ 結合韻'
  },
  {
    id: 'yang-sheep',
    phrase: '小綿羊的羊',
    targetChar: '羊',
    initial: '',
    combined: ['ㄧ', 'ㄤ'],
    tone: 'ˊ',
    twemojiCode: '1f411',
    emoji: '🐑',
    category: 'ㄧ 結合韻'
  },
  {
    id: 'xiang-elephant',
    phrase: '大象鼻子的象',
    targetChar: '象',
    initial: 'ㄒ',
    combined: ['ㄧ', 'ㄤ'],
    tone: 'ˋ',
    twemojiCode: '1f418',
    emoji: '🐘',
    category: 'ㄧ 結合韻'
  },
  {
    id: 'xing-star',
    phrase: '小星星的星',
    targetChar: '星',
    initial: 'ㄒ',
    combined: ['ㄧ', 'ㄥ'],
    tone: '',
    twemojiCode: '2b50',
    emoji: '⭐',
    category: 'ㄧ 結合韻'
  },

  // === ㄩ 結合韻 ===
  {
    id: 'yue-moon',
    phrase: '彎月亮的月',
    targetChar: '月',
    initial: '',
    combined: ['ㄩ', 'ㄝ'],
    tone: 'ˋ',
    twemojiCode: '1f319',
    emoji: '🌙',
    category: 'ㄩ 結合韻'
  },
  {
    id: 'xue-snow',
    phrase: '堆雪人的雪',
    targetChar: '雪',
    initial: 'ㄒ',
    combined: ['ㄩ', 'ㄝ'],
    tone: 'ˇ',
    twemojiCode: '26c4',
    emoji: '⛄',
    category: 'ㄩ 結合韻'
  },
  {
    id: 'yuan-circle',
    phrase: '圓圓球球的圓',
    targetChar: '圓',
    initial: '',
    combined: ['ㄩ', 'ㄢ'],
    tone: 'ˊ',
    twemojiCode: '26bd',
    emoji: '⚽',
    category: 'ㄩ 結合韻'
  },
  {
    id: 'yun-cloud',
    phrase: '小白雲的雲',
    targetChar: '雲',
    initial: '',
    combined: ['ㄩ', 'ㄣ'],
    tone: 'ˊ',
    twemojiCode: '1f325',
    emoji: '⛅',
    category: 'ㄩ 結合韻'
  },
  {
    id: 'xiong-panda',
    phrase: '大熊貓的熊',
    targetChar: '熊',
    initial: 'ㄒ',
    combined: ['ㄩ', 'ㄥ'],
    tone: 'ˊ',
    twemojiCode: '1f43c',
    emoji: '🐼',
    category: 'ㄩ 結合韻'
  }
];

export type ZhuyinKeyType = 'initial' | 'medial' | 'final' | 'tone';

export interface ZhuyinKeyDef {
  symbol: string;
  keyCode: string; // 對應實體鍵盤的按鍵提示（大千式）
  type: ZhuyinKeyType;
}

/**
 * 台灣最通用的「大千式注音鍵盤」標準 4 排排版（共 41 鍵：21 聲母 + 3 介音 + 13 韻母 + 4 聲調）
 */
export const DAQIAN_KEYBOARD_ROWS: ZhuyinKeyDef[][] = [
  [
    { symbol: 'ㄅ', keyCode: '1', type: 'initial' },
    { symbol: 'ㄉ', keyCode: '2', type: 'initial' },
    { symbol: 'ˇ', keyCode: '3', type: 'tone' },
    { symbol: 'ˋ', keyCode: '4', type: 'tone' },
    { symbol: 'ㄓ', keyCode: '5', type: 'initial' },
    { symbol: 'ˊ', keyCode: '6', type: 'tone' },
    { symbol: '˙', keyCode: '7', type: 'tone' },
    { symbol: 'ㄚ', keyCode: '8', type: 'final' },
    { symbol: 'ㄞ', keyCode: '9', type: 'final' },
    { symbol: 'ㄢ', keyCode: '0', type: 'final' },
    { symbol: 'ㄦ', keyCode: '-', type: 'final' }
  ],
  [
    { symbol: 'ㄆ', keyCode: 'Q', type: 'initial' },
    { symbol: 'ㄊ', keyCode: 'W', type: 'initial' },
    { symbol: 'ㄍ', keyCode: 'E', type: 'initial' },
    { symbol: 'ㄐ', keyCode: 'R', type: 'initial' },
    { symbol: 'ㄔ', keyCode: 'T', type: 'initial' },
    { symbol: 'ㄗ', keyCode: 'Y', type: 'initial' },
    { symbol: 'ㄧ', keyCode: 'U', type: 'medial' },
    { symbol: 'ㄛ', keyCode: 'I', type: 'final' },
    { symbol: 'ㄟ', keyCode: 'O', type: 'final' },
    { symbol: 'ㄣ', keyCode: 'P', type: 'final' }
  ],
  [
    { symbol: 'ㄇ', keyCode: 'A', type: 'initial' },
    { symbol: 'ㄋ', keyCode: 'S', type: 'initial' },
    { symbol: 'ㄎ', keyCode: 'D', type: 'initial' },
    { symbol: 'ㄑ', keyCode: 'F', type: 'initial' },
    { symbol: 'ㄕ', keyCode: 'G', type: 'initial' },
    { symbol: 'ㄘ', keyCode: 'H', type: 'initial' },
    { symbol: 'ㄨ', keyCode: 'J', type: 'medial' },
    { symbol: 'ㄜ', keyCode: 'K', type: 'final' },
    { symbol: 'ㄠ', keyCode: 'L', type: 'final' },
    { symbol: 'ㄤ', keyCode: ';', type: 'final' }
  ],
  [
    { symbol: 'ㄈ', keyCode: 'Z', type: 'initial' },
    { symbol: 'ㄌ', keyCode: 'X', type: 'initial' },
    { symbol: 'ㄏ', keyCode: 'C', type: 'initial' },
    { symbol: 'ㄒ', keyCode: 'V', type: 'initial' },
    { symbol: 'ㄖ', keyCode: 'B', type: 'initial' },
    { symbol: 'ㄙ', keyCode: 'N', type: 'initial' },
    { symbol: 'ㄩ', keyCode: 'M', type: 'medial' },
    { symbol: 'ㄝ', keyCode: ',', type: 'final' },
    { symbol: 'ㄡ', keyCode: '.', type: 'final' },
    { symbol: 'ㄥ', keyCode: '/', type: 'final' }
  ]
];

export function getTwemojiUrl(code: string): string {
  return `https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/${code}.svg`;
}
