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
  // ==========================================
  // 一、ㄨ 結合韻 (75 題)
  // ==========================================
  // ㄨㄚ
  { id: 'w-wa-1', phrase: '小青蛙的蛙', targetChar: '蛙', initial: '', combined: ['ㄨ', 'ㄚ'], tone: '', twemojiCode: '1f438', emoji: '🐸', category: 'ㄨ 結合韻' },
  { id: 'w-wa-2', phrase: '洋娃娃的娃', targetChar: '娃', initial: '', combined: ['ㄨ', 'ㄚ'], tone: 'ˊ', twemojiCode: '1fa86', emoji: '🪆', category: 'ㄨ 結合韻' },
  { id: 'w-wa-3', phrase: '穿襪子的襪', targetChar: '襪', initial: '', combined: ['ㄨ', 'ㄚ'], tone: 'ˋ', twemojiCode: '1f9e6', emoji: '🧦', category: 'ㄨ 結合韻' },
  { id: 'w-wa-4', phrase: '挖土機的挖', targetChar: '挖', initial: '', combined: ['ㄨ', 'ㄚ'], tone: '', twemojiCode: '1f69c', emoji: '🚜', category: 'ㄨ 結合韻' },
  { id: 'w-gua-1', phrase: '大西瓜的瓜', targetChar: '瓜', initial: 'ㄍ', combined: ['ㄨ', 'ㄚ'], tone: '', twemojiCode: '1f349', emoji: '🍉', category: 'ㄨ 結合韻' },
  { id: 'w-gua-2', phrase: '吹風刮的刮', targetChar: '刮', initial: 'ㄍ', combined: ['ㄨ', 'ㄚ'], tone: '', twemojiCode: '1f32c', emoji: '🌬️', category: 'ㄨ 結合韻' },
  { id: 'w-gua-3', phrase: '掛衣服的掛', targetChar: '掛', initial: 'ㄍ', combined: ['ㄨ', 'ㄚ'], tone: 'ˋ', twemojiCode: '1f455', emoji: '👕', category: 'ㄨ 結合韻' },
  { id: 'w-hua-1', phrase: '太陽花的花', targetChar: '花', initial: 'ㄏ', combined: ['ㄨ', 'ㄚ'], tone: '', twemojiCode: '1f33b', emoji: '🌻', category: 'ㄨ 結合韻' },
  { id: 'w-hua-2', phrase: '畫畫圖的畫', targetChar: '畫', initial: 'ㄏ', combined: ['ㄨ', 'ㄚ'], tone: 'ˋ', twemojiCode: '1f3a8', emoji: '🎨', category: 'ㄨ 結合韻' },
  { id: 'w-hua-3', phrase: '溜滑梯的滑', targetChar: '滑', initial: 'ㄏ', combined: ['ㄨ', 'ㄚ'], tone: 'ˊ', twemojiCode: '1f6dd', emoji: '🛝', category: 'ㄨ 結合韻' },
  { id: 'w-shua-1', phrase: '刷牙齒的刷', targetChar: '刷', initial: 'ㄕ', combined: ['ㄨ', 'ㄚ'], tone: '', twemojiCode: '1faa5', emoji: '🪥', category: 'ㄨ 結合韻' },
  { id: 'w-zhua-1', phrase: '抓癢癢的抓', targetChar: '抓', initial: 'ㄓ', combined: ['ㄨ', 'ㄚ'], tone: '', twemojiCode: '1f91a', emoji: '🤚', category: 'ㄨ 結合韻' },

  // ㄨㄛ
  { id: 'w-wo-1', phrase: '小蝸牛的蝸', targetChar: '蝸', initial: '', combined: ['ㄨ', 'ㄛ'], tone: '', twemojiCode: '1f40c', emoji: '🐌', category: 'ㄨ 結合韻' },
  { id: 'w-wo-2', phrase: '鳥窩窩的窩', targetChar: '窩', initial: '', combined: ['ㄨ', 'ㄛ'], tone: '', twemojiCode: '1fab9', emoji: '🪹', category: 'ㄨ 結合韻' },
  { id: 'w-wo-3', phrase: '握握手的握', targetChar: '握', initial: '', combined: ['ㄨ', 'ㄛ'], tone: 'ˋ', twemojiCode: '1f91d', emoji: '🤝', category: 'ㄨ 結合韻' },
  { id: 'w-guo-1', phrase: '紅蘋果的果', targetChar: '果', initial: 'ㄍ', combined: ['ㄨ', 'ㄛ'], tone: 'ˇ', twemojiCode: '1f34e', emoji: '🍎', category: 'ㄨ 結合韻' },
  { id: 'w-guo-2', phrase: '煮火鍋的鍋', targetChar: '鍋', initial: 'ㄍ', combined: ['ㄨ', 'ㄛ'], tone: '', twemojiCode: '1f372', emoji: '🍲', category: 'ㄨ 結合韻' },
  { id: 'w-guo-3', phrase: '過馬路的過', targetChar: '過', initial: 'ㄍ', combined: ['ㄨ', 'ㄛ'], tone: 'ˋ', twemojiCode: '1f6b6', emoji: '🚶', category: 'ㄨ 結合韻' },
  { id: 'w-huo-1', phrase: '小火車的火', targetChar: '火', initial: 'ㄏ', combined: ['ㄨ', 'ㄛ'], tone: 'ˇ', twemojiCode: '1f682', emoji: '🚂', category: 'ㄨ 結合韻' },
  { id: 'w-huo-2', phrase: '大貨車的貨', targetChar: '貨', initial: 'ㄏ', combined: ['ㄨ', 'ㄛ'], tone: 'ˋ', twemojiCode: '1f69a', emoji: '🚚', category: 'ㄨ 結合韻' },
  { id: 'w-duo-1', phrase: '一朵花的朵', targetChar: '朵', initial: 'ㄉ', combined: ['ㄨ', 'ㄛ'], tone: 'ˇ', twemojiCode: '1f338', emoji: '🌸', category: 'ㄨ 結合韻' },
  { id: 'w-duo-2', phrase: '躲貓貓的躲', targetChar: '躲', initial: 'ㄉ', combined: ['ㄨ', 'ㄛ'], tone: 'ˇ', twemojiCode: '1f648', emoji: '🙈', category: 'ㄨ 結合韻' },
  { id: 'w-tuo-1', phrase: '小駱駝的駝', targetChar: '駝', initial: 'ㄊ', combined: ['ㄨ', 'ㄛ'], tone: 'ˊ', twemojiCode: '1f42b', emoji: '🐫', category: 'ㄨ 結合韻' },
  { id: 'w-luo-1', phrase: '紅蘿蔔的蘿', targetChar: '蘿', initial: 'ㄌ', combined: ['ㄨ', 'ㄛ'], tone: 'ˊ', twemojiCode: '1f955', emoji: '🥕', category: 'ㄨ 結合韻' },
  { id: 'w-luo-2', phrase: '落葉飄的落', targetChar: '落', initial: 'ㄌ', combined: ['ㄨ', 'ㄛ'], tone: 'ˋ', twemojiCode: '1f342', emoji: '🍂', category: 'ㄨ 結合韻' },
  { id: 'w-zhuo-1', phrase: '小桌子的桌', targetChar: '桌', initial: 'ㄓ', combined: ['ㄨ', 'ㄛ'], tone: '', twemojiCode: '1fa91', emoji: '🪑', category: 'ㄨ 結合韻' },
  { id: 'w-shuo-1', phrase: '說話兒的說', targetChar: '說', initial: 'ㄕ', combined: ['ㄨ', 'ㄛ'], tone: '', twemojiCode: '1f5e3', emoji: '🗣️', category: 'ㄨ 結合韻' },
  { id: 'w-zuo-1', phrase: '坐公車的坐', targetChar: '坐', initial: 'ㄗ', combined: ['ㄨ', 'ㄛ'], tone: 'ˋ', twemojiCode: '1f68c', emoji: '🚌', category: 'ㄨ 結合韻' },
  { id: 'w-zuo-2', phrase: '左手邊的左', targetChar: '左', initial: 'ㄗ', combined: ['ㄨ', 'ㄛ'], tone: 'ˇ', twemojiCode: '2b05', emoji: '⬅️', category: 'ㄨ 結合韻' },
  { id: 'w-suo-1', phrase: '鑰匙鎖的鎖', targetChar: '鎖', initial: 'ㄙ', combined: ['ㄨ', 'ㄛ'], tone: 'ˇ', twemojiCode: '1f512', emoji: '🔒', category: 'ㄨ 結合韻' },

  // ㄨㄞ
  { id: 'w-wai-1', phrase: '歪歪斜的歪', targetChar: '歪', initial: '', combined: ['ㄨ', 'ㄞ'], tone: '', twemojiCode: '1f615', emoji: '😕', category: 'ㄨ 結合韻' },
  { id: 'w-guai-1', phrase: '乖寶寶的乖', targetChar: '乖', initial: 'ㄍ', combined: ['ㄨ', 'ㄞ'], tone: '', twemojiCode: '1f476', emoji: '👶', category: 'ㄨ 結合韻' },
  { id: 'w-guai-2', phrase: '小妖怪的怪', targetChar: '怪', initial: 'ㄍ', combined: ['ㄨ', 'ㄞ'], tone: 'ˋ', twemojiCode: '1f47e', emoji: '👾', category: 'ㄨ 結合韻' },
  { id: 'w-kuai-1', phrase: '跑很快的快', targetChar: '快', initial: 'ㄎ', combined: ['ㄨ', 'ㄞ'], tone: 'ˋ', twemojiCode: '1f3c3', emoji: '🏃', category: 'ㄨ 結合韻' },
  { id: 'w-kuai-2', phrase: '積木塊的塊', targetChar: '塊', initial: 'ㄎ', combined: ['ㄨ', 'ㄞ'], tone: 'ˋ', twemojiCode: '1f9f1', emoji: '🧱', category: 'ㄨ 結合韻' },
  { id: 'w-huai-1', phrase: '壞掉囉的壞', targetChar: '壞', initial: 'ㄏ', combined: ['ㄨ', 'ㄞ'], tone: 'ˋ', twemojiCode: '1f623', emoji: '😣', category: 'ㄨ 結合韻' },

  // ㄨㄟ
  { id: 'w-wei-1', phrase: '搖尾巴的尾', targetChar: '尾', initial: '', combined: ['ㄨ', 'ㄟ'], tone: 'ˇ', twemojiCode: '1f98a', emoji: '🦊', category: 'ㄨ 結合韻' },
  { id: 'w-wei-2', phrase: '小刺蝟的蝟', targetChar: '蝟', initial: '', combined: ['ㄨ', 'ㄟ'], tone: 'ˋ', twemojiCode: '1f994', emoji: '🦔', category: 'ㄨ 結合韻' },
  { id: 'w-wei-3', phrase: '圍巾暖的圍', targetChar: '圍', initial: '', combined: ['ㄨ', 'ㄟ'], tone: 'ˊ', twemojiCode: '1f9e3', emoji: '🧣', category: 'ㄨ 結合韻' },
  { id: 'w-gui-1', phrase: '小烏龜的龜', targetChar: '龜', initial: 'ㄍ', combined: ['ㄨ', 'ㄟ'], tone: '', twemojiCode: '1f422', emoji: '🐢', category: 'ㄨ 結合韻' },
  { id: 'w-gui-2', phrase: '小衣櫃的櫃', targetChar: '櫃', initial: 'ㄍ', combined: ['ㄨ', 'ㄟ'], tone: 'ˋ', twemojiCode: '1f6aa', emoji: '🚪', category: 'ㄨ 結合韻' },
  { id: 'w-hui-1', phrase: '大灰狼的灰', targetChar: '灰', initial: 'ㄏ', combined: ['ㄨ', 'ㄟ'], tone: '', twemojiCode: '1f43a', emoji: '🐺', category: 'ㄨ 結合韻' },
  { id: 'w-hui-2', phrase: '回家去的回', targetChar: '回', initial: 'ㄏ', combined: ['ㄨ', 'ㄟ'], tone: 'ˊ', twemojiCode: '1f3e0', emoji: '🏠', category: 'ㄨ 結合韻' },
  { id: 'w-tui-1', phrase: '長腿鹿的腿', targetChar: '腿', initial: 'ㄊ', combined: ['ㄨ', 'ㄟ'], tone: 'ˇ', twemojiCode: '1f9b5', emoji: '🦵', category: 'ㄨ 結合韻' },
  { id: 'w-tui-2', phrase: '推車子的推', targetChar: '推', initial: 'ㄊ', combined: ['ㄨ', 'ㄟ'], tone: '', twemojiCode: '1f6d2', emoji: '🛒', category: 'ㄨ 結合韻' },
  { id: 'w-dui-1', phrase: '答對了的對', targetChar: '對', initial: 'ㄉ', combined: ['ㄨ', 'ㄟ'], tone: 'ˋ', twemojiCode: '2705', emoji: '✅', category: 'ㄨ 結合韻' },
  { id: 'w-shui-1', phrase: '喝開水的水', targetChar: '水', initial: 'ㄕ', combined: ['ㄨ', 'ㄟ'], tone: 'ˇ', twemojiCode: '1f4a7', emoji: '💧', category: 'ㄨ 結合韻' },
  { id: 'w-shui-2', phrase: '睡覺覺的睡', targetChar: '睡', initial: 'ㄕ', combined: ['ㄨ', 'ㄟ'], tone: 'ˋ', twemojiCode: '1f634', emoji: '😴', category: 'ㄨ 結合韻' },
  { id: 'w-chui-1', phrase: '吹泡泡的吹', targetChar: '吹', initial: 'ㄔ', combined: ['ㄨ', 'ㄟ'], tone: '', twemojiCode: '1fae7', emoji: '🫧', category: 'ㄨ 結合韻' },
  { id: 'w-zui-1', phrase: '張嘴巴的嘴', targetChar: '嘴', initial: 'ㄗ', combined: ['ㄨ', 'ㄟ'], tone: 'ˇ', twemojiCode: '1f444', emoji: '👄', category: 'ㄨ 結合韻' },

  // ㄨㄢ
  { id: 'w-wan-1', phrase: '小碗公的碗', targetChar: '碗', initial: '', combined: ['ㄨ', 'ㄢ'], tone: 'ˇ', twemojiCode: '1f963', emoji: '🥣', category: 'ㄨ 結合韻' },
  { id: 'w-wan-2', phrase: '彎彎路的彎', targetChar: '彎', initial: '', combined: ['ㄨ', 'ㄢ'], tone: '', twemojiCode: '21a9', emoji: '↩️', category: 'ㄨ 結合韻' },
  { id: 'w-wan-3', phrase: '玩玩具的玩', targetChar: '玩', initial: '', combined: ['ㄨ', 'ㄢ'], tone: 'ˊ', twemojiCode: '1f9f8', emoji: '🧸', category: 'ㄨ 結合韻' },
  { id: 'w-wan-4', phrase: '說晚安的晚', targetChar: '晚', initial: '', combined: ['ㄨ', 'ㄢ'], tone: 'ˇ', twemojiCode: '1f303', emoji: '🌃', category: 'ㄨ 結合韻' },
  { id: 'w-guan-1', phrase: '關起門的關', targetChar: '關', initial: 'ㄍ', combined: ['ㄨ', 'ㄢ'], tone: '', twemojiCode: '1f6aa', emoji: '🚪', category: 'ㄨ 結合韻' },
  { id: 'w-guan-2', phrase: '果醬罐的罐', targetChar: '罐', initial: 'ㄍ', combined: ['ㄨ', 'ㄢ'], tone: 'ˋ', twemojiCode: '1fad9', emoji: '🫙', category: 'ㄨ 結合韻' },
  { id: 'w-huan-1', phrase: '好喜歡的歡', targetChar: '歡', initial: 'ㄏ', combined: ['ㄨ', 'ㄢ'], tone: '', twemojiCode: '1f604', emoji: '😄', category: 'ㄨ 結合韻' },
  { id: 'w-duan-1', phrase: '短尾巴的短', targetChar: '短', initial: 'ㄉ', combined: ['ㄨ', 'ㄢ'], tone: 'ˇ', twemojiCode: '1f407', emoji: '🐇', category: 'ㄨ 結合韻' },
  { id: 'w-nuan-1', phrase: '暖呼呼的暖', targetChar: '暖', initial: 'ㄋ', combined: ['ㄨ', 'ㄢ'], tone: 'ˇ', twemojiCode: '2600', emoji: '☀️', category: 'ㄨ 結合韻' },
  { id: 'w-chuan-1', phrase: '大輪船的船', targetChar: '船', initial: 'ㄔ', combined: ['ㄨ', 'ㄢ'], tone: 'ˊ', twemojiCode: '1f6a2', emoji: '🚢', category: 'ㄨ 結合韻' },
  { id: 'w-chuan-2', phrase: '穿衣服的穿', targetChar: '穿', initial: 'ㄔ', combined: ['ㄨ', 'ㄢ'], tone: '', twemojiCode: '1f457', emoji: '👗', category: 'ㄨ 結合韻' },
  { id: 'w-suan-1', phrase: '酸溜溜的酸', targetChar: '酸', initial: 'ㄙ', combined: ['ㄨ', 'ㄢ'], tone: '', twemojiCode: '1f34b', emoji: '🍋', category: 'ㄨ 結合韻' },

  // ㄨㄣ
  { id: 'w-wen-1', phrase: '小蚊子的蚊', targetChar: '蚊', initial: '', combined: ['ㄨ', 'ㄣ'], tone: 'ˊ', twemojiCode: '1f99f', emoji: '🦟', category: 'ㄨ 結合韻' },
  { id: 'w-wen-2', phrase: '溫暖的溫', targetChar: '溫', initial: '', combined: ['ㄨ', 'ㄣ'], tone: '', twemojiCode: '1f321', emoji: '🌡️', category: 'ㄨ 結合韻' },
  { id: 'w-wen-3', phrase: '問問題的問', targetChar: '問', initial: '', combined: ['ㄨ', 'ㄣ'], tone: 'ˋ', twemojiCode: '2753', emoji: '❓', category: 'ㄨ 結合韻' },
  { id: 'w-gun-1', phrase: '滾球球的滾', targetChar: '滾', initial: 'ㄍ', combined: ['ㄨ', 'ㄣ'], tone: 'ˇ', twemojiCode: '26bd', emoji: '⚽', category: 'ㄨ 結合韻' },
  { id: 'w-chun-1', phrase: '春天的春', targetChar: '春', initial: 'ㄔ', combined: ['ㄨ', 'ㄣ'], tone: '', twemojiCode: '1f337', emoji: '🌷', category: 'ㄨ 結合韻' },
  { id: 'w-lun-1', phrase: '大車輪的輪', targetChar: '輪', initial: 'ㄌ', combined: ['ㄨ', 'ㄣ'], tone: 'ˊ', twemojiCode: '1f6de', emoji: '🛞', category: 'ㄨ 結合韻' },

  // ㄨㄤ
  { id: 'w-wang-1', phrase: '汪汪叫的汪', targetChar: '汪', initial: '', combined: ['ㄨ', 'ㄤ'], tone: '', twemojiCode: '1f436', emoji: '🐶', category: 'ㄨ 結合韻' },
  { id: 'w-wang-2', phrase: '國王的王', targetChar: '王', initial: '', combined: ['ㄨ', 'ㄤ'], tone: 'ˊ', twemojiCode: '1f451', emoji: '👑', category: 'ㄨ 結合韻' },
  { id: 'w-wang-3', phrase: '蜘蛛網的網', targetChar: '網', initial: '', combined: ['ㄨ', 'ㄤ'], tone: 'ˇ', twemojiCode: '1f578', emoji: '🕸️', category: 'ㄨ 結合韻' },
  { id: 'w-huang-1', phrase: '大黃狗的黃', targetChar: '黃', initial: 'ㄏ', combined: ['ㄨ', 'ㄤ'], tone: 'ˊ', twemojiCode: '1f415', emoji: '🐕', category: 'ㄨ 結合韻' },
  { id: 'w-guang-1', phrase: '亮光光的光', targetChar: '光', initial: 'ㄍ', combined: ['ㄨ', 'ㄤ'], tone: '', twemojiCode: '1f4a1', emoji: '💡', category: 'ㄨ 結合韻' },
  { id: 'w-chuang-1', phrase: '窗戶邊的窗', targetChar: '窗', initial: 'ㄔ', combined: ['ㄨ', 'ㄤ'], tone: '', twemojiCode: '1fa9f', emoji: '🪟', category: 'ㄨ 結合韻' },
  { id: 'w-chuang-2', phrase: '小床鋪的床', targetChar: '床', initial: 'ㄔ', combined: ['ㄨ', 'ㄤ'], tone: 'ˊ', twemojiCode: '1f6cf', emoji: '🛏️', category: 'ㄨ 結合韻' },
  { id: 'w-shuang-1', phrase: '一雙鞋的雙', targetChar: '雙', initial: 'ㄕ', combined: ['ㄨ', 'ㄤ'], tone: '', twemojiCode: '1f45f', emoji: '👟', category: 'ㄨ 結合韻' },

  // ㄨㄥ
  { id: 'w-weng-1', phrase: '嗡嗡叫的嗡', targetChar: '嗡', initial: '', combined: ['ㄨ', 'ㄥ'], tone: '', twemojiCode: '1f41d', emoji: '🐝', category: 'ㄨ 結合韻' },
  { id: 'w-long-1', phrase: '大恐龍的龍', targetChar: '龍', initial: 'ㄌ', combined: ['ㄨ', 'ㄥ'], tone: 'ˊ', twemojiCode: '1f995', emoji: '🦕', category: 'ㄨ 結合韻' },
  { id: 'w-hong-1', phrase: '大彩虹的虹', targetChar: '虹', initial: 'ㄏ', combined: ['ㄨ', 'ㄥ'], tone: 'ˊ', twemojiCode: '1f308', emoji: '🌈', category: 'ㄨ 結合韻' },
  { id: 'w-hong-2', phrase: '紅蘋果的紅', targetChar: '紅', initial: 'ㄏ', combined: ['ㄨ', 'ㄥ'], tone: 'ˊ', twemojiCode: '1f534', emoji: '🔴', category: 'ㄨ 結合韻' },
  { id: 'w-gong-1', phrase: '大公雞的公', targetChar: '公', initial: 'ㄍ', combined: ['ㄨ', 'ㄥ'], tone: '', twemojiCode: '1f413', emoji: '🐓', category: 'ㄨ 結合韻' },
  { id: 'w-kong-1', phrase: '大孔雀的孔', targetChar: '孔', initial: 'ㄎ', combined: ['ㄨ', 'ㄥ'], tone: 'ˇ', twemojiCode: '1f99a', emoji: '🦚', category: 'ㄨ 結合韻' },
  { id: 'w-dong-1', phrase: '冬天到的冬', targetChar: '冬', initial: 'ㄉ', combined: ['ㄨ', 'ㄥ'], tone: '', twemojiCode: '2744', emoji: '❄️', category: 'ㄨ 結合韻' },
  { id: 'w-zhong-1', phrase: '鬧鐘響的鐘', targetChar: '鐘', initial: 'ㄓ', combined: ['ㄨ', 'ㄥ'], tone: '', twemojiCode: '23f0', emoji: '⏰', category: 'ㄨ 結合韻' },
  { id: 'w-chong-1', phrase: '毛毛蟲的蟲', targetChar: '蟲', initial: 'ㄔ', combined: ['ㄨ', 'ㄥ'], tone: 'ˊ', twemojiCode: '1f41b', emoji: '🐛', category: 'ㄨ 結合韻' },
  { id: 'w-song-1', phrase: '小松鼠的松', targetChar: '松', initial: 'ㄙ', combined: ['ㄨ', 'ㄥ'], tone: '', twemojiCode: '1f43f', emoji: '🐿️', category: 'ㄨ 結合韻' },

  // ==========================================
  // 二、ㄧ 結合韻 (82 題)
  // ==========================================
  // ㄧㄚ
  { id: 'y-ya-1', phrase: '小鴨子的鴨', targetChar: '鴨', initial: '', combined: ['ㄧ', 'ㄚ'], tone: '', twemojiCode: '1f986', emoji: '🦆', category: 'ㄧ 結合韻' },
  { id: 'y-ya-2', phrase: '刷牙齒的牙', targetChar: '牙', initial: '', combined: ['ㄧ', 'ㄚ'], tone: 'ˊ', twemojiCode: '1f9b7', emoji: '🦷', category: 'ㄧ 結合韻' },
  { id: 'y-ya-3', phrase: '小豆芽的芽', targetChar: '芽', initial: '', combined: ['ㄧ', 'ㄚ'], tone: 'ˊ', twemojiCode: '1f331', emoji: '🌱', category: 'ㄧ 結合韻' },
  { id: 'y-jia-1', phrase: '溫暖家的家', targetChar: '家', initial: 'ㄐ', combined: ['ㄧ', 'ㄚ'], tone: '', twemojiCode: '1f3e1', emoji: '🏡', category: 'ㄧ 結合韻' },
  { id: 'y-jia-2', phrase: '小夾子的夾', targetChar: '夾', initial: 'ㄐ', combined: ['ㄧ', 'ㄚ'], tone: 'ˊ', twemojiCode: '1f980', emoji: '🦀', category: 'ㄧ 結合韻' },
  { id: 'y-xia-1', phrase: '小龍蝦的蝦', targetChar: '蝦', initial: 'ㄒ', combined: ['ㄧ', 'ㄚ'], tone: '', twemojiCode: '1f990', emoji: '🦐', category: 'ㄧ 結合韻' },
  { id: 'y-xia-2', phrase: '下雨天的下', targetChar: '下', initial: 'ㄒ', combined: ['ㄧ', 'ㄚ'], tone: 'ˋ', twemojiCode: '1f327', emoji: '🌧️', category: 'ㄧ 結合韻' },
  { id: 'y-xia-3', phrase: '大夏天的夏', targetChar: '夏', initial: 'ㄒ', combined: ['ㄧ', 'ㄚ'], tone: 'ˋ', twemojiCode: '1f3d6', emoji: '🏖️', category: 'ㄧ 結合韻' },

  // ㄧㄝ
  { id: 'y-ye-1', phrase: '綠樹葉的葉', targetChar: '葉', initial: '', combined: ['ㄧ', 'ㄝ'], tone: 'ˋ', twemojiCode: '1f343', emoji: '🍃', category: 'ㄧ 結合韻' },
  { id: 'y-ye-2', phrase: '老爺爺的爺', targetChar: '爺', initial: '', combined: ['ㄧ', 'ㄝ'], tone: 'ˊ', twemojiCode: '1f474', emoji: '👴', category: 'ㄧ 結合韻' },
  { id: 'y-ye-3', phrase: '黑夜裡的夜', targetChar: '夜', initial: '', combined: ['ㄧ', 'ㄝ'], tone: 'ˋ', twemojiCode: '1f30c', emoji: '🌌', category: 'ㄧ 結合韻' },
  { id: 'y-die-1', phrase: '花蝴蝶的蝶', targetChar: '蝶', initial: 'ㄉ', combined: ['ㄧ', 'ㄝ'], tone: 'ˊ', twemojiCode: '1f98b', emoji: '🦋', category: 'ㄧ 結合韻' },
  { id: 'y-die-2', phrase: '跌倒了的跌', targetChar: '跌', initial: 'ㄉ', combined: ['ㄧ', 'ㄝ'], tone: '', twemojiCode: '1f915', emoji: '🤕', category: 'ㄧ 結合韻' },
  { id: 'y-tie-1', phrase: '小高鐵的鐵', targetChar: '鐵', initial: 'ㄊ', combined: ['ㄧ', 'ㄝ'], tone: 'ˇ', twemojiCode: '1f685', emoji: '🚅', category: 'ㄧ 結合韻' },
  { id: 'y-tie-2', phrase: '貼貼紙的貼', targetChar: '貼', initial: 'ㄊ', combined: ['ㄧ', 'ㄝ'], tone: '', twemojiCode: '1f3f7', emoji: '🏷️', category: 'ㄧ 結合韻' },
  { id: 'y-jie-1', phrase: '小姐姐的姐', targetChar: '姐', initial: 'ㄐ', combined: ['ㄧ', 'ㄝ'], tone: 'ˇ', twemojiCode: '1f467', emoji: '👧', category: 'ㄧ 結合韻' },
  { id: 'y-jie-2', phrase: '逛大街的街', targetChar: '街', initial: 'ㄐ', combined: ['ㄧ', 'ㄝ'], tone: '', twemojiCode: '1f3d8', emoji: '🏘️', category: 'ㄧ 結合韻' },
  { id: 'y-qie-1', phrase: '紫茄子的茄', targetChar: '茄', initial: 'ㄑ', combined: ['ㄧ', 'ㄝ'], tone: 'ˊ', twemojiCode: '1f346', emoji: '🍆', category: 'ㄧ 結合韻' },
  { id: 'y-qie-2', phrase: '切蛋糕的切', targetChar: '切', initial: 'ㄑ', combined: ['ㄧ', 'ㄝ'], tone: '', twemojiCode: '1f370', emoji: '🍰', category: 'ㄧ 結合韻' },
  { id: 'y-xie-1', phrase: '穿鞋子的鞋', targetChar: '鞋', initial: 'ㄒ', combined: ['ㄧ', 'ㄝ'], tone: 'ˊ', twemojiCode: '1f45f', emoji: '👟', category: 'ㄧ 結合韻' },
  { id: 'y-xie-2', phrase: '大螃蟹的蟹', targetChar: '蟹', initial: 'ㄒ', combined: ['ㄧ', 'ㄝ'], tone: 'ˋ', twemojiCode: '1f980', emoji: '🦀', category: 'ㄧ 結合韻' },
  { id: 'y-xie-3', phrase: '寫字字的寫', targetChar: '寫', initial: 'ㄒ', combined: ['ㄧ', 'ㄝ'], tone: 'ˇ', twemojiCode: '270f', emoji: '✏️', category: 'ㄧ 結合韻' },

  // ㄧㄠ
  { id: 'y-yao-1', phrase: '搖籃曲的搖', targetChar: '搖', initial: '', combined: ['ㄧ', 'ㄠ'], tone: 'ˊ', twemojiCode: '1f3b6', emoji: '🎶', category: 'ㄧ 結合韻' },
  { id: 'y-yao-2', phrase: '咬一口的咬', targetChar: '咬', initial: '', combined: ['ㄧ', 'ㄠ'], tone: 'ˇ', twemojiCode: '1f34f', emoji: '🍏', category: 'ㄧ 結合韻' },
  { id: 'y-yao-3', phrase: '扭扭腰的腰', targetChar: '腰', initial: '', combined: ['ㄧ', 'ㄠ'], tone: '', twemojiCode: '1f483', emoji: '💃', category: 'ㄧ 結合韻' },
  { id: 'y-niao-1', phrase: '小麻雀的鳥', targetChar: '鳥', initial: 'ㄋ', combined: ['ㄧ', 'ㄠ'], tone: 'ˇ', twemojiCode: '1f426', emoji: '🐦', category: 'ㄧ 結合韻' },
  { id: 'y-tiao-1', phrase: '跳跳虎的跳', targetChar: '跳', initial: 'ㄊ', combined: ['ㄧ', 'ㄠ'], tone: 'ˋ', twemojiCode: '1f42f', emoji: '🐯', category: 'ㄧ 結合韻' },
  { id: 'y-xiao-1', phrase: '笑嘻嘻的笑', targetChar: '笑', initial: 'ㄒ', combined: ['ㄧ', 'ㄠ'], tone: 'ˋ', twemojiCode: '1f601', emoji: '😁', category: 'ㄧ 結合韻' },
  { id: 'y-xiao-2', phrase: '小小隻的小', targetChar: '小', initial: 'ㄒ', combined: ['ㄧ', 'ㄠ'], tone: 'ˇ', twemojiCode: '1f423', emoji: '🐣', category: 'ㄧ 結合韻' },
  { id: 'y-qiao-1', phrase: '過小橋的橋', targetChar: '橋', initial: 'ㄑ', combined: ['ㄧ', 'ㄠ'], tone: 'ˊ', twemojiCode: '1f309', emoji: '🌉', category: 'ㄧ 結合韻' },
  { id: 'y-qiao-2', phrase: '敲敲門的敲', targetChar: '敲', initial: 'ㄑ', combined: ['ㄧ', 'ㄠ'], tone: '', twemojiCode: '1f528', emoji: '🔨', category: 'ㄧ 結合韻' },
  { id: 'y-jiao-1', phrase: '小腳丫的腳', targetChar: '腳', initial: 'ㄐ', combined: ['ㄧ', 'ㄠ'], tone: 'ˇ', twemojiCode: '1f9b6', emoji: '🦶', category: 'ㄧ 結合韻' },
  { id: 'y-piao-1', phrase: '買車票的票', targetChar: '票', initial: 'ㄆ', combined: ['ㄧ', 'ㄠ'], tone: 'ˋ', twemojiCode: '1f3ab', emoji: '🎫', category: 'ㄧ 結合韻' },
  { id: 'y-piao-2', phrase: '氣球飄的飄', targetChar: '飄', initial: 'ㄆ', combined: ['ㄧ', 'ㄠ'], tone: '', twemojiCode: '1f388', emoji: '🎈', category: 'ㄧ 結合韻' },
  { id: 'y-diao-1', phrase: '釣大魚的釣', targetChar: '釣', initial: 'ㄉ', combined: ['ㄧ', 'ㄠ'], tone: 'ˋ', twemojiCode: '1f3a3', emoji: '🎣', category: 'ㄧ 結合韻' },

  // ㄧㄡ
  { id: 'y-you-1', phrase: '去游泳的游', targetChar: '游', initial: '', combined: ['ㄧ', 'ㄡ'], tone: 'ˊ', twemojiCode: '1f3ca', emoji: '🏊', category: 'ㄧ 結合韻' },
  { id: 'y-you-2', phrase: '好朋友的友', targetChar: '友', initial: '', combined: ['ㄧ', 'ㄡ'], tone: 'ˇ', twemojiCode: '1f46b', emoji: '👫', category: 'ㄧ 結合韻' },
  { id: 'y-you-3', phrase: '右手邊的右', targetChar: '右', initial: '', combined: ['ㄧ', 'ㄡ'], tone: 'ˋ', twemojiCode: '27a1', emoji: '➡️', category: 'ㄧ 結合韻' },
  { id: 'y-niu-1', phrase: '大乳牛的牛', targetChar: '牛', initial: 'ㄋ', combined: ['ㄧ', 'ㄡ'], tone: 'ˊ', twemojiCode: '1f404', emoji: '🐄', category: 'ㄧ 結合韻' },
  { id: 'y-qiu-1', phrase: '拍皮球的球', targetChar: '球', initial: 'ㄑ', combined: ['ㄧ', 'ㄡ'], tone: 'ˊ', twemojiCode: '1f3c0', emoji: '🏀', category: 'ㄧ 結合韻' },
  { id: 'y-qiu-2', phrase: '盪鞦韆的鞦', targetChar: '鞦', initial: 'ㄑ', combined: ['ㄧ', 'ㄡ'], tone: '', twemojiCode: '1f3a0', emoji: '🎠', category: 'ㄧ 結合韻' },
  { id: 'y-liu-1', phrase: '數字六的六', targetChar: '六', initial: 'ㄌ', combined: ['ㄧ', 'ㄡ'], tone: 'ˋ', twemojiCode: '0036-fe0f-20e3', emoji: '6️⃣', category: 'ㄧ 結合韻' },
  { id: 'y-jiu-1', phrase: '數字九的九', targetChar: '九', initial: 'ㄐ', combined: ['ㄧ', 'ㄡ'], tone: 'ˇ', twemojiCode: '0039-fe0f-20e3', emoji: '9️⃣', category: 'ㄧ 結合韻' },
  { id: 'y-jiu-2', phrase: '救護車的救', targetChar: '救', initial: 'ㄐ', combined: ['ㄧ', 'ㄡ'], tone: 'ˋ', twemojiCode: '1f691', emoji: '🚑', category: 'ㄧ 結合韻' },
  { id: 'y-xiu-1', phrase: '休息一下的休', targetChar: '休', initial: 'ㄒ', combined: ['ㄧ', 'ㄡ'], tone: '', twemojiCode: '1f6cb', emoji: '🛋️', category: 'ㄧ 結合韻' },

  // ㄧㄢ
  { id: 'y-yan-1', phrase: '放煙火的煙', targetChar: '煙', initial: '', combined: ['ㄧ', 'ㄢ'], tone: '', twemojiCode: '1f386', emoji: '🎆', category: 'ㄧ 結合韻' },
  { id: 'y-yan-2', phrase: '小燕子的燕', targetChar: '燕', initial: '', combined: ['ㄧ', 'ㄢ'], tone: 'ˋ', twemojiCode: '1f54a', emoji: '🕊️', category: 'ㄧ 結合韻' },
  { id: 'y-yan-3', phrase: '眨眼睛的眼', targetChar: '眼', initial: '', combined: ['ㄧ', 'ㄢ'], tone: 'ˇ', twemojiCode: '1f440', emoji: '👀', category: 'ㄧ 結合韻' },
  { id: 'y-tian-1', phrase: '藍藍天的天', targetChar: '天', initial: 'ㄊ', combined: ['ㄧ', 'ㄢ'], tone: '', twemojiCode: '2601', emoji: '☁️', category: 'ㄧ 結合韻' },
  { id: 'y-tian-2', phrase: '甜滋滋的甜', targetChar: '甜', initial: 'ㄊ', combined: ['ㄧ', 'ㄢ'], tone: 'ˊ', twemojiCode: '1f36d', emoji: '🍭', category: 'ㄧ 結合韻' },
  { id: 'y-tian-3', phrase: '稻田裡的田', targetChar: '田', initial: 'ㄊ', combined: ['ㄧ', 'ㄢ'], tone: 'ˊ', twemojiCode: '1f33e', emoji: '🌾', category: 'ㄧ 結合韻' },
  { id: 'y-lian-1', phrase: '洗洗臉的臉', targetChar: '臉', initial: 'ㄌ', combined: ['ㄧ', 'ㄢ'], tone: 'ˇ', twemojiCode: '1f60a', emoji: '😊', category: 'ㄧ 結合韻' },
  { id: 'y-lian-2', phrase: '粉紅蓮的蓮', targetChar: '蓮', initial: 'ㄌ', combined: ['ㄧ', 'ㄢ'], tone: 'ˊ', twemojiCode: '1fab7', emoji: '🪷', category: 'ㄧ 結合韻' },
  { id: 'y-mian-1', phrase: '烤麵包的麵', targetChar: '麵', initial: 'ㄇ', combined: ['ㄧ', 'ㄢ'], tone: 'ˋ', twemojiCode: '1f35e', emoji: '🍞', category: 'ㄧ 結合韻' },
  { id: 'y-mian-2', phrase: '棉花糖的棉', targetChar: '棉', initial: 'ㄇ', combined: ['ㄧ', 'ㄢ'], tone: 'ˊ', twemojiCode: '1f36c', emoji: '🍬', category: 'ㄧ 結合韻' },
  { id: 'y-jian-1', phrase: '小剪刀的剪', targetChar: '剪', initial: 'ㄐ', combined: ['ㄧ', 'ㄢ'], tone: 'ˇ', twemojiCode: '2702', emoji: '✂️', category: 'ㄧ 結合韻' },
  { id: 'y-jian-2', phrase: '弓箭手的箭', targetChar: '箭', initial: 'ㄐ', combined: ['ㄧ', 'ㄢ'], tone: 'ˋ', twemojiCode: '1f3f9', emoji: '🏹', category: 'ㄧ 結合韻' },
  { id: 'y-qian-1', phrase: '存零錢的錢', targetChar: '錢', initial: 'ㄑ', combined: ['ㄧ', 'ㄢ'], tone: 'ˊ', twemojiCode: '1f4b0', emoji: '💰', category: 'ㄧ 結合韻' },
  { id: 'y-qian-2', phrase: '牽牽手的牽', targetChar: '牽', initial: 'ㄑ', combined: ['ㄧ', 'ㄢ'], tone: '', twemojiCode: '1f46d', emoji: '👭', category: 'ㄧ 結合韻' },
  { id: 'y-xian-1', phrase: '毛毛線的線', targetChar: '線', initial: 'ㄒ', combined: ['ㄧ', 'ㄢ'], tone: 'ˋ', twemojiCode: '1f9f6', emoji: '🧶', category: 'ㄧ 結合韻' },
  { id: 'y-dian-1', phrase: '閃電光的電', targetChar: '電', initial: 'ㄉ', combined: ['ㄧ', 'ㄢ'], tone: 'ˋ', twemojiCode: '26a1', emoji: '⚡', category: 'ㄧ 結合韻' },
  { id: 'y-dian-2', phrase: '點點頭的點', targetChar: '點', initial: 'ㄉ', combined: ['ㄧ', 'ㄢ'], tone: 'ˇ', twemojiCode: '1f642', emoji: '🙂', category: 'ㄧ 結合韻' },
  { id: 'y-bian-1', phrase: '小蝙蝠的蝙', targetChar: '蝙', initial: 'ㄅ', combined: ['ㄧ', 'ㄢ'], tone: '', twemojiCode: '1f987', emoji: '🦇', category: 'ㄧ 結合韻' },

  // ㄧㄣ
  { id: 'y-yin-1', phrase: '聽音樂的音', targetChar: '音', initial: '', combined: ['ㄧ', 'ㄣ'], tone: '', twemojiCode: '1f3b5', emoji: '🎵', category: 'ㄧ 結合韻' },
  { id: 'y-yin-2', phrase: '小腳印的印', targetChar: '印', initial: '', combined: ['ㄧ', 'ㄣ'], tone: 'ˋ', twemojiCode: '1f43e', emoji: '🐾', category: 'ㄧ 結合韻' },
  { id: 'y-yin-3', phrase: '喝飲料的飲', targetChar: '飲', initial: '', combined: ['ㄧ', 'ㄣ'], tone: 'ˇ', twemojiCode: '1f9c3', emoji: '🧃', category: 'ㄧ 結合韻' },
  { id: 'y-xin-1', phrase: '愛心心的心', targetChar: '心', initial: 'ㄒ', combined: ['ㄧ', 'ㄣ'], tone: '', twemojiCode: '2764', emoji: '❤️', category: 'ㄧ 結合韻' },
  { id: 'y-xin-2', phrase: '寄信件的信', targetChar: '信', initial: 'ㄒ', combined: ['ㄧ', 'ㄣ'], tone: 'ˋ', twemojiCode: '2709', emoji: '✉️', category: 'ㄧ 結合韻' },
  { id: 'y-jin-1', phrase: '小毛巾的巾', targetChar: '巾', initial: 'ㄐ', combined: ['ㄧ', 'ㄣ'], tone: '', twemojiCode: '1f9fc', emoji: '🧼', category: 'ㄧ 結合韻' },
  { id: 'y-jin-2', phrase: '金黃色的金', targetChar: '金', initial: 'ㄐ', combined: ['ㄧ', 'ㄣ'], tone: '', twemojiCode: '1f947', emoji: '🥇', category: 'ㄧ 結合韻' },
  { id: 'y-qin-1', phrase: '彈鋼琴的琴', targetChar: '琴', initial: 'ㄑ', combined: ['ㄧ', 'ㄣ'], tone: 'ˊ', twemojiCode: '1f3b9', emoji: '🎹', category: 'ㄧ 結合韻' },
  { id: 'y-lin-1', phrase: '大森林的林', targetChar: '林', initial: 'ㄌ', combined: ['ㄧ', 'ㄣ'], tone: 'ˊ', twemojiCode: '1f332', emoji: '🌲', category: 'ㄧ 結合韻' },

  // ㄧㄤ
  { id: 'y-yang-1', phrase: '小綿羊的羊', targetChar: '羊', initial: '', combined: ['ㄧ', 'ㄤ'], tone: 'ˊ', twemojiCode: '1f411', emoji: '🐑', category: 'ㄧ 結合韻' },
  { id: 'y-yang-2', phrase: '大太陽的陽', targetChar: '陽', initial: '', combined: ['ㄧ', 'ㄤ'], tone: 'ˊ', twemojiCode: '1f31e', emoji: '🌞', category: 'ㄧ 結合韻' },
  { id: 'y-xiang-1', phrase: '大象鼻子的象', targetChar: '象', initial: 'ㄒ', combined: ['ㄧ', 'ㄤ'], tone: 'ˋ', twemojiCode: '1f418', emoji: '🐘', category: 'ㄧ 結合韻' },
  { id: 'y-xiang-2', phrase: '香噴噴的香', targetChar: '香', initial: 'ㄒ', combined: ['ㄧ', 'ㄤ'], tone: '', twemojiCode: '1f34c', emoji: '🍌', category: 'ㄧ 結合韻' },
  { id: 'y-xiang-3', phrase: '小紙箱的箱', targetChar: '箱', initial: 'ㄒ', combined: ['ㄧ', 'ㄤ'], tone: '', twemojiCode: '1f4e6', emoji: '📦', category: 'ㄧ 結合韻' },
  { id: 'y-qiang-1', phrase: '高高的牆', targetChar: '牆', initial: 'ㄑ', combined: ['ㄧ', 'ㄤ'], tone: 'ˊ', twemojiCode: '1f9f1', emoji: '🧱', category: 'ㄧ 結合韻' },
  { id: 'y-liang-1', phrase: '好明亮的亮', targetChar: '亮', initial: 'ㄌ', combined: ['ㄧ', 'ㄤ'], tone: 'ˋ', twemojiCode: '1f526', emoji: '🔦', category: 'ㄧ 結合韻' },
  { id: 'y-niang-1', phrase: '新娘子的娘', targetChar: '娘', initial: 'ㄋ', combined: ['ㄧ', 'ㄤ'], tone: 'ˊ', twemojiCode: '1f470', emoji: '👰', category: 'ㄧ 結合韻' },

  // ㄧㄥ
  { id: 'y-ying-1', phrase: '大老鷹的鷹', targetChar: '鷹', initial: '', combined: ['ㄧ', 'ㄥ'], tone: '', twemojiCode: '1f985', emoji: '🦅', category: 'ㄧ 結合韻' },
  { id: 'y-ying-2', phrase: '螢火蟲的螢', targetChar: '螢', initial: '', combined: ['ㄧ', 'ㄥ'], tone: 'ˊ', twemojiCode: '1f41e', emoji: '🐞', category: 'ㄧ 結合韻' },
  { id: 'y-ying-3', phrase: '看電影的影', targetChar: '影', initial: '', combined: ['ㄧ', 'ㄥ'], tone: 'ˇ', twemojiCode: '1f3ac', emoji: '🎬', category: 'ㄧ 結合韻' },
  { id: 'y-xing-1', phrase: '小星星的星', targetChar: '星', initial: 'ㄒ', combined: ['ㄧ', 'ㄥ'], tone: '', twemojiCode: '2b50', emoji: '⭐', category: 'ㄧ 結合韻' },
  { id: 'y-xing-2', phrase: '睡醒了的醒', targetChar: '醒', initial: 'ㄒ', combined: ['ㄧ', 'ㄥ'], tone: 'ˇ', twemojiCode: '1f305', emoji: '🌅', category: 'ㄧ 結合韻' },
  { id: 'y-qing-1', phrase: '大晴天的晴', targetChar: '晴', initial: 'ㄑ', combined: ['ㄧ', 'ㄥ'], tone: 'ˊ', twemojiCode: '1f324', emoji: '🌤️', category: 'ㄧ 結合韻' },
  { id: 'y-ting-1', phrase: '聽聲音的聽', targetChar: '聽', initial: 'ㄊ', combined: ['ㄧ', 'ㄥ'], tone: '', twemojiCode: '1f442', emoji: '👂', category: 'ㄧ 結合韻' },
  { id: 'y-ting-2', phrase: '紅燈停的停', targetChar: '停', initial: 'ㄊ', combined: ['ㄧ', 'ㄥ'], tone: 'ˊ', twemojiCode: '1f6d1', emoji: '🛑', category: 'ㄧ 結合韻' },
  { id: 'y-bing-1', phrase: '吃餅乾的餅', targetChar: '餅', initial: 'ㄅ', combined: ['ㄧ', 'ㄥ'], tone: 'ˇ', twemojiCode: '1f36a', emoji: '🍪', category: 'ㄧ 結合韻' },
  { id: 'y-bing-2', phrase: '冰塊冷的冰', targetChar: '冰', initial: 'ㄅ', combined: ['ㄧ', 'ㄥ'], tone: '', twemojiCode: '1f9ca', emoji: '🧊', category: 'ㄧ 結合韻' },
  { id: 'y-ping-1', phrase: '小花瓶的瓶', targetChar: '瓶', initial: 'ㄆ', combined: ['ㄧ', 'ㄥ'], tone: 'ˊ', twemojiCode: '1f3fa', emoji: '🏺', category: 'ㄧ 結合韻' },
  { id: 'y-ling-1', phrase: '小鈴鐺的鈴', targetChar: '鈴', initial: 'ㄌ', combined: ['ㄧ', 'ㄥ'], tone: 'ˊ', twemojiCode: '1f514', emoji: '🔔', category: 'ㄧ 結合韻' },
  { id: 'y-ling-2', phrase: '數字零的零', targetChar: '零', initial: 'ㄌ', combined: ['ㄧ', 'ㄥ'], tone: 'ˊ', twemojiCode: '0030-fe0f-20e3', emoji: '0️⃣', category: 'ㄧ 結合韻' },
  { id: 'y-ding-1', phrase: '小釘子的釘', targetChar: '釘', initial: 'ㄉ', combined: ['ㄧ', 'ㄥ'], tone: '', twemojiCode: '1fa9b', emoji: '🪛', category: 'ㄧ 結合韻' },

  // ==========================================
  // 三、ㄩ 結合韻 (43 題)
  // ==========================================
  // ㄩㄝ
  { id: 'yu-yue-1', phrase: '彎月亮的月', targetChar: '月', initial: '', combined: ['ㄩ', 'ㄝ'], tone: 'ˋ', twemojiCode: '1f319', emoji: '🌙', category: 'ㄩ 結合韻' },
  { id: 'yu-yue-2', phrase: '聽音樂的樂', targetChar: '樂', initial: '', combined: ['ㄩ', 'ㄝ'], tone: 'ˋ', twemojiCode: '1f3bc', emoji: '🎼', category: 'ㄩ 結合韻' },
  { id: 'yu-yue-3', phrase: '越跳越高的越', targetChar: '越', initial: '', combined: ['ㄩ', 'ㄝ'], tone: 'ˋ', twemojiCode: '1f998', emoji: '🦘', category: 'ㄩ 結合韻' },
  { id: 'yu-xue-1', phrase: '堆雪人的雪', targetChar: '雪', initial: 'ㄒ', combined: ['ㄩ', 'ㄝ'], tone: 'ˇ', twemojiCode: '26c4', emoji: '⛄', category: 'ㄩ 結合韻' },
  { id: 'yu-xue-2', phrase: '去上學的學', targetChar: '學', initial: 'ㄒ', combined: ['ㄩ', 'ㄝ'], tone: 'ˊ', twemojiCode: '1f3eb', emoji: '🏫', category: 'ㄩ 結合韻' },
  { id: 'yu-xue-3', phrase: '穿長靴的靴', targetChar: '靴', initial: 'ㄒ', combined: ['ㄩ', 'ㄝ'], tone: '', twemojiCode: '1f97e', emoji: '🥾', category: 'ㄩ 結合韻' },
  { id: 'yu-que-1', phrase: '小麻雀的雀', targetChar: '雀', initial: 'ㄑ', combined: ['ㄩ', 'ㄝ'], tone: 'ˋ', twemojiCode: '1f426', emoji: '🐦', category: 'ㄩ 結合韻' },
  { id: 'yu-que-2', phrase: '缺一角的缺', targetChar: '缺', initial: 'ㄑ', combined: ['ㄩ', 'ㄝ'], tone: '', twemojiCode: '1f9e9', emoji: '🧩', category: 'ㄩ 結合韻' },
  { id: 'yu-jue-1', phrase: '挖掘機的掘', targetChar: '掘', initial: 'ㄐ', combined: ['ㄩ', 'ㄝ'], tone: 'ˊ', twemojiCode: '26cf', emoji: '⛏️', category: 'ㄩ 結合韻' },
  { id: 'yu-jue-2', phrase: '做決定的決', targetChar: '決', initial: 'ㄐ', combined: ['ㄩ', 'ㄝ'], tone: 'ˊ', twemojiCode: '1f914', emoji: '🤔', category: 'ㄩ 結合韻' },

  // ㄩㄢ
  { id: 'yu-yuan-1', phrase: '圓圓球球的圓', targetChar: '圓', initial: '', combined: ['ㄩ', 'ㄢ'], tone: 'ˊ', twemojiCode: '26bd', emoji: '⚽', category: 'ㄩ 結合韻' },
  { id: 'yu-yuan-2', phrase: '去公園的園', targetChar: '園', initial: '', combined: ['ㄩ', 'ㄢ'], tone: 'ˊ', twemojiCode: '1f3de', emoji: '🏞️', category: 'ㄩ 結合韻' },
  { id: 'yu-yuan-3', phrase: '望遠鏡的遠', targetChar: '遠', initial: '', combined: ['ㄩ', 'ㄢ'], tone: 'ˇ', twemojiCode: '1f52d', emoji: '🔭', category: 'ㄩ 結合韻' },
  { id: 'yu-yuan-4', phrase: '許個願的願', targetChar: '願', initial: '', combined: ['ㄩ', 'ㄢ'], tone: 'ˋ', twemojiCode: '1f320', emoji: '🌠', category: 'ㄩ 結合韻' },
  { id: 'yu-yuan-5', phrase: '醫學院的院', targetChar: '院', initial: '', combined: ['ㄩ', 'ㄢ'], tone: 'ˋ', twemojiCode: '1f3e5', emoji: '🏥', category: 'ㄩ 結合韻' },
  { id: 'yu-quan-1', phrase: '畫圈圈的圈', targetChar: '圈', initial: 'ㄑ', combined: ['ㄩ', 'ㄢ'], tone: '', twemojiCode: '2b55', emoji: '⭕', category: 'ㄩ 結合韻' },
  { id: 'yu-quan-2', phrase: '小拳頭的拳', targetChar: '拳', initial: 'ㄑ', combined: ['ㄩ', 'ㄢ'], tone: 'ˊ', twemojiCode: '270a', emoji: '✊', category: 'ㄩ 結合韻' },
  { id: 'yu-quan-3', phrase: '噴水泉的泉', targetChar: '泉', initial: 'ㄑ', combined: ['ㄩ', 'ㄢ'], tone: 'ˊ', twemojiCode: '26f2', emoji: '⛲', category: 'ㄩ 結合韻' },
  { id: 'yu-quan-4', phrase: '全家人一起的全', targetChar: '全', initial: 'ㄑ', combined: ['ㄩ', 'ㄢ'], tone: 'ˊ', twemojiCode: '1f468-200d-1f469-200d-1f467-200d-1f466', emoji: '👨‍👩‍👧‍👦', category: 'ㄩ 結合韻' },
  { id: 'yu-juan-1', phrase: '春捲皮的捲', targetChar: '捲', initial: 'ㄐ', combined: ['ㄩ', 'ㄢ'], tone: 'ˇ', twemojiCode: '1f32f', emoji: '🌯', category: 'ㄩ 結合韻' },
  { id: 'yu-xuan-1', phrase: '選一選的選', targetChar: '選', initial: 'ㄒ', combined: ['ㄩ', 'ㄢ'], tone: 'ˇ', twemojiCode: '2611', emoji: '☑️', category: 'ㄩ 結合韻' },
  { id: 'yu-xuan-2', phrase: '旋轉木馬的旋', targetChar: '旋', initial: 'ㄒ', combined: ['ㄩ', 'ㄢ'], tone: 'ˊ', twemojiCode: '1f3a0', emoji: '🎠', category: 'ㄩ 結合韻' },

  // ㄩㄣ
  { id: 'yu-yun-1', phrase: '小白雲的雲', targetChar: '雲', initial: '', combined: ['ㄩ', 'ㄣ'], tone: 'ˊ', twemojiCode: '1f325', emoji: '⛅', category: 'ㄩ 結合韻' },
  { id: 'yu-yun-2', phrase: '做運動的運', targetChar: '運', initial: '', combined: ['ㄩ', 'ㄣ'], tone: 'ˋ', twemojiCode: '1f3c3', emoji: '🏃', category: 'ㄩ 結合韻' },
  { id: 'yu-yun-3', phrase: '頭暈暈的暈', targetChar: '暈', initial: '', combined: ['ㄩ', 'ㄣ'], tone: '', twemojiCode: '1f635', emoji: '😵', category: 'ㄩ 結合韻' },
  { id: 'yu-qun-1', phrase: '小裙子的裙', targetChar: '裙', initial: 'ㄑ', combined: ['ㄩ', 'ㄣ'], tone: 'ˊ', twemojiCode: '1f457', emoji: '👗', category: 'ㄩ 結合韻' },
  { id: 'yu-qun-2', phrase: '一群羊的群', targetChar: '群', initial: 'ㄑ', combined: ['ㄩ', 'ㄣ'], tone: 'ˊ', twemojiCode: '1f411', emoji: '🐑', category: 'ㄩ 結合韻' },
  { id: 'yu-jun-1', phrase: '小細菌的菌', targetChar: '菌', initial: 'ㄐ', combined: ['ㄩ', 'ㄣ'], tone: 'ˋ', twemojiCode: '1f9a0', emoji: '🦠', category: 'ㄩ 結合韻' },
  { id: 'yu-xun-1', phrase: '找尋東西的尋', targetChar: '尋', initial: 'ㄒ', combined: ['ㄩ', 'ㄣ'], tone: 'ˊ', twemojiCode: '1f50d', emoji: '🔍', category: 'ㄩ 結合韻' },

  // ㄩㄥ
  { id: 'yu-yong-1', phrase: '好勇敢的勇', targetChar: '勇', initial: '', combined: ['ㄩ', 'ㄥ'], tone: 'ˇ', twemojiCode: '1f9b8', emoji: '🦸', category: 'ㄩ 結合韻' },
  { id: 'yu-yong-2', phrase: '游游泳的泳', targetChar: '泳', initial: '', combined: ['ㄩ', 'ㄥ'], tone: 'ˇ', twemojiCode: '1f3ca', emoji: '🏊', category: 'ㄩ 結合韻' },
  { id: 'yu-yong-3', phrase: '用力氣的用', targetChar: '用', initial: '', combined: ['ㄩ', 'ㄥ'], tone: 'ˋ', twemojiCode: '1f4aa', emoji: '💪', category: 'ㄩ 結合韻' },
  { id: 'yu-xiong-1', phrase: '大熊貓的熊', targetChar: '熊', initial: 'ㄒ', combined: ['ㄩ', 'ㄥ'], tone: 'ˊ', twemojiCode: '1f43c', emoji: '🐼', category: 'ㄩ 結合韻' },
  { id: 'yu-xiong-2', phrase: '小哥哥的兄', targetChar: '兄', initial: 'ㄒ', combined: ['ㄩ', 'ㄥ'], tone: '', twemojiCode: '1f466', emoji: '👦', category: 'ㄩ 結合韻' },
  { id: 'yu-xiong-3', phrase: '拍拍胸的胸', targetChar: '胸', initial: 'ㄒ', combined: ['ㄩ', 'ㄥ'], tone: '', twemojiCode: '1fac0', emoji: '🫀', category: 'ㄩ 結合韻' },

  // ==========================================
  // 四、更多生活常用結合韻擴充 (補足至 200 題)
  // ==========================================
  { id: 'ex-1', phrase: '喝豆漿的漿', targetChar: '漿', initial: 'ㄐ', combined: ['ㄧ', 'ㄤ'], tone: '', twemojiCode: '1f95b', emoji: '🥛', category: 'ㄧ 結合韻' },
  { id: 'ex-2', phrase: '講故事的講', targetChar: '講', initial: 'ㄐ', combined: ['ㄧ', 'ㄤ'], tone: 'ˇ', twemojiCode: '1f4d6', emoji: '📖', category: 'ㄧ 結合韻' },
  { id: 'ex-3', phrase: '大水槍的槍', targetChar: '槍', initial: 'ㄑ', combined: ['ㄧ', 'ㄤ'], tone: '', twemojiCode: '1f52b', emoji: '🔫', category: 'ㄧ 結合韻' },
  { id: 'ex-4', phrase: '涼快風的涼', targetChar: '涼', initial: 'ㄌ', combined: ['ㄧ', 'ㄤ'], tone: 'ˊ', twemojiCode: '1f343', emoji: '🍃', category: 'ㄧ 結合韻' },
  { id: 'ex-5', phrase: '兩隻手的兩', targetChar: '兩', initial: 'ㄌ', combined: ['ㄧ', 'ㄤ'], tone: 'ˇ', twemojiCode: '1f64c', emoji: '🙌', category: 'ㄧ 結合韻' },
  { id: 'ex-6', phrase: '青草地的青', targetChar: '青', initial: 'ㄑ', combined: ['ㄧ', 'ㄥ'], tone: '', twemojiCode: '1f33f', emoji: '🌿', category: 'ㄧ 結合韻' },
  { id: 'ex-7', phrase: '請坐下的請', targetChar: '請', initial: 'ㄑ', combined: ['ㄧ', 'ㄥ'], tone: 'ˇ', twemojiCode: '1fa91', emoji: '🪑', category: 'ㄧ 結合韻' },
  { id: 'ex-8', phrase: '輕飄飄的輕', targetChar: '輕', initial: 'ㄑ', combined: ['ㄧ', 'ㄥ'], tone: '', twemojiCode: '1fab6', emoji: '🪶', category: 'ㄧ 結合韻' },
  { id: 'ex-9', phrase: '高興笑的興', targetChar: '興', initial: 'ㄒ', combined: ['ㄧ', 'ㄥ'], tone: 'ˋ', twemojiCode: '1f929', emoji: '🤩', category: 'ㄧ 結合韻' },
  { id: 'ex-10', phrase: '寫名字的名', targetChar: '名', initial: 'ㄇ', combined: ['ㄧ', 'ㄥ'], tone: 'ˊ', twemojiCode: '1f4db', emoji: '📛', category: 'ㄧ 結合韻' },
  { id: 'ex-11', phrase: '明天見的明', targetChar: '明', initial: 'ㄇ', combined: ['ㄧ', 'ㄥ'], tone: 'ˊ', twemojiCode: '1f31e', emoji: '🌞', category: 'ㄧ 結合韻' },
  { id: 'ex-12', phrase: '領獎品的領', targetChar: '領', initial: 'ㄌ', combined: ['ㄧ', 'ㄥ'], tone: 'ˇ', twemojiCode: '1f3c6', emoji: '🏆', category: 'ㄧ 結合韻' },
  { id: 'ex-13', phrase: '頭頂上的頂', targetChar: '頂', initial: 'ㄉ', combined: ['ㄧ', 'ㄥ'], tone: 'ˇ', twemojiCode: '1f3a9', emoji: '🎩', category: 'ㄧ 結合韻' },
  { id: 'ex-14', phrase: '變魔術的變', targetChar: '變', initial: 'ㄅ', combined: ['ㄧ', 'ㄢ'], tone: 'ˋ', twemojiCode: '1fa84', emoji: '🪄', category: 'ㄧ 結合韻' },
  { id: 'ex-15', phrase: '小卡片的片', targetChar: '片', initial: 'ㄆ', combined: ['ㄧ', 'ㄢ'], tone: 'ˋ', twemojiCode: '1f3b4', emoji: '🎴', category: 'ㄧ 結合韻' },
  { id: 'ex-16', phrase: '小幼苗的苗', targetChar: '苗', initial: 'ㄇ', combined: ['ㄧ', 'ㄠ'], tone: 'ˊ', twemojiCode: '1f331', emoji: '🌱', category: 'ㄧ 結合韻' },
  { id: 'ex-17', phrase: '聊天室的聊', targetChar: '聊', initial: 'ㄌ', combined: ['ㄧ', 'ㄠ'], tone: 'ˊ', twemojiCode: '1f4ac', emoji: '💬', category: 'ㄧ 結合韻' },
  { id: 'ex-18', phrase: '喝飲料的料', targetChar: '料', initial: 'ㄌ', combined: ['ㄧ', 'ㄠ'], tone: 'ˋ', twemojiCode: '1f9cb', emoji: '🧋', category: 'ㄧ 結合韻' },
  { id: 'ex-19', phrase: '教書本的教', targetChar: '教', initial: 'ㄐ', combined: ['ㄧ', 'ㄠ'], tone: '', twemojiCode: '1f4da', emoji: '📚', category: 'ㄧ 結合韻' },
  { id: 'ex-20', phrase: '放學後的校', targetChar: '校', initial: 'ㄒ', combined: ['ㄧ', 'ㄠ'], tone: 'ˋ', twemojiCode: '1f3eb', emoji: '🏫', category: 'ㄧ 結合韻' },
  { id: 'ex-21', phrase: '小柳樹的柳', targetChar: '柳', initial: 'ㄌ', combined: ['ㄧ', 'ㄡ'], tone: 'ˇ', twemojiCode: '1f333', emoji: '🌳', category: 'ㄧ 結合韻' },
  { id: 'ex-22', phrase: '水流走的流', targetChar: '流', initial: 'ㄌ', combined: ['ㄧ', 'ㄡ'], tone: 'ˊ', twemojiCode: '1f30a', emoji: '🌊', category: 'ㄧ 結合韻' },
  { id: 'ex-23', phrase: '修玩具的修', targetChar: '修', initial: 'ㄒ', combined: ['ㄧ', 'ㄡ'], tone: '', twemojiCode: '1f527', emoji: '🔧', category: 'ㄧ 結合韻' },
  { id: 'ex-24', phrase: '丟球球的丟', targetChar: '丟', initial: 'ㄉ', combined: ['ㄧ', 'ㄡ'], tone: '', twemojiCode: '26be', emoji: '⚾', category: 'ㄧ 結合韻' },
  { id: 'ex-25', phrase: '新衣服的新', targetChar: '新', initial: 'ㄒ', combined: ['ㄧ', 'ㄣ'], tone: '', twemojiCode: '1f45a', emoji: '👚', category: 'ㄧ 結合韻' },
  { id: 'ex-26', phrase: '親親臉的親', targetChar: '親', initial: 'ㄑ', combined: ['ㄧ', 'ㄣ'], tone: '', twemojiCode: '1f618', emoji: '😘', category: 'ㄧ 結合韻' },
  { id: 'ex-27', phrase: '好朋友的近', targetChar: '近', initial: 'ㄐ', combined: ['ㄧ', 'ㄣ'], tone: 'ˋ', twemojiCode: '1f917', emoji: '🤗', category: 'ㄧ 結合韻' },
  { id: 'ex-28', phrase: '請進來的進', targetChar: '進', initial: 'ㄐ', combined: ['ㄧ', 'ㄣ'], tone: 'ˋ', twemojiCode: '1f6aa', emoji: '🚪', category: 'ㄧ 結合韻' },
  { id: 'ex-29', phrase: '捏黏土的捏', targetChar: '捏', initial: 'ㄋ', combined: ['ㄧ', 'ㄝ'], tone: '', twemojiCode: '1f932', emoji: '🤲', category: 'ㄧ 結合韻' },
  { id: 'ex-30', phrase: '借書看的借', targetChar: '借', initial: 'ㄐ', combined: ['ㄧ', 'ㄝ'], tone: 'ˋ', twemojiCode: '1f4d5', emoji: '📕', category: 'ㄧ 結合韻' },
  { id: 'ex-31', phrase: '謝謝你的謝', targetChar: '謝', initial: 'ㄒ', combined: ['ㄧ', 'ㄝ'], tone: 'ˋ', twemojiCode: '1f64f', emoji: '🙏', category: 'ㄧ 結合韻' },
  { id: 'ex-32', phrase: '放假日的假', targetChar: '假', initial: 'ㄐ', combined: ['ㄧ', 'ㄚ'], tone: 'ˋ', twemojiCode: '1f389', emoji: '🎉', category: 'ㄧ 結合韻' },
  { id: 'ex-33', phrase: '做飯菜的鍋', targetChar: '鍋', initial: 'ㄍ', combined: ['ㄨ', 'ㄛ'], tone: '', twemojiCode: '1f373', emoji: '🍳', category: 'ㄨ 結合韻' },
  { id: 'ex-34', phrase: '很多個的多', targetChar: '多', initial: 'ㄉ', combined: ['ㄨ', 'ㄛ'], tone: '', twemojiCode: '1f388', emoji: '🎈', category: 'ㄨ 結合韻' },
  { id: 'ex-35', phrase: '脫鞋子的脫', targetChar: '脫', initial: 'ㄊ', combined: ['ㄨ', 'ㄛ'], tone: '', twemojiCode: '1f462', emoji: '👢', category: 'ㄨ 結合韻' },
  { id: 'ex-36', phrase: '抓蝴蝶的捉', targetChar: '捉', initial: 'ㄓ', combined: ['ㄨ', 'ㄛ'], tone: '', twemojiCode: '1faa4', emoji: '🪤', category: 'ㄨ 結合韻' },
  { id: 'ex-37', phrase: '做手工的做', targetChar: '做', initial: 'ㄗ', combined: ['ㄨ', 'ㄛ'], tone: 'ˋ', twemojiCode: '2702', emoji: '✂️', category: 'ㄨ 結合韻' },
  { id: 'ex-38', phrase: '對與錯的錯', targetChar: '錯', initial: 'ㄘ', combined: ['ㄨ', 'ㄛ'], tone: 'ˋ', twemojiCode: '274c', emoji: '❌', category: 'ㄨ 結合韻' },
  { id: 'ex-39', phrase: '帥氣的帥', targetChar: '帥', initial: 'ㄕ', combined: ['ㄨ', 'ㄞ'], tone: 'ˋ', twemojiCode: '1f60e', emoji: '😎', category: 'ㄨ 結合韻' },
  { id: 'ex-40', phrase: '甩甩手的甩', targetChar: '甩', initial: 'ㄕ', combined: ['ㄨ', 'ㄞ'], tone: 'ˇ', twemojiCode: '1f44b', emoji: '👋', category: 'ㄨ 結合韻' },
  { id: 'ex-41', phrase: '追趕跑的追', targetChar: '追', initial: 'ㄓ', combined: ['ㄨ', 'ㄟ'], tone: '', twemojiCode: '1f3c3', emoji: '🏃', category: 'ㄨ 結合韻' },
  { id: 'ex-42', phrase: '脆脆餅的脆', targetChar: '脆', initial: 'ㄘ', combined: ['ㄨ', 'ㄟ'], tone: 'ˋ', twemojiCode: '1f968', emoji: '🥨', category: 'ㄨ 結合韻' },
  { id: 'ex-43', phrase: '幾歲的歲', targetChar: '歲', initial: 'ㄙ', combined: ['ㄨ', 'ㄟ'], tone: 'ˋ', twemojiCode: '1f382', emoji: '🎂', category: 'ㄨ 結合韻' },
  { id: 'ex-44', phrase: '開會的會', targetChar: '會', initial: 'ㄏ', combined: ['ㄨ', 'ㄟ'], tone: 'ˋ', twemojiCode: '1f465', emoji: '👥', category: 'ㄨ 結合韻' },
  { id: 'ex-45', phrase: '換衣服的換', targetChar: '換', initial: 'ㄏ', combined: ['ㄨ', 'ㄢ'], tone: 'ˋ', twemojiCode: '1f455', emoji: '👕', category: 'ㄨ 結合韻' },
  { id: 'ex-46', phrase: '端湯圓的端', targetChar: '端', initial: 'ㄉ', combined: ['ㄨ', 'ㄢ'], tone: '', twemojiCode: '1f35c', emoji: '🍜', category: 'ㄨ 結合韻' },
  { id: 'ex-47', phrase: '大飯糰的糰', targetChar: '糰', initial: 'ㄊ', combined: ['ㄨ', 'ㄢ'], tone: 'ˊ', twemojiCode: '1f359', emoji: '🍙', category: 'ㄨ 結合韻' },
  { id: 'ex-48', phrase: '轉圈圈的轉', targetChar: '轉', initial: 'ㄓ', combined: ['ㄨ', 'ㄢ'], tone: 'ˇ', twemojiCode: '1f504', emoji: '🔄', category: 'ㄨ 結合韻' },
  { id: 'ex-49', phrase: '算數學的算', targetChar: '算', initial: 'ㄙ', combined: ['ㄨ', 'ㄢ'], tone: 'ˋ', twemojiCode: '1f9ee', emoji: '🧮', category: 'ㄨ 結合韻' },
  { id: 'ex-50', phrase: '鑽石閃的鑽', targetChar: '鑽', initial: 'ㄗ', combined: ['ㄨ', 'ㄢ'], tone: '', twemojiCode: '1f48e', emoji: '💎', category: 'ㄨ 結合韻' },
  { id: 'ex-51', phrase: '想睡睏的睏', targetChar: '睏', initial: 'ㄎ', combined: ['ㄨ', 'ㄣ'], tone: 'ˋ', twemojiCode: '1f971', emoji: '🥱', category: 'ㄨ 結合韻' },
  { id: 'ex-52', phrase: '蹲下來的蹲', targetChar: '蹲', initial: 'ㄉ', combined: ['ㄨ', 'ㄣ'], tone: '', twemojiCode: '1f9ce', emoji: '🧎', category: 'ㄨ 結合韻' },
  { id: 'ex-53', phrase: '滑順的順', targetChar: '順', initial: 'ㄕ', combined: ['ㄨ', 'ㄣ'], tone: 'ˋ', twemojiCode: '1f44c', emoji: '👌', category: 'ㄨ 結合韻' },
  { id: 'ex-54', phrase: '小村莊的村', targetChar: '村', initial: 'ㄘ', combined: ['ㄨ', 'ㄣ'], tone: '', twemojiCode: '1f3d8', emoji: '🏘️', category: 'ㄨ 結合韻' },
  { id: 'ex-55', phrase: '存撲滿的存', targetChar: '存', initial: 'ㄘ', combined: ['ㄨ', 'ㄣ'], tone: 'ˊ', twemojiCode: '1f437', emoji: '🐷', category: 'ㄨ 結合韻' },
  { id: 'ex-56', phrase: '忘記了的忘', targetChar: '忘', initial: '', combined: ['ㄨ', 'ㄤ'], tone: 'ˋ', twemojiCode: '1f926', emoji: '🤦', category: 'ㄨ 結合韻' },
  { id: 'ex-57', phrase: '看遠方的望', targetChar: '望', initial: '', combined: ['ㄨ', 'ㄤ'], tone: 'ˋ', twemojiCode: '1f52d', emoji: '🔭', category: 'ㄨ 結合韻' },
  { id: 'ex-58', phrase: '裝東西的裝', targetChar: '裝', initial: 'ㄓ', combined: ['ㄨ', 'ㄤ'], tone: '', twemojiCode: '1f392', emoji: '🎒', category: 'ㄨ 結合韻' },
  { id: 'ex-59', phrase: '碰撞到的撞', targetChar: '撞', initial: 'ㄓ', combined: ['ㄨ', 'ㄤ'], tone: 'ˋ', twemojiCode: '1f4a5', emoji: '💥', category: 'ㄨ 結合韻' },
  { id: 'ex-60', phrase: '好涼爽的爽', targetChar: '爽', initial: 'ㄕ', combined: ['ㄨ', 'ㄤ'], tone: 'ˇ', twemojiCode: '1f349', emoji: '🍉', category: 'ㄨ 結合韻' },
  { id: 'ex-61', phrase: '去公園的公', targetChar: '公', initial: 'ㄍ', combined: ['ㄨ', 'ㄥ'], tone: '', twemojiCode: '1f3de', emoji: '🏞️', category: 'ㄨ 結合韻' },
  { id: 'ex-62', phrase: '天空空的空', targetChar: '空', initial: 'ㄎ', combined: ['ㄨ', 'ㄥ'], tone: '', twemojiCode: '1f324', emoji: '🌤️', category: 'ㄨ 結合韻' },
  { id: 'ex-63', phrase: '小山洞的洞', targetChar: '洞', initial: 'ㄉ', combined: ['ㄨ', 'ㄥ'], tone: 'ˋ', twemojiCode: '1f573', emoji: '🕳️', category: 'ㄨ 結合韻' },
  { id: 'ex-64', phrase: '動一動的動', targetChar: '動', initial: 'ㄉ', combined: ['ㄨ', 'ㄥ'], tone: 'ˋ', twemojiCode: '1f938', emoji: '🤸', category: 'ㄨ 結合韻' },
  { id: 'ex-65', phrase: '東方升起的東', targetChar: '東', initial: 'ㄉ', combined: ['ㄨ', 'ㄥ'], tone: '', twemojiCode: '1f305', emoji: '🌅', category: 'ㄨ 結合韻' },
  { id: 'ex-66', phrase: '送禮物的送', targetChar: '送', initial: 'ㄙ', combined: ['ㄨ', 'ㄥ'], tone: 'ˋ', twemojiCode: '1f381', emoji: '🎁', category: 'ㄨ 結合韻' },
  { id: 'ex-67', phrase: '勇敢的勇', targetChar: '勇', initial: '', combined: ['ㄩ', 'ㄥ'], tone: 'ˇ', twemojiCode: '1f981', emoji: '🦁', category: 'ㄩ 結合韻' },
  { id: 'ex-68', phrase: '小提琴的琴', targetChar: '琴', initial: 'ㄑ', combined: ['ㄧ', 'ㄣ'], tone: 'ˊ', twemojiCode: '1f3bb', emoji: '🎻', category: 'ㄧ 結合韻' },
  { id: 'ex-69', phrase: '好朋友的友', targetChar: '友', initial: '', combined: ['ㄧ', 'ㄡ'], tone: 'ˇ', twemojiCode: '1f91d', emoji: '🤝', category: 'ㄧ 結合韻' },
  { id: 'ex-70', phrase: '大鯨魚的鯨', targetChar: '鯨', initial: 'ㄐ', combined: ['ㄧ', 'ㄥ'], tone: '', twemojiCode: '1f433', emoji: '🐳', category: 'ㄧ 結合韻' },
  { id: 'ex-71', phrase: '企鵝滑的滑', targetChar: '滑', initial: 'ㄏ', combined: ['ㄨ', 'ㄚ'], tone: 'ˊ', twemojiCode: '1f427', emoji: '🐧', category: 'ㄨ 結合韻' },
  { id: 'ex-72', phrase: '小蜜蜂採的花', targetChar: '花', initial: 'ㄏ', combined: ['ㄨ', 'ㄚ'], tone: '', twemojiCode: '1f33a', emoji: '🌺', category: 'ㄨ 結合韻' }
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
