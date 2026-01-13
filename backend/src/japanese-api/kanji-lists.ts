/**
 * Comprehensive Kanji Lists for JLPT N5
 * ~100-120 kanji cơ bản nhất
 */

export interface KanjiData {
  character: string;
  meaning: string;
  meaningVi: string;
  onYomi?: string;
  kunYomi?: string;
  strokeCount: number;
  grade?: number;
  examples?: string[];
}

export const N5_KANJI_LIST: KanjiData[] = [
  // Numbers & Basic
  { character: '一', meaning: 'one', meaningVi: 'một', onYomi: 'イチ, イツ', kunYomi: 'ひと', strokeCount: 1, grade: 1, examples: ['一つ', '一人', '一日'] },
  { character: '二', meaning: 'two', meaningVi: 'hai', onYomi: 'ニ', kunYomi: 'ふた', strokeCount: 2, grade: 1, examples: ['二つ', '二人', '二月'] },
  { character: '三', meaning: 'three', meaningVi: 'ba', onYomi: 'サン', kunYomi: 'みっ', strokeCount: 3, grade: 1, examples: ['三つ', '三人', '三月'] },
  { character: '四', meaning: 'four', meaningVi: 'bốn', onYomi: 'シ', kunYomi: 'よん, よっ', strokeCount: 5, grade: 1, examples: ['四つ', '四人', '四月'] },
  { character: '五', meaning: 'five', meaningVi: 'năm', onYomi: 'ゴ', kunYomi: 'いつ', strokeCount: 4, grade: 1, examples: ['五つ', '五人', '五月'] },
  { character: '六', meaning: 'six', meaningVi: 'sáu', onYomi: 'ロク', kunYomi: 'むっ, むい', strokeCount: 4, grade: 1, examples: ['六つ', '六人', '六月'] },
  { character: '七', meaning: 'seven', meaningVi: 'bảy', onYomi: 'シチ', kunYomi: 'なな, なっ', strokeCount: 2, grade: 1, examples: ['七つ', '七人', '七月'] },
  { character: '八', meaning: 'eight', meaningVi: 'tám', onYomi: 'ハチ', kunYomi: 'やっ, や', strokeCount: 2, grade: 1, examples: ['八つ', '八人', '八月'] },
  { character: '九', meaning: 'nine', meaningVi: 'chín', onYomi: 'キュウ, ク', kunYomi: 'ここの', strokeCount: 2, grade: 1, examples: ['九つ', '九人', '九月'] },
  { character: '十', meaning: 'ten', meaningVi: 'mười', onYomi: 'ジュウ, ジッ', kunYomi: 'とお', strokeCount: 2, grade: 1, examples: ['十', '十日', '十月'] },
  { character: '百', meaning: 'hundred', meaningVi: 'trăm', onYomi: 'ヒャク', strokeCount: 6, grade: 1, examples: ['百', '三百', '百円'] },
  { character: '千', meaning: 'thousand', meaningVi: 'nghìn', onYomi: 'セン', kunYomi: 'ち', strokeCount: 3, grade: 1, examples: ['千', '三千', '千円'] },
  { character: '万', meaning: 'ten thousand', meaningVi: 'vạn', onYomi: 'マン, バン', strokeCount: 3, grade: 2, examples: ['一万', '百万', '万円'] },

  // Time & Calendar
  { character: '日', meaning: 'day, sun', meaningVi: 'ngày, mặt trời', onYomi: 'ニチ, ジツ', kunYomi: 'ひ, か', strokeCount: 4, grade: 1, examples: ['日', '今日', '日本'] },
  { character: '月', meaning: 'month, moon', meaningVi: 'tháng, mặt trăng', onYomi: 'ゲツ, ガツ', kunYomi: 'つき', strokeCount: 4, grade: 1, examples: ['月', '一月', '月曜日'] },
  { character: '火', meaning: 'fire', meaningVi: 'lửa', onYomi: 'カ', kunYomi: 'ひ', strokeCount: 4, grade: 1, examples: ['火', '火曜日', '火事'] },
  { character: '水', meaning: 'water', meaningVi: 'nước', onYomi: 'スイ', kunYomi: 'みず', strokeCount: 4, grade: 1, examples: ['水', '水曜日', '水着'] },
  { character: '木', meaning: 'tree, wood', meaningVi: 'cây, gỗ', onYomi: 'ボク, モク', kunYomi: 'き, こ', strokeCount: 4, grade: 1, examples: ['木', '木曜日', '木造'] },
  { character: '金', meaning: 'gold, money', meaningVi: 'vàng, tiền', onYomi: 'キン, コン', kunYomi: 'かね', strokeCount: 8, grade: 1, examples: ['金', '金曜日', 'お金'] },
  { character: '土', meaning: 'earth, soil', meaningVi: 'đất', onYomi: 'ド, ト', kunYomi: 'つち', strokeCount: 3, grade: 1, examples: ['土', '土曜日', '土地'] },
  { character: '年', meaning: 'year', meaningVi: 'năm', onYomi: 'ネン', kunYomi: 'とし', strokeCount: 6, grade: 1, examples: ['年', '今年', '来年'] },
  { character: '時', meaning: 'time, hour', meaningVi: 'thời gian, giờ', onYomi: 'ジ', kunYomi: 'とき', strokeCount: 10, grade: 2, examples: ['時', '時間', '今時'] },
  { character: '分', meaning: 'minute, part', meaningVi: 'phút, phần', onYomi: 'ブン, フン', kunYomi: 'わ', strokeCount: 4, grade: 2, examples: ['分', '五分', '分かる'] },
  { character: '今', meaning: 'now', meaningVi: 'bây giờ', onYomi: 'コン, キン', kunYomi: 'いま', strokeCount: 4, grade: 2, examples: ['今', '今日', '今週'] },
  { character: '先', meaning: 'previous, ahead', meaningVi: 'trước, phía trước', onYomi: 'セン', kunYomi: 'さき', strokeCount: 6, grade: 1, examples: ['先', '先週', '先生'] },
  { character: '来', meaning: 'come, next', meaningVi: 'đến, tiếp theo', onYomi: 'ライ', kunYomi: 'く', strokeCount: 7, grade: 2, examples: ['来る', '来週', '来年'] },

  // People & Family
  { character: '人', meaning: 'person', meaningVi: 'người', onYomi: 'ジン, ニン', kunYomi: 'ひと', strokeCount: 2, grade: 1, examples: ['人', '日本人', '一人'] },
  { character: '男', meaning: 'man, male', meaningVi: 'nam, đàn ông', onYomi: 'ダン, ナン', kunYomi: 'おとこ', strokeCount: 7, grade: 1, examples: ['男', '男の人', '男性'] },
  { character: '女', meaning: 'woman, female', meaningVi: 'nữ, phụ nữ', onYomi: 'ジョ, ニョ', kunYomi: 'おんな', strokeCount: 3, grade: 1, examples: ['女', '女の人', '女性'] },
  { character: '子', meaning: 'child', meaningVi: 'con, trẻ em', onYomi: 'シ, ス', kunYomi: 'こ', strokeCount: 3, grade: 1, examples: ['子', '子供', '女子'] },
  { character: '父', meaning: 'father', meaningVi: 'cha', onYomi: 'フ', kunYomi: 'ちち', strokeCount: 4, grade: 2, examples: ['父', 'お父さん', '父親'] },
  { character: '母', meaning: 'mother', meaningVi: 'mẹ', onYomi: 'ボ', kunYomi: 'はは', strokeCount: 5, grade: 2, examples: ['母', 'お母さん', '母親'] },
  { character: '友', meaning: 'friend', meaningVi: 'bạn', onYomi: 'ユウ', kunYomi: 'とも', strokeCount: 4, grade: 2, examples: ['友達', '友人', '親友'] },
  { character: '学', meaning: 'study, learn', meaningVi: 'học', onYomi: 'ガク', kunYomi: 'まな', strokeCount: 8, grade: 1, examples: ['学ぶ', '学校', '学生'] },
  { character: '生', meaning: 'life, birth', meaningVi: 'sống, sinh', onYomi: 'セイ, ショウ', kunYomi: 'い, なま', strokeCount: 5, grade: 1, examples: ['生まれる', '学生', '生活'] },
  { character: '先', meaning: 'previous, ahead', meaningVi: 'trước, phía trước', onYomi: 'セン', kunYomi: 'さき', strokeCount: 6, grade: 1, examples: ['先', '先週', '先生'] },

  // Body & Health
  { character: '目', meaning: 'eye', meaningVi: 'mắt', onYomi: 'モク, ボク', kunYomi: 'め', strokeCount: 5, grade: 1, examples: ['目', '目玉', '目的'] },
  { character: '耳', meaning: 'ear', meaningVi: 'tai', onYomi: 'ジ', kunYomi: 'みみ', strokeCount: 6, grade: 1, examples: ['耳', '耳元', '聞く'] },
  { character: '口', meaning: 'mouth', meaningVi: 'miệng', onYomi: 'コウ, ク', kunYomi: 'くち', strokeCount: 3, grade: 1, examples: ['口', '入口', '出口'] },
  { character: '手', meaning: 'hand', meaningVi: 'tay', onYomi: 'シュ', kunYomi: 'て', strokeCount: 4, grade: 1, examples: ['手', '手紙', '下手'] },
  { character: '足', meaning: 'foot, leg', meaningVi: 'chân', onYomi: 'ソク', kunYomi: 'あし, た', strokeCount: 7, grade: 1, examples: ['足', '足元', '足りる'] },
  { character: '体', meaning: 'body', meaningVi: 'cơ thể', onYomi: 'タイ, テイ', kunYomi: 'からだ', strokeCount: 7, grade: 2, examples: ['体', '身体', '体育'] },
  { character: '気', meaning: 'spirit, energy', meaningVi: 'khí, năng lượng', onYomi: 'キ, ケ', kunYomi: 'き', strokeCount: 6, grade: 1, examples: ['気', '元気', '天気'] },

  // Nature & Environment
  { character: '山', meaning: 'mountain', meaningVi: 'núi', onYomi: 'サン, ザン', kunYomi: 'やま', strokeCount: 3, grade: 1, examples: ['山', '火山', '山田'] },
  { character: '川', meaning: 'river', meaningVi: 'sông', onYomi: 'セン', kunYomi: 'かわ', strokeCount: 3, grade: 1, examples: ['川', '山川', '小川'] },
  { character: '田', meaning: 'rice field', meaningVi: 'ruộng lúa', onYomi: 'デン', kunYomi: 'た', strokeCount: 5, grade: 1, examples: ['田', '田舎', '水田'] },
  { character: '花', meaning: 'flower', meaningVi: 'hoa', onYomi: 'カ', kunYomi: 'はな', strokeCount: 7, grade: 1, examples: ['花', '花見', '花火'] },
  { character: '草', meaning: 'grass', meaningVi: 'cỏ', onYomi: 'ソウ', kunYomi: 'くさ', strokeCount: 9, grade: 1, examples: ['草', '雑草', '草花'] },
  { character: '空', meaning: 'sky, empty', meaningVi: 'bầu trời, trống', onYomi: 'クウ', kunYomi: 'そら, あ', strokeCount: 8, grade: 1, examples: ['空', '空気', '空く'] },
  { character: '天', meaning: 'heaven, sky', meaningVi: 'thiên đường, trời', onYomi: 'テン', kunYomi: 'あま', strokeCount: 4, grade: 1, examples: ['天', '天気', '天国'] },
  { character: '雨', meaning: 'rain', meaningVi: 'mưa', onYomi: 'ウ', kunYomi: 'あめ, あま', strokeCount: 8, grade: 1, examples: ['雨', '雨天', '大雨'] },
  { character: '雪', meaning: 'snow', meaningVi: 'tuyết', onYomi: 'セツ', kunYomi: 'ゆき', strokeCount: 11, grade: 2, examples: ['雪', '雪国', '大雪'] },

  // Food & Drink
  { character: '米', meaning: 'rice', meaningVi: 'gạo', onYomi: 'ベイ, マイ', kunYomi: 'こめ', strokeCount: 6, grade: 2, examples: ['米', '米国', '白米'] },
  { character: '魚', meaning: 'fish', meaningVi: 'cá', onYomi: 'ギョ', kunYomi: 'さかな, うお', strokeCount: 11, grade: 2, examples: ['魚', '魚屋', '金魚'] },
  { character: '肉', meaning: 'meat', meaningVi: 'thịt', onYomi: 'ニク', kunYomi: 'しし', strokeCount: 6, grade: 2, examples: ['肉', '牛肉', '肉屋'] },
  { character: '茶', meaning: 'tea', meaningVi: 'trà', onYomi: 'チャ, サ', kunYomi: 'ちゃ', strokeCount: 9, grade: 2, examples: ['茶', 'お茶', '茶色'] },
  { character: '酒', meaning: 'alcohol, sake', meaningVi: 'rượu', onYomi: 'シュ', kunYomi: 'さけ', strokeCount: 10, grade: 3, examples: ['酒', 'お酒', '日本酒'] },

  // Places & Buildings
  { character: '家', meaning: 'house, home', meaningVi: 'nhà', onYomi: 'カ, ケ', kunYomi: 'いえ, や', strokeCount: 10, grade: 2, examples: ['家', '家族', '家事'] },
  { character: '店', meaning: 'shop, store', meaningVi: 'cửa hàng', onYomi: 'テン', kunYomi: 'みせ', strokeCount: 8, grade: 2, examples: ['店', '店員', '本店'] },
  { character: '校', meaning: 'school', meaningVi: 'trường học', onYomi: 'コウ', kunYomi: 'こう', strokeCount: 10, grade: 1, examples: ['学校', '校長', '校舎'] },
  { character: '駅', meaning: 'station', meaningVi: 'ga', onYomi: 'エキ', kunYomi: 'えき', strokeCount: 14, grade: 3, examples: ['駅', '駅前', '新駅'] },
  { character: '国', meaning: 'country', meaningVi: 'quốc gia', onYomi: 'コク', kunYomi: 'くに', strokeCount: 8, grade: 2, examples: ['国', '中国', '外国'] },
  { character: '本', meaning: 'book, origin', meaningVi: 'sách, gốc', onYomi: 'ホン', kunYomi: 'もと', strokeCount: 5, grade: 1, examples: ['本', '日本', '本屋'] },
  { character: '語', meaning: 'language, word', meaningVi: 'ngôn ngữ, từ', onYomi: 'ゴ', kunYomi: 'かた', strokeCount: 14, grade: 2, examples: ['語', '日本語', '英語'] },

  // Actions & Verbs
  { character: '行', meaning: 'go', meaningVi: 'đi', onYomi: 'コウ, ギョウ', kunYomi: 'い, ゆ, おこな', strokeCount: 6, grade: 2, examples: ['行く', '銀行', '行う'] },
  { character: '来', meaning: 'come', meaningVi: 'đến', onYomi: 'ライ', kunYomi: 'く', strokeCount: 7, grade: 2, examples: ['来る', '来週', '来年'] },
  { character: '見', meaning: 'see, look', meaningVi: 'nhìn, xem', onYomi: 'ケン', kunYomi: 'み', strokeCount: 7, grade: 1, examples: ['見る', '見学', '見本'] },
  { character: '聞', meaning: 'hear, listen', meaningVi: 'nghe', onYomi: 'ブン, モン', kunYomi: 'き', strokeCount: 14, grade: 2, examples: ['聞く', '新聞', '聞こえる'] },
  { character: '話', meaning: 'speak, talk', meaningVi: 'nói, nói chuyện', onYomi: 'ワ', kunYomi: 'はな', strokeCount: 13, grade: 2, examples: ['話す', '会話', '電話'] },
  { character: '読', meaning: 'read', meaningVi: 'đọc', onYomi: 'ドク, トク, トウ', kunYomi: 'よ', strokeCount: 14, grade: 2, examples: ['読む', '読書', '読者'] },
  { character: '書', meaning: 'write', meaningVi: 'viết', onYomi: 'ショ', kunYomi: 'か', strokeCount: 10, grade: 2, examples: ['書く', '手紙', '書店'] },
  { character: '食', meaning: 'eat, food', meaningVi: 'ăn, thức ăn', onYomi: 'ショク, ジキ', kunYomi: 'た, く', strokeCount: 9, grade: 2, examples: ['食べる', '食事', '食堂'] },
  { character: '飲', meaning: 'drink', meaningVi: 'uống', onYomi: 'イン', kunYomi: 'の', strokeCount: 12, grade: 3, examples: ['飲む', '飲み物', '飲酒'] },
  { character: '買', meaning: 'buy', meaningVi: 'mua', onYomi: 'バイ', kunYomi: 'か', strokeCount: 12, grade: 2, examples: ['買う', '買い物', '売買'] },
  { character: '売', meaning: 'sell', meaningVi: 'bán', onYomi: 'バイ', kunYomi: 'う', strokeCount: 7, grade: 2, examples: ['売る', '売店', '売買'] },
  { character: '会', meaning: 'meet, meeting', meaningVi: 'gặp, cuộc họp', onYomi: 'カイ, エ', kunYomi: 'あ', strokeCount: 6, grade: 2, examples: ['会う', '会話', '会議'] },
  { character: '出', meaning: 'go out, exit', meaningVi: 'ra, xuất', onYomi: 'シュツ, スイ', kunYomi: 'で, だ', strokeCount: 5, grade: 1, examples: ['出る', '出口', '出発'] },
  { character: '入', meaning: 'enter, put in', meaningVi: 'vào, nhập', onYomi: 'ニュウ', kunYomi: 'い, はい', strokeCount: 2, grade: 1, examples: ['入る', '入口', '入学'] },
  { character: '立', meaning: 'stand', meaningVi: 'đứng', onYomi: 'リツ, リュウ', kunYomi: 'た', strokeCount: 5, grade: 1, examples: ['立つ', '立場', '独立'] },
  { character: '休', meaning: 'rest, holiday', meaningVi: 'nghỉ', onYomi: 'キュウ', kunYomi: 'やす', strokeCount: 6, grade: 1, examples: ['休む', '休日', '休憩'] },
  { character: '働', meaning: 'work', meaningVi: 'làm việc', onYomi: 'ドウ', kunYomi: 'はたら', strokeCount: 13, grade: 4, examples: ['働く', '労働', '働き'] },
  { character: '帰', meaning: 'return, go back', meaningVi: 'về, quay lại', onYomi: 'キ', kunYomi: 'かえ', strokeCount: 10, grade: 2, examples: ['帰る', '帰国', '帰宅'] },
  { character: '起', meaning: 'wake up, get up', meaningVi: 'thức dậy', onYomi: 'キ', kunYomi: 'お', strokeCount: 10, grade: 3, examples: ['起きる', '起床', '起こす'] },
  { character: '寝', meaning: 'sleep, lie down', meaningVi: 'ngủ, nằm', onYomi: 'シン', kunYomi: 'ね', strokeCount: 12, grade: 3, examples: ['寝る', '寝室', '就寝'] },

  // Adjectives & Descriptions
  { character: '大', meaning: 'big, large', meaningVi: 'lớn', onYomi: 'ダイ, タイ', kunYomi: 'おお', strokeCount: 3, grade: 1, examples: ['大きい', '大学', '大変'] },
  { character: '小', meaning: 'small, little', meaningVi: 'nhỏ', onYomi: 'ショウ', kunYomi: 'ちい, こ', strokeCount: 3, grade: 1, examples: ['小さい', '小学校', '小川'] },
  { character: '新', meaning: 'new', meaningVi: 'mới', onYomi: 'シン', kunYomi: 'あたら, あら', strokeCount: 13, grade: 2, examples: ['新しい', '新聞', '新年'] },
  { character: '古', meaning: 'old', meaningVi: 'cũ', onYomi: 'コ', kunYomi: 'ふる', strokeCount: 5, grade: 2, examples: ['古い', '古代', '古本'] },
  { character: '好', meaning: 'like, good', meaningVi: 'thích, tốt', onYomi: 'コウ', kunYomi: 'す, この', strokeCount: 6, grade: 4, examples: ['好き', '好意', '好む'] },
  { character: '悪', meaning: 'bad, evil', meaningVi: 'xấu, ác', onYomi: 'アク, オ', kunYomi: 'わる', strokeCount: 11, grade: 3, examples: ['悪い', '悪化', '悪意'] },
  { character: '高', meaning: 'high, expensive', meaningVi: 'cao, đắt', onYomi: 'コウ', kunYomi: 'たか', strokeCount: 10, grade: 2, examples: ['高い', '高校', '高さ'] },
  { character: '低', meaning: 'low', meaningVi: 'thấp', onYomi: 'テイ', kunYomi: 'ひく', strokeCount: 7, grade: 4, examples: ['低い', '低価', '低地'] },
  { character: '長', meaning: 'long, leader', meaningVi: 'dài, trưởng', onYomi: 'チョウ', kunYomi: 'なが', strokeCount: 8, grade: 2, examples: ['長い', '校長', '長さ'] },
  { character: '短', meaning: 'short', meaningVi: 'ngắn', onYomi: 'タン', kunYomi: 'みじか', strokeCount: 12, grade: 3, examples: ['短い', '短所', '短時間'] },
  { character: '多', meaning: 'many, much', meaningVi: 'nhiều', onYomi: 'タ', kunYomi: 'おお', strokeCount: 6, grade: 2, examples: ['多い', '多分', '多数'] },
  { character: '少', meaning: 'few, little', meaningVi: 'ít', onYomi: 'ショウ', kunYomi: 'すく, すこ', strokeCount: 4, grade: 2, examples: ['少ない', '少数', '少し'] },
  { character: '早', meaning: 'early, fast', meaningVi: 'sớm, nhanh', onYomi: 'ソウ, サッ', kunYomi: 'はや', strokeCount: 6, grade: 1, examples: ['早い', '早朝', '早速'] },
  { character: '遅', meaning: 'late, slow', meaningVi: 'muộn, chậm', onYomi: 'チ', kunYomi: 'おそ', strokeCount: 12, grade: 3, examples: ['遅い', '遅刻', '遅れる'] },
  { character: '白', meaning: 'white', meaningVi: 'trắng', onYomi: 'ハク, ビャク', kunYomi: 'しろ, しら', strokeCount: 5, grade: 1, examples: ['白い', '白米', '白色'] },
  { character: '黒', meaning: 'black', meaningVi: 'đen', onYomi: 'コク', kunYomi: 'くろ', strokeCount: 11, grade: 2, examples: ['黒い', '黒板', '黒色'] },
  { character: '赤', meaning: 'red', meaningVi: 'đỏ', onYomi: 'セキ, シャク', kunYomi: 'あか', strokeCount: 7, grade: 1, examples: ['赤い', '赤ちゃん', '赤色'] },
  { character: '青', meaning: 'blue, green', meaningVi: 'xanh', onYomi: 'セイ, ショウ', kunYomi: 'あお', strokeCount: 8, grade: 1, examples: ['青い', '青年', '青色'] },

  // Other Common Kanji
  { character: '名', meaning: 'name', meaningVi: 'tên', onYomi: 'メイ, ミョウ', kunYomi: 'な', strokeCount: 6, grade: 1, examples: ['名前', '名字', '有名'] },
  { character: '前', meaning: 'before, front', meaningVi: 'trước, phía trước', onYomi: 'ゼン', kunYomi: 'まえ', strokeCount: 9, grade: 2, examples: ['前', '前日', '前後'] },
  { character: '後', meaning: 'after, behind', meaningVi: 'sau, phía sau', onYomi: 'ゴ, コウ', kunYomi: 'あと, うし, のち', strokeCount: 9, grade: 2, examples: ['後', '後ろ', '後日'] },
  { character: '上', meaning: 'up, above', meaningVi: 'lên, trên', onYomi: 'ジョウ, ショウ', kunYomi: 'うえ, あ, のぼ', strokeCount: 3, grade: 1, examples: ['上', '上手', '上がる'] },
  { character: '下', meaning: 'down, below', meaningVi: 'xuống, dưới', onYomi: 'カ, ゲ', kunYomi: 'した, しも, さ, くだ', strokeCount: 3, grade: 1, examples: ['下', '下手', '下がる'] },
  { character: '中', meaning: 'middle, inside', meaningVi: 'giữa, trong', onYomi: 'チュウ', kunYomi: 'なか', strokeCount: 4, grade: 1, examples: ['中', '中国', '中間'] },
  { character: '外', meaning: 'outside', meaningVi: 'ngoài', onYomi: 'ガイ, ゲ', kunYomi: 'そと, はず, ほか', strokeCount: 5, grade: 2, examples: ['外', '外国', '外出'] },
  { character: '右', meaning: 'right', meaningVi: 'phải', onYomi: 'ウ, ユウ', kunYomi: 'みぎ', strokeCount: 5, grade: 1, examples: ['右', '右側', '左右'] },
  { character: '左', meaning: 'left', meaningVi: 'trái', onYomi: 'サ, シャ', kunYomi: 'ひだり', strokeCount: 5, grade: 1, examples: ['左', '左側', '左右'] },
  { character: '東', meaning: 'east', meaningVi: 'đông', onYomi: 'トウ', kunYomi: 'ひがし', strokeCount: 8, grade: 2, examples: ['東', '東京', '東部'] },
  { character: '西', meaning: 'west', meaningVi: 'tây', onYomi: 'セイ, サイ', kunYomi: 'にし', strokeCount: 6, grade: 2, examples: ['西', '西側', '関西'] },
  { character: '南', meaning: 'south', meaningVi: 'nam', onYomi: 'ナン, ナ', kunYomi: 'みなみ', strokeCount: 9, grade: 2, examples: ['南', '南側', '南国'] },
  { character: '北', meaning: 'north', meaningVi: 'bắc', onYomi: 'ホク', kunYomi: 'きた', strokeCount: 5, grade: 2, examples: ['北', '北側', '北海道'] },
  { character: '電', meaning: 'electricity', meaningVi: 'điện', onYomi: 'デン', kunYomi: 'でん', strokeCount: 13, grade: 2, examples: ['電車', '電気', '電話'] },
  { character: '車', meaning: 'car, vehicle', meaningVi: 'xe', onYomi: 'シャ', kunYomi: 'くるま', strokeCount: 7, grade: 1, examples: ['車', '電車', '自動車'] },
  { character: '道', meaning: 'road, way', meaningVi: 'đường, cách', onYomi: 'ドウ, トウ', kunYomi: 'みち', strokeCount: 12, grade: 2, examples: ['道', '道路', '道場'] },
  { character: '門', meaning: 'gate', meaningVi: 'cổng', onYomi: 'モン', kunYomi: 'かど', strokeCount: 8, grade: 2, examples: ['門', '正門', '門前'] },
];

export const N4_KANJI_LIST: KanjiData[] = [
  // N4 Kanji Samples
  { character: '漢', meaning: 'China, Sino-', meaningVi: 'Hán', onYomi: 'カン', strokeCount: 13, grade: 3, examples: ['漢字', '漢方薬'] },
  { character: '字', meaning: 'character, letter', meaningVi: 'tự, chữ', onYomi: 'ジ', kunYomi: 'あざ', strokeCount: 6, grade: 1, examples: ['文字', '漢字', '数字'] },
  { character: '文', meaning: 'sentence, literature', meaningVi: 'văn', onYomi: 'ブン, モン', kunYomi: 'ふみ', strokeCount: 4, grade: 1, examples: ['文学', '作文', '文字'] },
  { character: '英', meaning: 'England, excellent', meaningVi: 'Anh', onYomi: 'エイ', strokeCount: 8, grade: 4, examples: ['英語', '英国', '英雄'] },
  { character: '質', meaning: 'quality, matter', meaningVi: 'chất', onYomi: 'シツ, シチ, チ', strokeCount: 15, grade: 5, examples: ['質問', '品質', '質屋'] },
  { character: '問', meaning: 'question', meaningVi: 'vấn', onYomi: 'モン', kunYomi: 'と', strokeCount: 11, grade: 3, examples: ['問題', '質問', '問う'] },
  { character: '説', meaning: 'explain, theory', meaningVi: 'thuyết', onYomi: 'セツ, ゼイ', kunYomi: 'と', strokeCount: 14, grade: 4, examples: ['説明', '小説', '説得'] },
  { character: '明', meaning: 'bright, clear', meaningVi: 'minh, sáng', onYomi: 'メイ, ミョウ', kunYomi: 'あか, あ, く', strokeCount: 8, grade: 2, examples: ['明るい', '明日', '説明'] },
  { character: '暗', meaning: 'dark', meaningVi: 'ám, tối', onYomi: 'アン', kunYomi: 'くら', strokeCount: 13, grade: 3, examples: ['暗い', '暗記', '暗号'] },
  { character: '遠', meaning: 'far', meaningVi: 'viễn, xa', onYomi: 'エン, オン', kunYomi: 'とお', strokeCount: 13, grade: 2, examples: ['遠い', '遠足', '永遠'] },
  { character: '近', meaning: 'near', meaningVi: 'cận, gần', onYomi: 'キン', kunYomi: 'ちか', strokeCount: 7, grade: 2, examples: ['近い', '最近', '近所'] },
  { character: '者', meaning: 'person', meaningVi: 'giả, người', onYomi: 'シャ', kunYomi: 'もの', strokeCount: 8, grade: 3, examples: ['作者', '医者', '若者'] },
  { character: '重', meaning: 'heavy', meaningVi: 'trọng, nặng', onYomi: 'ジュウ, チョウ', kunYomi: 'おも, かさ', strokeCount: 9, grade: 3, examples: ['重い', '体重', '貴重'] },
  { character: '軽', meaning: 'light', meaningVi: 'khinh, nhẹ', onYomi: 'ケイ', kunYomi: 'かる', strokeCount: 12, grade: 3, examples: ['軽い', '軽食', '気軽'] },
  { character: '広', meaning: 'wide', meaningVi: 'quảng, rộng', onYomi: 'コウ', kunYomi: 'ひろ', strokeCount: 5, grade: 2, examples: ['広い', '広告', '広場'] },
  { character: '多', meaning: 'many', meaningVi: 'đa, nhiều', onYomi: 'タ', kunYomi: 'おお', strokeCount: 6, grade: 2, examples: ['多い', '多分', '多数'] },
  { character: '少', meaning: 'few', meaningVi: 'thiểu, ít', onYomi: 'ショウ', kunYomi: 'すく, すこ', strokeCount: 4, grade: 2, examples: ['少ない', '少し', '少年'] },
  { character: '早', meaning: 'early', meaningVi: 'tảo, sớm', onYomi: 'ソウ', kunYomi: 'はや', strokeCount: 6, grade: 1, examples: ['早い', '早朝', '早口'] },
  { character: '遅', meaning: 'late', meaningVi: 'trì, muộn', onYomi: 'チ', kunYomi: 'おそ, おく', strokeCount: 12, grade: 3, examples: ['遅い', '遅刻', '遅れる'] },
  { character: '始', meaning: 'begin', meaningVi: 'thủy, bắt đầu', onYomi: 'シ', kunYomi: 'はじ', strokeCount: 8, grade: 3, examples: ['始まる', '開始', '始発'] },
  { character: '終', meaning: 'end', meaningVi: 'chung, kết thúc', onYomi: 'シュウ', kunYomi: 'お', strokeCount: 11, grade: 3, examples: ['終わる', '終了', '終電'] },
  { character: '屋', meaning: 'shop, roof', meaningVi: 'ốc, cửa hàng', onYomi: 'オク', kunYomi: 'や', strokeCount: 9, grade: 3, examples: ['部屋', '本屋', '屋上'] },
  { character: '室', meaning: 'room', meaningVi: 'thất, phòng', onYomi: 'シツ', kunYomi: 'むろ', strokeCount: 9, grade: 2, examples: ['教室', '室内', '温室'] },
  { character: '堂', meaning: 'hall', meaningVi: 'đường, sảnh', onYomi: 'ドウ', strokeCount: 11, grade: 4, examples: ['食堂', '講堂', '本堂'] },
  { character: '病', meaning: 'ill, sick', meaningVi: 'bệnh', onYomi: 'ビョウ', kunYomi: 'や', strokeCount: 10, grade: 3, examples: ['病院', '病気', '病人'] },
  { character: '院', meaning: 'institution', meaningVi: 'viện', onYomi: 'イン', strokeCount: 10, grade: 3, examples: ['病院', '入院', '大学院'] },
  { character: '起', meaning: 'wake up', meaningVi: 'khởi, dậy', onYomi: 'キ', kunYomi: 'お', strokeCount: 10, grade: 3, examples: ['起きる', '起床', '起こす'] },
  { character: '寝', meaning: 'sleep', meaningVi: 'tẩm, ngủ', onYomi: 'シン', kunYomi: 'ね', strokeCount: 13, grade: 3, examples: ['寝る', '寝室', '昼寝'] },
  { character: '遊', meaning: 'play', meaningVi: 'du, chơi', onYomi: 'ユウ', kunYomi: 'あそ', strokeCount: 12, grade: 3, examples: ['遊ぶ', '遊園地', '遊歩道'] },
  { character: '習', meaning: 'learn', meaningVi: 'tập, học', onYomi: 'シュウ', kunYomi: 'なら', strokeCount: 11, grade: 3, examples: ['習う', '練習', '習慣'] },
];
