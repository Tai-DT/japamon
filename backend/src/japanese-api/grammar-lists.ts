/**
 * Comprehensive Grammar Lists for JLPT N5
 * ~50-70 điểm ngữ pháp cơ bản nhất
 */

export interface GrammarExample {
  japanese: string;
  romaji: string;
  meaning: string;
  meaningVi: string;
}

export interface GrammarData {
  structure: string;
  meaning: string;
  meaningVi: string;
  explanation?: string;
  explanationVi?: string;
  category: string;
  usage?: string;
  usageVi?: string;
  examples: GrammarExample[];
  notes?: string;
  notesVi?: string;
}

export const N5_GRAMMAR_LIST: GrammarData[] = [
  // Basic Sentence Structure
  {
    structure: '〜は〜です',
    meaning: 'A is B',
    meaningVi: 'A là B',
    explanation: 'Basic copula sentence pattern',
    explanationVi: 'Mẫu câu cơ bản với động từ "là"',
    category: 'Basic Structure',
    usage: 'Used for stating facts, describing things',
    usageVi: 'Dùng để nói về sự thật, mô tả sự vật',
    examples: [
      { japanese: '私は学生です。', romaji: 'Watashi wa gakusei desu.', meaning: 'I am a student.', meaningVi: 'Tôi là sinh viên.' },
      { japanese: 'これは本です。', romaji: 'Kore wa hon desu.', meaning: 'This is a book.', meaningVi: 'Đây là quyển sách.' },
    ],
    notes: 'Most basic sentence pattern in Japanese',
    notesVi: 'Mẫu câu cơ bản nhất trong tiếng Nhật',
  },
  {
    structure: '〜は〜ではありません',
    meaning: 'A is not B',
    meaningVi: 'A không phải là B',
    explanation: 'Negative form of です',
    explanationVi: 'Dạng phủ định của です',
    category: 'Basic Structure',
    examples: [
      { japanese: '私は先生ではありません。', romaji: 'Watashi wa sensei dewa arimasen.', meaning: 'I am not a teacher.', meaningVi: 'Tôi không phải là giáo viên.' },
      { japanese: 'それは車ではありません。', romaji: 'Sore wa kuruma dewa arimasen.', meaning: 'That is not a car.', meaningVi: 'Đó không phải là xe hơi.' },
    ],
  },
  {
    structure: '〜は〜ですか',
    meaning: 'Is A B?',
    meaningVi: 'A có phải là B không?',
    explanation: 'Question form',
    explanationVi: 'Dạng câu hỏi',
    category: 'Basic Structure',
    examples: [
      { japanese: 'あなたは学生ですか？', romaji: 'Anata wa gakusei desu ka?', meaning: 'Are you a student?', meaningVi: 'Bạn có phải là sinh viên không?' },
      { japanese: 'これはペンですか？', romaji: 'Kore wa pen desu ka?', meaning: 'Is this a pen?', meaningVi: 'Đây có phải là bút không?' },
    ],
  },

  // Particles
  {
    structure: '〜は',
    meaning: 'Topic marker',
    meaningVi: 'Trợ từ chủ đề',
    explanation: 'Marks the topic of the sentence',
    explanationVi: 'Đánh dấu chủ đề của câu',
    category: 'Particles',
    examples: [
      { japanese: '私は日本人です。', romaji: 'Watashi wa nihonjin desu.', meaning: 'I am Japanese.', meaningVi: 'Tôi là người Nhật.' },
      { japanese: '今日は月曜日です。', romaji: 'Kyou wa getsuyoubi desu.', meaning: 'Today is Monday.', meaningVi: 'Hôm nay là thứ Hai.' },
    ],
  },
  {
    structure: '〜が',
    meaning: 'Subject marker',
    meaningVi: 'Trợ từ chủ ngữ',
    explanation: 'Marks the subject, emphasizes new information',
    explanationVi: 'Đánh dấu chủ ngữ, nhấn mạnh thông tin mới',
    category: 'Particles',
    examples: [
      { japanese: '誰が来ましたか？', romaji: 'Dare ga kimashita ka?', meaning: 'Who came?', meaningVi: 'Ai đã đến?' },
      { japanese: '雨が降っています。', romaji: 'Ame ga futte imasu.', meaning: 'It is raining.', meaningVi: 'Trời đang mưa.' },
    ],
  },
  {
    structure: '〜を',
    meaning: 'Direct object marker',
    meaningVi: 'Trợ từ tân ngữ trực tiếp',
    explanation: 'Marks the direct object of a verb',
    explanationVi: 'Đánh dấu tân ngữ trực tiếp của động từ',
    category: 'Particles',
    examples: [
      { japanese: '本を読みます。', romaji: 'Hon wo yomimasu.', meaning: 'I read a book.', meaningVi: 'Tôi đọc sách.' },
      { japanese: 'ご飯を食べます。', romaji: 'Gohan wo tabemasu.', meaning: 'I eat rice.', meaningVi: 'Tôi ăn cơm.' },
    ],
  },
  {
    structure: '〜に',
    meaning: 'Direction/time marker',
    meaningVi: 'Trợ từ chỉ hướng/thời gian',
    explanation: 'Indicates direction, time, or indirect object',
    explanationVi: 'Chỉ hướng, thời gian, hoặc tân ngữ gián tiếp',
    category: 'Particles',
    examples: [
      { japanese: '学校に行きます。', romaji: 'Gakkou ni ikimasu.', meaning: 'I go to school.', meaningVi: 'Tôi đi đến trường.' },
      { japanese: '九時に起きます。', romaji: 'Kuji ni okimasu.', meaning: 'I wake up at 9 o\'clock.', meaningVi: 'Tôi thức dậy lúc 9 giờ.' },
    ],
  },
  {
    structure: '〜で',
    meaning: 'Location/method marker',
    meaningVi: 'Trợ từ chỉ địa điểm/phương tiện',
    explanation: 'Indicates location of action or method',
    explanationVi: 'Chỉ địa điểm hành động hoặc phương tiện',
    category: 'Particles',
    examples: [
      { japanese: '図書館で勉強します。', romaji: 'Toshokan de benkyou shimasu.', meaning: 'I study at the library.', meaningVi: 'Tôi học ở thư viện.' },
      { japanese: '電車で行きます。', romaji: 'Densha de ikimasu.', meaning: 'I go by train.', meaningVi: 'Tôi đi bằng tàu điện.' },
    ],
  },
  {
    structure: '〜の',
    meaning: 'Possessive/genitive marker',
    meaningVi: 'Trợ từ sở hữu',
    explanation: 'Indicates possession or connection',
    explanationVi: 'Chỉ sự sở hữu hoặc mối liên hệ',
    category: 'Particles',
    examples: [
      { japanese: '私の本', romaji: 'Watashi no hon', meaning: 'my book', meaningVi: 'sách của tôi' },
      { japanese: '日本の車', romaji: 'Nihon no kuruma', meaning: 'Japanese car', meaningVi: 'xe hơi Nhật Bản' },
    ],
  },
  {
    structure: '〜と',
    meaning: 'And/with',
    meaningVi: 'Và/với',
    explanation: 'Connects nouns or indicates accompaniment',
    explanationVi: 'Kết nối danh từ hoặc chỉ sự đồng hành',
    category: 'Particles',
    examples: [
      { japanese: 'りんごとバナナ', romaji: 'Ringo to banana', meaning: 'apple and banana', meaningVi: 'táo và chuối' },
      { japanese: '友達と行きます。', romaji: 'Tomodachi to ikimasu.', meaning: 'I go with my friend.', meaningVi: 'Tôi đi với bạn.' },
    ],
  },
  {
    structure: '〜も',
    meaning: 'Also/too',
    meaningVi: 'Cũng',
    explanation: 'Indicates inclusion or similarity',
    explanationVi: 'Chỉ sự bao gồm hoặc tương tự',
    category: 'Particles',
    examples: [
      { japanese: '私も学生です。', romaji: 'Watashi mo gakusei desu.', meaning: 'I am also a student.', meaningVi: 'Tôi cũng là sinh viên.' },
      { japanese: 'これも本です。', romaji: 'Kore mo hon desu.', meaning: 'This is also a book.', meaningVi: 'Đây cũng là sách.' },
    ],
  },

  // Verb Forms
  {
    structure: '〜ます',
    meaning: 'Polite form',
    meaningVi: 'Dạng lịch sự',
    explanation: 'Polite form of verbs',
    explanationVi: 'Dạng lịch sự của động từ',
    category: 'Verb Forms',
    examples: [
      { japanese: '食べます', romaji: 'tabemasu', meaning: 'eat (polite)', meaningVi: 'ăn (lịch sự)' },
      { japanese: '行きます', romaji: 'ikimasu', meaning: 'go (polite)', meaningVi: 'đi (lịch sự)' },
    ],
  },
  {
    structure: '〜ません',
    meaning: 'Negative polite form',
    meaningVi: 'Dạng phủ định lịch sự',
    explanation: 'Negative form of ます',
    explanationVi: 'Dạng phủ định của ます',
    category: 'Verb Forms',
    examples: [
      { japanese: '食べません', romaji: 'tabemasen', meaning: 'do not eat', meaningVi: 'không ăn' },
      { japanese: '行きません', romaji: 'ikimasen', meaning: 'do not go', meaningVi: 'không đi' },
    ],
  },
  {
    structure: '〜ました',
    meaning: 'Past tense polite form',
    meaningVi: 'Dạng quá khứ lịch sự',
    explanation: 'Past tense form of ます',
    explanationVi: 'Dạng quá khứ của ます',
    category: 'Verb Forms',
    examples: [
      { japanese: '食べました', romaji: 'tabemashita', meaning: 'ate', meaningVi: 'đã ăn' },
      { japanese: '行きました', romaji: 'ikimashita', meaning: 'went', meaningVi: 'đã đi' },
    ],
  },
  {
    structure: '〜ませんでした',
    meaning: 'Past negative polite form',
    meaningVi: 'Dạng quá khứ phủ định lịch sự',
    explanation: 'Past negative form of ます',
    explanationVi: 'Dạng quá khứ phủ định của ます',
    category: 'Verb Forms',
    examples: [
      { japanese: '食べませんでした', romaji: 'tabemasen deshita', meaning: 'did not eat', meaningVi: 'đã không ăn' },
      { japanese: '行きませんでした', romaji: 'ikimasen deshita', meaning: 'did not go', meaningVi: 'đã không đi' },
    ],
  },

  // Adjectives
  {
    structure: 'い-adjective',
    meaning: 'い-adjective',
    meaningVi: 'Tính từ い',
    explanation: 'Adjectives ending in い',
    explanationVi: 'Tính từ kết thúc bằng い',
    category: 'Adjectives',
    examples: [
      { japanese: '大きい', romaji: 'ookii', meaning: 'big', meaningVi: 'lớn' },
      { japanese: '小さい', romaji: 'chiisai', meaning: 'small', meaningVi: 'nhỏ' },
      { japanese: '高い', romaji: 'takai', meaning: 'high, expensive', meaningVi: 'cao, đắt' },
    ],
  },
  {
    structure: 'な-adjective',
    meaning: 'な-adjective',
    meaningVi: 'Tính từ な',
    explanation: 'Adjectives that require な before nouns',
    explanationVi: 'Tính từ cần な trước danh từ',
    category: 'Adjectives',
    examples: [
      { japanese: '静かな人', romaji: 'shizuka na hito', meaning: 'quiet person', meaningVi: 'người yên lặng' },
      { japanese: 'きれいな花', romaji: 'kirei na hana', meaning: 'beautiful flower', meaningVi: 'hoa đẹp' },
    ],
  },
  {
    structure: '〜は〜が〜です',
    meaning: 'A is B (with が for emphasis)',
    meaningVi: 'A là B (với が để nhấn mạnh)',
    explanation: 'Using が instead of は for emphasis',
    explanationVi: 'Dùng が thay vì は để nhấn mạnh',
    category: 'Basic Structure',
    examples: [
      { japanese: '私は猫が好きです。', romaji: 'Watashi wa neko ga suki desu.', meaning: 'I like cats.', meaningVi: 'Tôi thích mèo.' },
      { japanese: '私は日本語ができます。', romaji: 'Watashi wa nihongo ga dekimasu.', meaning: 'I can speak Japanese.', meaningVi: 'Tôi có thể nói tiếng Nhật.' },
    ],
  },

  // Existence
  {
    structure: '〜があります',
    meaning: 'There is/are (inanimate)',
    meaningVi: 'Có (đồ vật)',
    explanation: 'Indicates existence of inanimate objects',
    explanationVi: 'Chỉ sự tồn tại của đồ vật',
    category: 'Existence',
    examples: [
      { japanese: '机の上に本があります。', romaji: 'Tsukue no ue ni hon ga arimasu.', meaning: 'There is a book on the desk.', meaningVi: 'Có một quyển sách trên bàn.' },
      { japanese: '公園に木があります。', romaji: 'Kouen ni ki ga arimasu.', meaning: 'There are trees in the park.', meaningVi: 'Có cây trong công viên.' },
    ],
  },
  {
    structure: '〜がいます',
    meaning: 'There is/are (animate)',
    meaningVi: 'Có (người/động vật)',
    explanation: 'Indicates existence of animate objects',
    explanationVi: 'Chỉ sự tồn tại của người/động vật',
    category: 'Existence',
    examples: [
      { japanese: '教室に学生がいます。', romaji: 'Kyoushitsu ni gakusei ga imasu.', meaning: 'There are students in the classroom.', meaningVi: 'Có học sinh trong lớp học.' },
      { japanese: '庭に猫がいます。', romaji: 'Niwa ni neko ga imasu.', meaning: 'There is a cat in the garden.', meaningVi: 'Có một con mèo trong vườn.' },
    ],
  },

  // Time Expressions
  {
    structure: '〜時に',
    meaning: 'At (time)',
    meaningVi: 'Lúc (thời gian)',
    explanation: 'Indicates specific time',
    explanationVi: 'Chỉ thời gian cụ thể',
    category: 'Time Expressions',
    examples: [
      { japanese: '九時に起きます。', romaji: 'Kuji ni okimasu.', meaning: 'I wake up at 9 o\'clock.', meaningVi: 'Tôi thức dậy lúc 9 giờ.' },
      { japanese: '三時に会います。', romaji: 'Sanji ni aimasu.', meaning: 'I will meet at 3 o\'clock.', meaningVi: 'Tôi sẽ gặp lúc 3 giờ.' },
    ],
  },
  {
    structure: '〜から〜まで',
    meaning: 'From ~ to ~',
    meaningVi: 'Từ ~ đến ~',
    explanation: 'Indicates time or place range',
    explanationVi: 'Chỉ khoảng thời gian hoặc địa điểm',
    category: 'Time Expressions',
    examples: [
      { japanese: '九時から五時まで働きます。', romaji: 'Kuji kara goji made hatarakimasu.', meaning: 'I work from 9 to 5.', meaningVi: 'Tôi làm việc từ 9 giờ đến 5 giờ.' },
      { japanese: '東京から大阪まで', romaji: 'Tokyo kara Osaka made', meaning: 'from Tokyo to Osaka', meaningVi: 'từ Tokyo đến Osaka' },
    ],
  },

  // Counting
  {
    structure: '〜つ',
    meaning: 'Counter for general items',
    meaningVi: 'Đếm đồ vật nói chung',
    explanation: 'General counter for objects',
    explanationVi: 'Cách đếm chung cho đồ vật',
    category: 'Counting',
    examples: [
      { japanese: '一つ', romaji: 'hitotsu', meaning: 'one (thing)', meaningVi: 'một (cái)' },
      { japanese: '二つ', romaji: 'futatsu', meaning: 'two (things)', meaningVi: 'hai (cái)' },
      { japanese: '三つ', romaji: 'mittsu', meaning: 'three (things)', meaningVi: 'ba (cái)' },
    ],
  },
  {
    structure: '〜人',
    meaning: 'Counter for people',
    meaningVi: 'Đếm người',
    explanation: 'Counter for counting people',
    explanationVi: 'Cách đếm người',
    category: 'Counting',
    examples: [
      { japanese: '一人', romaji: 'hitori', meaning: 'one person', meaningVi: 'một người' },
      { japanese: '二人', romaji: 'futari', meaning: 'two people', meaningVi: 'hai người' },
      { japanese: '三人', romaji: 'sannin', meaning: 'three people', meaningVi: 'ba người' },
    ],
  },
  {
    structure: '〜本',
    meaning: 'Counter for long objects',
    meaningVi: 'Đếm vật dài',
    explanation: 'Counter for long cylindrical objects',
    explanationVi: 'Cách đếm vật dài hình trụ',
    category: 'Counting',
    examples: [
      { japanese: '一本', romaji: 'ippon', meaning: 'one (bottle/pen)', meaningVi: 'một (chai/bút)' },
      { japanese: '二本', romaji: 'nihon', meaning: 'two (bottles/pens)', meaningVi: 'hai (chai/bút)' },
    ],
  },
  {
    structure: '〜枚',
    meaning: 'Counter for flat objects',
    meaningVi: 'Đếm vật phẳng',
    explanation: 'Counter for flat objects (paper, photos, etc.)',
    explanationVi: 'Cách đếm vật phẳng (giấy, ảnh, v.v.)',
    category: 'Counting',
    examples: [
      { japanese: '一枚', romaji: 'ichimai', meaning: 'one (sheet)', meaningVi: 'một (tờ)' },
      { japanese: '二枚', romaji: 'nimai', meaning: 'two (sheets)', meaningVi: 'hai (tờ)' },
    ],
  },

  // Questions
  {
    structure: '何',
    meaning: 'What',
    meaningVi: 'Cái gì',
    explanation: 'Question word for "what"',
    explanationVi: 'Từ hỏi "cái gì"',
    category: 'Questions',
    examples: [
      { japanese: '何ですか？', romaji: 'Nan desu ka?', meaning: 'What is it?', meaningVi: 'Đó là cái gì?' },
      { japanese: '何を食べますか？', romaji: 'Nani wo tabemasu ka?', meaning: 'What will you eat?', meaningVi: 'Bạn sẽ ăn gì?' },
    ],
  },
  {
    structure: '誰',
    meaning: 'Who',
    meaningVi: 'Ai',
    explanation: 'Question word for "who"',
    explanationVi: 'Từ hỏi "ai"',
    category: 'Questions',
    examples: [
      { japanese: '誰ですか？', romaji: 'Dare desu ka?', meaning: 'Who is it?', meaningVi: 'Đó là ai?' },
      { japanese: '誰と行きますか？', romaji: 'Dare to ikimasu ka?', meaning: 'Who will you go with?', meaningVi: 'Bạn sẽ đi với ai?' },
    ],
  },
  {
    structure: 'どこ',
    meaning: 'Where',
    meaningVi: 'Ở đâu',
    explanation: 'Question word for "where"',
    explanationVi: 'Từ hỏi "ở đâu"',
    category: 'Questions',
    examples: [
      { japanese: 'どこですか？', romaji: 'Doko desu ka?', meaning: 'Where is it?', meaningVi: 'Nó ở đâu?' },
      { japanese: 'どこに行きますか？', romaji: 'Doko ni ikimasu ka?', meaning: 'Where will you go?', meaningVi: 'Bạn sẽ đi đâu?' },
    ],
  },
  {
    structure: 'いつ',
    meaning: 'When',
    meaningVi: 'Khi nào',
    explanation: 'Question word for "when"',
    explanationVi: 'Từ hỏi "khi nào"',
    category: 'Questions',
    examples: [
      { japanese: 'いつですか？', romaji: 'Itsu desu ka?', meaning: 'When is it?', meaningVi: 'Khi nào?' },
      { japanese: 'いつ来ますか？', romaji: 'Itsu kimasu ka?', meaning: 'When will you come?', meaningVi: 'Bạn sẽ đến khi nào?' },
    ],
  },
  {
    structure: 'いくら',
    meaning: 'How much',
    meaningVi: 'Bao nhiêu',
    explanation: 'Question word for "how much" (price)',
    explanationVi: 'Từ hỏi "bao nhiêu" (giá)',
    category: 'Questions',
    examples: [
      { japanese: 'いくらですか？', romaji: 'Ikura desu ka?', meaning: 'How much is it?', meaningVi: 'Nó giá bao nhiêu?' },
      { japanese: 'この本はいくらですか？', romaji: 'Kono hon wa ikura desu ka?', meaning: 'How much is this book?', meaningVi: 'Quyển sách này giá bao nhiêu?' },
    ],
  },
  {
    structure: 'どう',
    meaning: 'How',
    meaningVi: 'Như thế nào',
    explanation: 'Question word for "how"',
    explanationVi: 'Từ hỏi "như thế nào"',
    category: 'Questions',
    examples: [
      { japanese: 'どうですか？', romaji: 'Dou desu ka?', meaning: 'How is it?', meaningVi: 'Nó như thế nào?' },
      { japanese: 'お元気ですか？', romaji: 'Ogenki desu ka?', meaning: 'How are you?', meaningVi: 'Bạn khỏe không?' },
    ],
  },

  // Demonstratives
  {
    structure: 'これ/それ/あれ',
    meaning: 'This/That/That (over there)',
    meaningVi: 'Đây/Đó/Đó (xa hơn)',
    explanation: 'Demonstrative pronouns for things',
    explanationVi: 'Đại từ chỉ định cho đồ vật',
    category: 'Demonstratives',
    examples: [
      { japanese: 'これは本です。', romaji: 'Kore wa hon desu.', meaning: 'This is a book.', meaningVi: 'Đây là quyển sách.' },
      { japanese: 'それは車です。', romaji: 'Sore wa kuruma desu.', meaning: 'That is a car.', meaningVi: 'Đó là xe hơi.' },
      { japanese: 'あれは山です。', romaji: 'Are wa yama desu.', meaning: 'That (over there) is a mountain.', meaningVi: 'Đó (xa hơn) là ngọn núi.' },
    ],
  },
  {
    structure: 'この/その/あの',
    meaning: 'This/That/That (over there) + noun',
    meaningVi: 'Cái này/Cái đó/Cái đó (xa hơn) + danh từ',
    explanation: 'Demonstrative adjectives',
    explanationVi: 'Tính từ chỉ định',
    category: 'Demonstratives',
    examples: [
      { japanese: 'この本', romaji: 'kono hon', meaning: 'this book', meaningVi: 'quyển sách này' },
      { japanese: 'その車', romaji: 'sono kuruma', meaning: 'that car', meaningVi: 'xe hơi đó' },
      { japanese: 'あの山', romaji: 'ano yama', meaning: 'that mountain (over there)', meaningVi: 'ngọn núi đó (xa hơn)' },
    ],
  },
  {
    structure: 'ここ/そこ/あそこ',
    meaning: 'Here/There/Over there',
    meaningVi: 'Ở đây/Ở đó/Ở đó (xa hơn)',
    explanation: 'Demonstrative pronouns for places',
    explanationVi: 'Đại từ chỉ định cho địa điểm',
    category: 'Demonstratives',
    examples: [
      { japanese: 'ここは学校です。', romaji: 'Koko wa gakkou desu.', meaning: 'Here is the school.', meaningVi: 'Đây là trường học.' },
      { japanese: 'そこにいます。', romaji: 'Soko ni imasu.', meaning: 'I am there.', meaningVi: 'Tôi ở đó.' },
    ],
  },

  // More Verb Patterns
  {
    structure: '〜てください',
    meaning: 'Please do ~',
    meaningVi: 'Xin hãy làm ~',
    explanation: 'Polite request form',
    explanationVi: 'Dạng yêu cầu lịch sự',
    category: 'Verb Forms',
    examples: [
      { japanese: '座ってください。', romaji: 'Suwatte kudasai.', meaning: 'Please sit down.', meaningVi: 'Xin hãy ngồi xuống.' },
      { japanese: '待ってください。', romaji: 'Matte kudasai.', meaning: 'Please wait.', meaningVi: 'Xin hãy đợi.' },
    ],
  },
  {
    structure: '〜ませんか',
    meaning: 'Won\'t you ~? / Would you like to ~?',
    meaningVi: 'Bạn có muốn ~ không?',
    explanation: 'Polite invitation or suggestion',
    explanationVi: 'Lời mời hoặc đề xuất lịch sự',
    category: 'Verb Forms',
    examples: [
      { japanese: '一緒に行きませんか？', romaji: 'Issho ni ikimasen ka?', meaning: 'Won\'t you go together?', meaningVi: 'Bạn có muốn đi cùng không?' },
      { japanese: 'コーヒーを飲みませんか？', romaji: 'Koohii wo nomimasen ka?', meaning: 'Would you like to drink coffee?', meaningVi: 'Bạn có muốn uống cà phê không?' },
    ],
  },
  {
    structure: '〜ましょう',
    meaning: 'Let\'s ~',
    meaningVi: 'Hãy ~',
    explanation: 'Suggestion to do something together',
    explanationVi: 'Đề xuất làm gì đó cùng nhau',
    category: 'Verb Forms',
    examples: [
      { japanese: '行きましょう。', romaji: 'Ikimashou.', meaning: 'Let\'s go.', meaningVi: 'Hãy đi thôi.' },
      { japanese: '食べましょう。', romaji: 'Tabemashou.', meaning: 'Let\'s eat.', meaningVi: 'Hãy ăn thôi.' },
    ],
  },

  // Additional Patterns
  {
    structure: '〜が好きです',
    meaning: 'Like ~',
    meaningVi: 'Thích ~',
    explanation: 'Expressing likes',
    explanationVi: 'Diễn đạt sở thích',
    category: 'Expressions',
    examples: [
      { japanese: '私は音楽が好きです。', romaji: 'Watashi wa ongaku ga suki desu.', meaning: 'I like music.', meaningVi: 'Tôi thích âm nhạc.' },
      { japanese: '猫が好きです。', romaji: 'Neko ga suki desu.', meaning: 'I like cats.', meaningVi: 'Tôi thích mèo.' },
    ],
  },
  {
    structure: '〜が嫌いです',
    meaning: 'Dislike ~',
    meaningVi: 'Không thích ~',
    explanation: 'Expressing dislikes',
    explanationVi: 'Diễn đạt sự không thích',
    category: 'Expressions',
    examples: [
      { japanese: '私は魚が嫌いです。', romaji: 'Watashi wa sakana ga kirai desu.', meaning: 'I dislike fish.', meaningVi: 'Tôi không thích cá.' },
    ],
  },
  {
    structure: '〜ができます',
    meaning: 'Can do ~',
    meaningVi: 'Có thể làm ~',
    explanation: 'Expressing ability',
    explanationVi: 'Diễn đạt khả năng',
    category: 'Expressions',
    examples: [
      { japanese: '日本語ができます。', romaji: 'Nihongo ga dekimasu.', meaning: 'I can speak Japanese.', meaningVi: 'Tôi có thể nói tiếng Nhật.' },
      { japanese: 'ピアノができます。', romaji: 'Piano ga dekimasu.', meaning: 'I can play piano.', meaningVi: 'Tôi có thể chơi piano.' },
    ],
  },
];

export const N4_GRAMMAR_LIST: GrammarData[] = [
  // N4 Grammar Samples
  {
    structure: '〜てしまう (ちゃう)',
    meaning: 'To do completely / To fake regret',
    meaningVi: 'Làm xong / Lỡ làm',
    explanation: 'Indicates completion of an action or regret.',
    explanationVi: 'Chỉ sự hoàn thành của hành động hoặc sự tiếc nuối.',
    category: 'Verb Forms',
    usage: 'Verb Te-form + shimau',
    usageVi: 'Động từ thể Te + shimau',
    examples: [
      { japanese: '宿題をしてしまいました。', romaji: 'Shukudai wo shite shimaimashita.', meaning: 'I finished my homework.', meaningVi: 'Tôi đã làm xong bài tập.' },
      { japanese: '財布を忘れてしまった。', romaji: 'Saifu wo wasurete shimatta.', meaning: 'I forgot my wallet (regret).', meaningVi: 'Tôi lỡ quên ví.' },
    ],
  },
  {
    structure: '〜ようだ',
    meaning: 'It seems that / Like',
    meaningVi: 'Có vẻ như / Giống như',
    explanation: 'Expression of conjecture based on sensory evidence.',
    explanationVi: 'Diễn đạt phỏng đoán dựa trên cảm nhận.',
    category: 'Conjecture',
    examples: [
      { japanese: '雨が降るようです。', romaji: 'Ame ga furu you desu.', meaning: 'It seems it will rain.', meaningVi: 'Có vẻ trời sẽ mưa.' },
    ],
  },
  {
    structure: '〜つもりだ',
    meaning: 'Plan to / Intend to',
    meaningVi: 'Dự định / Định',
    explanation: 'Expressing intention.',
    explanationVi: 'Diễn đạt ý định.',
    category: 'Intention',
    examples: [
      { japanese: '日本へ行くつもりです。', romaji: 'Nihon e iku tsumori desu.', meaning: 'I plan to go to Japan.', meaningVi: 'Tôi định đi Nhật.' },
    ],
  },
  {
    structure: '〜ほうがいい',
    meaning: 'Had better / Should',
    meaningVi: 'Nên / Tốt hơn là',
    explanation: 'Giving advice.',
    explanationVi: 'Đưa ra lời khuyên.',
    category: 'Advice',
    examples: [
      { japanese: '薬を飲んだほうがいいです。', romaji: 'Kusuri wo nonda hou ga ii desu.', meaning: 'You should take medicine.', meaningVi: 'Bạn nên uống thuốc.' },
    ],
  },
  {
    structure: '〜かもしれない',
    meaning: 'Might / Maybe',
    meaningVi: 'Có lẽ / Có thể',
    explanation: 'Expressing possibility.',
    explanationVi: 'Diễn đạt khả năng.',
    category: 'Conjecture',
    examples: [
      { japanese: '彼は来ないかもしれない。', romaji: 'Kare wa konai kamoshirenai.', meaning: 'He might not come.', meaningVi: 'Anh ấy có thể sẽ không đến.' },
    ],
  },
  {
    structure: '〜ながら',
    meaning: 'While doing ~',
    meaningVi: 'Vừa làm ~ vừa làm ~',
    explanation: 'Simultaneous actions.',
    explanationVi: 'Hai hành động xảy ra cùng lúc.',
    category: 'Conjunction',
    examples: [
      { japanese: '音楽を聞きながら勉強します。', romaji: 'Ongaku wo kiki nagara benkyou shimasu.', meaning: 'I study while listening to music.', meaningVi: 'Tôi vừa học vừa nghe nhạc.' },
    ],
  },
  {
    structure: '〜なさい',
    meaning: 'Do [command]',
    meaningVi: 'Hãy làm ~ (Mệnh lệnh)',
    explanation: 'Polite but firm command (often used by parents/teachers).',
    explanationVi: 'Mệnh lệnh lịch sự nhưng kiên quyết (thường dùng bởi cha mẹ/giáo viên).',
    category: 'Command',
    examples: [
      { japanese: '早く寝なさい。', romaji: 'Hayaku nenasai.', meaning: 'Go to sleep early.', meaningVi: 'Hãy đi ngủ sớm.' },
    ],
  },
  {
    structure: '〜ば',
    meaning: 'If ~',
    meaningVi: 'Nếu ~',
    explanation: 'Conditional form.',
    explanationVi: 'Dạng câu điều kiện.',
    category: 'Conditional',
    examples: [
      { japanese: '安ければ買います。', romaji: 'Yasukereba kaimasu.', meaning: 'If it is cheap, I will buy it.', meaningVi: 'Nếu rẻ tôi sẽ mua.' },
    ],
  },
  {
    structure: '〜なら',
    meaning: 'If it is ~ (contextual)',
    meaningVi: 'Nếu là ~',
    explanation: 'Contextual conditional.',
    explanationVi: 'Điều kiện dựa trên bối cảnh.',
    category: 'Conditional',
    examples: [
      { japanese: '東京へ行くなら、新幹線が便利です。', romaji: 'Tokyo e iku nara, shinkansen ga benri desu.', meaning: 'If you are going to Tokyo, the Shinkansen is convenient.', meaningVi: 'Nếu đi Tokyo thì Shinkansen tiện lợi.' },
    ],
  },
  {
    structure: '〜てある',
    meaning: 'Is done (resulting state)',
    meaningVi: 'Được làm (trạng thái kết quả)',
    explanation: 'State resulting from intentional action.',
    explanationVi: 'Trạng thái kết quả của hành động có chủ đích.',
    category: 'State',
    examples: [
      { japanese: '窓が開けてあります。', romaji: 'Mado ga akete arimasu.', meaning: 'The window is open (someone opened it).', meaningVi: 'Cửa sổ đang mở (ai đó đã mở).' },
    ],
  },
];
