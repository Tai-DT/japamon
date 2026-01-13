"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var JapaneseApiService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.JapaneseApiService = void 0;
const common_1 = require("@nestjs/common");
const axios_1 = __importDefault(require("axios"));
const unofficial_jisho_api_1 = __importDefault(require("unofficial-jisho-api"));
let JapaneseApiService = JapaneseApiService_1 = class JapaneseApiService {
    logger = new common_1.Logger(JapaneseApiService_1.name);
    jishoBaseUrl = 'https://jisho.org/api/v1/search/words';
    jisho = new unofficial_jisho_api_1.default();
    unsplashBaseUrl = 'https://api.unsplash.com';
    unsplashAccessKey = process.env.UNSPLASH_ACCESS_KEY || '';
    pexelsBaseUrl = 'https://api.pexels.com/v1';
    pexelsApiKey = process.env.PEXELS_API_KEY || '';
    kanaToRomaji(kana) {
        return kana.toLowerCase();
    }
    mapJlptLevel(jlpt) {
        if (!jlpt || jlpt.length === 0)
            return 'N5';
        const jlptLevel = jlpt[0];
        if (jlptLevel.includes('n5'))
            return 'N5';
        if (jlptLevel.includes('n4'))
            return 'N4';
        if (jlptLevel.includes('n3'))
            return 'N3';
        if (jlptLevel.includes('n2'))
            return 'N2';
        if (jlptLevel.includes('n1'))
            return 'N1';
        return 'N5';
    }
    determineTopic(senses, japanese) {
        const allTags = [];
        senses.forEach((sense) => {
            allTags.push(...(sense.tags || []));
            allTags.push(...(sense.parts_of_speech || []));
        });
        const topicMapping = {
            'noun': 'Basic',
            'verb': 'Verbs',
            'adjective': 'Adjectives',
            'adverb': 'Adverbs',
            'food': 'Food',
            'animal': 'Animals',
            'body': 'Body',
            'time': 'Time',
            'place': 'Places',
            'greeting': 'Greetings',
            'number': 'Numbers',
            'color': 'Colors',
            'family': 'Family',
            'weather': 'Weather',
            'transportation': 'Transportation',
        };
        for (const tag of allTags) {
            const lowerTag = tag.toLowerCase();
            if (topicMapping[lowerTag]) {
                return topicMapping[lowerTag];
            }
        }
        const firstSense = senses[0];
        if (firstSense?.parts_of_speech?.[0]) {
            const pos = firstSense.parts_of_speech[0].toLowerCase();
            return topicMapping[pos] || 'Basic';
        }
        return 'Basic';
    }
    async searchJisho(query) {
        try {
            const result = await this.jisho.searchForPhrase(query);
            if (result && result.data && result.data.length > 0) {
                return result.data;
            }
            const response = await axios_1.default.get(`${this.jishoBaseUrl}?keyword=${encodeURIComponent(query)}`);
            return response.data.data || [];
        }
        catch (error) {
            this.logger.error(`Failed to search Jisho for "${query}":`, error);
            try {
                const response = await axios_1.default.get(`${this.jishoBaseUrl}?keyword=${encodeURIComponent(query)}`);
                return response.data.data || [];
            }
            catch (fallbackError) {
                throw new Error(`Failed to search Jisho: ${query}`);
            }
        }
    }
    async convertJishoToVocabCard(jishoWord, topic, fetchImage = true) {
        if (!jishoWord.japanese || jishoWord.japanese.length === 0) {
            return null;
        }
        const japanese = jishoWord.japanese[0];
        const kanji = japanese.word || undefined;
        const kana = japanese.reading || '';
        if (!kana) {
            return null;
        }
        const meanings = [];
        jishoWord.senses.forEach((sense) => {
            if (sense.english_definitions && sense.english_definitions.length > 0) {
                meanings.push(...sense.english_definitions);
            }
        });
        if (meanings.length === 0) {
            return null;
        }
        const meaning = meanings.slice(0, 3).join(', ');
        const jlptLevel = this.mapJlptLevel(jishoWord.jlpt || []);
        const determinedTopic = topic || this.determineTopic(jishoWord.senses, jishoWord.japanese);
        const romaji = this.kanaToRomaji(kana);
        let imageUrl = null;
        if (fetchImage) {
            try {
                imageUrl = await this.getImageForVocab(meaning, kanji, kana);
            }
            catch (error) {
                this.logger.warn(`Failed to fetch image for vocab:`, error);
            }
        }
        return {
            kanji,
            kana,
            romaji,
            meaning,
            jlptLevel,
            topic: determinedTopic,
            imageUrl: imageUrl || undefined,
        };
    }
    async searchAndConvertWords(queries, topic, fetchImages = true) {
        const vocabCards = [];
        for (const query of queries) {
            try {
                const jishoWords = await this.searchJisho(query);
                for (const word of jishoWords) {
                    const vocabCard = await this.convertJishoToVocabCard(word, topic, fetchImages);
                    if (vocabCard) {
                        vocabCards.push(vocabCard);
                        break;
                    }
                }
                await new Promise((resolve) => setTimeout(resolve, fetchImages ? 1000 : 500));
            }
            catch (error) {
                this.logger.warn(`Failed to process query "${query}":`, error);
            }
        }
        return vocabCards;
    }
    async getCommonJlptWords(jlptLevel = 'N5', limit = 50, fetchImages = true) {
        const commonWords = {
            N5: [
                '日', '月', '水', '火', '木', '金', '土',
                '人', '時', '年', '今', '前', '後',
                '私', 'あなた', '彼', '彼女',
                '食べる', '飲む', '行く', '来る', '見る', '聞く',
                '大きい', '小さい', '新しい', '古い', '良い', '悪い',
                'こんにちは', 'ありがとう', 'すみません', 'おはよう',
                '猫', '犬', '鳥', '魚',
                'りんご', 'ご飯', '水', 'お茶',
            ],
            N4: [
                '勉強', '学校', '会社', '家', '部屋',
                '買う', '売る', '作る', '使う', '教える',
                '楽しい', '難しい', '簡単', '忙しい',
                '昨日', '今日', '明日', '来週', '来月',
            ],
            N3: [
                '準備', '計画', '経験', '意見', '問題',
                '説明する', '相談する', '参加する', '準備する',
                '複雑', '重要', '必要', '可能',
            ],
        };
        const words = commonWords[jlptLevel] || commonWords.N5;
        const limitedWords = words.slice(0, limit);
        return this.searchAndConvertWords(limitedWords, undefined, fetchImages);
    }
    async getWordsByTopic(topic, limit = 30, fetchImages = true) {
        const topicWords = {
            Greetings: [
                'こんにちは', 'おはよう', 'こんばんは', 'さようなら',
                'ありがとう', 'すみません', 'ごめんなさい', 'いただきます',
            ],
            Animals: [
                '猫', '犬', '鳥', '魚', '馬', '牛', '豚', '羊',
                '熊', '虎', 'ライオン', '象', '猿', 'うさぎ',
            ],
            Food: [
                'りんご', 'ご飯', 'パン', '肉', '魚', '野菜',
                'お茶', 'コーヒー', '水', '牛乳', '卵', 'チーズ',
            ],
            Numbers: [
                '一', '二', '三', '四', '五', '六', '七', '八', '九', '十',
                '百', '千', '万',
            ],
            Colors: [
                '赤', '青', '黄色', '緑', '白', '黒', '茶色', 'ピンク',
            ],
            Family: [
                '父', '母', '兄', '姉', '弟', '妹', '祖父', '祖母',
            ],
            Time: [
                '時', '分', '秒', '日', '週', '月', '年',
                '今日', '昨日', '明日', '今週', '来週',
            ],
            Places: [
                '家', '学校', '会社', '店', '病院', '駅', '空港',
            ],
            Verbs: [
                '食べる', '飲む', '行く', '来る', '見る', '聞く',
                '話す', '読む', '書く', '買う', '売る',
            ],
        };
        const words = topicWords[topic] || [];
        const limitedWords = words.slice(0, limit);
        return this.searchAndConvertWords(limitedWords, topic, fetchImages);
    }
    async translateToVietnamese(text) {
        return text;
    }
    async searchImageFromUnsplash(query) {
        try {
            const searchQuery = this.extractImageSearchQuery(query);
            if (this.unsplashAccessKey) {
                const response = await axios_1.default.get(`${this.unsplashBaseUrl}/search/photos`, {
                    params: {
                        query: searchQuery,
                        per_page: 1,
                        orientation: 'squarish',
                    },
                    headers: {
                        Authorization: `Client-ID ${this.unsplashAccessKey}`,
                    },
                });
                if (response.data?.results?.length > 0) {
                    return response.data.results[0].urls.regular;
                }
            }
            else {
                const encodedQuery = encodeURIComponent(searchQuery);
                return `https://source.unsplash.com/400x400/?${encodedQuery}`;
            }
            return null;
        }
        catch (error) {
            this.logger.warn(`Failed to search Unsplash for "${query}":`, error);
            return null;
        }
    }
    async searchImageFromPexels(query) {
        if (!this.pexelsApiKey) {
            return null;
        }
        try {
            const searchQuery = this.extractImageSearchQuery(query);
            const response = await axios_1.default.get(`${this.pexelsBaseUrl}/search`, {
                params: {
                    query: searchQuery,
                    per_page: 1,
                    orientation: 'square',
                },
                headers: {
                    Authorization: this.pexelsApiKey,
                },
            });
            if (response.data?.photos?.length > 0) {
                return response.data.photos[0].src.medium;
            }
            return null;
        }
        catch (error) {
            this.logger.warn(`Failed to search Pexels for "${query}":`, error);
            return null;
        }
    }
    extractImageSearchQuery(meaning) {
        let query = meaning.split(',')[0].split('(')[0].trim();
        const stopWords = ['the', 'a', 'an', 'to', 'for', 'of', 'in', 'on', 'at'];
        const words = query.split(' ').filter(w => !stopWords.includes(w.toLowerCase()));
        query = words.join(' ');
        const queryWords = query.split(' ').slice(0, 3);
        return queryWords.join(' ');
    }
    async searchImageFromYahooJP(query) {
        try {
            const searchQuery = encodeURIComponent(query);
            const yahooImageSearchUrl = `https://search.yahoo.co.jp/image/search?p=${searchQuery}&ei=UTF-8`;
            const response = await axios_1.default.get(yahooImageSearchUrl, {
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
                    'Accept-Language': 'ja,en-US;q=0.9,en;q=0.8',
                    'Accept-Encoding': 'gzip, deflate, br',
                    'Referer': 'https://www.yahoo.co.jp/',
                },
                timeout: 15000,
                maxRedirects: 5,
            });
            const html = response.data;
            const scriptMatches = html.match(/<script[^>]*>(.*?)<\/script>/gs);
            if (scriptMatches) {
                for (const script of scriptMatches) {
                    const jsonImageMatches = script.match(/"(https?:\/\/[^"]+\.(jpg|jpeg|png|webp|gif))"/gi);
                    if (jsonImageMatches) {
                        for (const match of jsonImageMatches.slice(0, 10)) {
                            const urlMatch = match.match(/"((https?:\/\/[^"]+\.(jpg|jpeg|png|webp|gif)))"/i);
                            if (urlMatch) {
                                const imgUrl = urlMatch[1];
                                if (imgUrl.startsWith('http') &&
                                    !imgUrl.includes('yahoo.co.jp') &&
                                    !imgUrl.includes('logo') &&
                                    !imgUrl.includes('icon') &&
                                    !imgUrl.includes('sprite') &&
                                    imgUrl.length > 50) {
                                    return imgUrl;
                                }
                            }
                        }
                    }
                }
            }
            const imgPatterns = [
                /<img[^>]*src=["']([^"']+\.(jpg|jpeg|png|webp|gif))[^"']*["'][^>]*>/gi,
                /<img[^>]*data-src=["']([^"']+\.(jpg|jpeg|png|webp|gif))[^"']*["'][^>]*>/gi,
                /<img[^>]*data-original=["']([^"']+\.(jpg|jpeg|png|webp|gif))[^"']*["'][^>]*>/gi,
                /<img[^>]*data-lazy=["']([^"']+\.(jpg|jpeg|png|webp|gif))[^"']*["'][^>]*>/gi,
            ];
            for (const pattern of imgPatterns) {
                const imgMatches = html.match(pattern);
                if (imgMatches && imgMatches.length > 0) {
                    for (const imgTag of imgMatches.slice(0, 15)) {
                        const srcMatch = imgTag.match(/(?:src|data-src|data-original|data-lazy)=["']([^"']+)["']/i);
                        if (srcMatch) {
                            let imgUrl = srcMatch[1];
                            if (imgUrl.startsWith('//')) {
                                imgUrl = 'https:' + imgUrl;
                            }
                            else if (imgUrl.startsWith('/')) {
                                imgUrl = 'https://search.yahoo.co.jp' + imgUrl;
                            }
                            if (imgUrl.startsWith('http') &&
                                !imgUrl.includes('yahoo.co.jp') &&
                                !imgUrl.includes('logo') &&
                                !imgUrl.includes('icon') &&
                                !imgUrl.includes('sprite') &&
                                !imgUrl.includes('button') &&
                                imgUrl.length > 50) {
                                return imgUrl;
                            }
                        }
                    }
                }
            }
            const bgImageMatches = html.match(/background-image:\s*url\(["']?([^"')]+\.(jpg|jpeg|png|webp|gif))["']?\)/gi);
            if (bgImageMatches) {
                for (const match of bgImageMatches.slice(0, 10)) {
                    const urlMatch = match.match(/url\(["']?([^"')]+\.(jpg|jpeg|png|webp|gif))["']?\)/i);
                    if (urlMatch) {
                        let imgUrl = urlMatch[1];
                        if (imgUrl.startsWith('//')) {
                            imgUrl = 'https:' + imgUrl;
                        }
                        if (imgUrl.startsWith('http') &&
                            !imgUrl.includes('yahoo.co.jp') &&
                            !imgUrl.includes('logo') &&
                            imgUrl.length > 50) {
                            return imgUrl;
                        }
                    }
                }
            }
            const jsonLdMatches = html.match(/<script[^>]*type=["']application\/ld\+json["'][^>]*>(.*?)<\/script>/gs);
            if (jsonLdMatches) {
                for (const jsonLdTag of jsonLdMatches) {
                    try {
                        const jsonContent = jsonLdTag.match(/<script[^>]*>(.*?)<\/script>/s);
                        if (jsonContent) {
                            const jsonLd = JSON.parse(jsonContent[1]);
                            if (jsonLd.image) {
                                const image = Array.isArray(jsonLd.image) ? jsonLd.image[0] : jsonLd.image;
                                if (typeof image === 'string' && image.startsWith('http')) {
                                    return image;
                                }
                            }
                        }
                    }
                    catch (e) {
                    }
                }
            }
            this.logger.debug(`No image found for query "${query}" from Yahoo Japan`);
            return null;
        }
        catch (error) {
            this.logger.warn(`Failed to search Yahoo Japan for "${query}":`, error.message || error);
            return null;
        }
    }
    async searchImageFromGoogleJP(query) {
        try {
            const searchQuery = encodeURIComponent(query);
            const googleImageSearchUrl = `https://www.google.com/search?q=${searchQuery}&tbm=isch&hl=ja&gl=jp&safe=active`;
            const response = await axios_1.default.get(googleImageSearchUrl, {
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
                    'Accept-Language': 'ja,en-US;q=0.9,en;q=0.8',
                    'Referer': 'https://www.google.com/',
                },
                timeout: 15000,
            });
            const html = response.data;
            const scriptMatches = html.match(/<script[^>]*>(.*?)<\/script>/gs);
            if (scriptMatches) {
                for (const script of scriptMatches) {
                    const patterns = [
                        /"(https?:\/\/[^"]+\.(jpg|jpeg|png|webp|gif))"/gi,
                        /ou":"([^"]+\.(jpg|jpeg|png|webp|gif))"/gi,
                        /"original":"([^"]+\.(jpg|jpeg|png|webp|gif))"/gi,
                    ];
                    for (const pattern of patterns) {
                        const matches = script.match(pattern);
                        if (matches) {
                            for (const match of matches.slice(0, 10)) {
                                const urlMatch = match.match(/(https?:\/\/[^"]+\.(jpg|jpeg|png|webp|gif))/i);
                                if (urlMatch) {
                                    let imgUrl = urlMatch[1];
                                    try {
                                        imgUrl = decodeURIComponent(imgUrl);
                                    }
                                    catch (e) {
                                    }
                                    if (imgUrl.startsWith('http') &&
                                        !imgUrl.includes('googleusercontent.com/url') &&
                                        !imgUrl.includes('google.com') &&
                                        !imgUrl.includes('logo') &&
                                        imgUrl.length > 50) {
                                        return imgUrl;
                                    }
                                }
                            }
                        }
                    }
                }
            }
            const imgMatches = html.match(/<img[^>]*src=["']([^"']+)["'][^>]*>/gi);
            if (imgMatches) {
                for (const imgTag of imgMatches.slice(0, 20)) {
                    const srcMatch = imgTag.match(/src=["']([^"']+)["']/);
                    if (srcMatch) {
                        let imgUrl = srcMatch[1];
                        if (imgUrl.startsWith('data:'))
                            continue;
                        if (imgUrl.startsWith('//')) {
                            imgUrl = 'https:' + imgUrl;
                        }
                        if (imgUrl.startsWith('http') &&
                            !imgUrl.includes('google.com') &&
                            !imgUrl.includes('logo') &&
                            !imgUrl.includes('icon') &&
                            (imgUrl.includes('.jpg') || imgUrl.includes('.jpeg') ||
                                imgUrl.includes('.png') || imgUrl.includes('.webp')) &&
                            imgUrl.length > 50) {
                            return imgUrl;
                        }
                    }
                }
            }
            return null;
        }
        catch (error) {
            this.logger.warn(`Failed to search Google JP for "${query}":`, error.message || error);
            return null;
        }
    }
    async getImageForVocab(meaning, kanji, kana) {
        let imageUrl = null;
        if (kanji) {
            imageUrl = await this.searchImageFromYahooJP(kanji);
            if (imageUrl)
                return imageUrl;
        }
        if (!imageUrl && kana) {
            imageUrl = await this.searchImageFromYahooJP(kana);
            if (imageUrl)
                return imageUrl;
        }
        if (!imageUrl) {
            imageUrl = await this.searchImageFromYahooJP(meaning);
        }
        if (!imageUrl && kanji) {
            imageUrl = await this.searchImageFromGoogleJP(kanji);
            if (imageUrl)
                return imageUrl;
        }
        if (!imageUrl && kana) {
            imageUrl = await this.searchImageFromGoogleJP(kana);
            if (imageUrl)
                return imageUrl;
        }
        if (!imageUrl) {
            imageUrl = await this.searchImageFromGoogleJP(meaning);
        }
        if (!imageUrl) {
            imageUrl = await this.searchImageFromUnsplash(meaning);
        }
        if (!imageUrl) {
            imageUrl = await this.searchImageFromPexels(meaning);
        }
        if (!imageUrl && kanji) {
            imageUrl = await this.searchImageFromUnsplash(kanji);
        }
        if (!imageUrl && kana) {
            imageUrl = await this.searchImageFromUnsplash(kana);
        }
        return imageUrl;
    }
};
exports.JapaneseApiService = JapaneseApiService;
exports.JapaneseApiService = JapaneseApiService = JapaneseApiService_1 = __decorate([
    (0, common_1.Injectable)()
], JapaneseApiService);
//# sourceMappingURL=japanese-api.service.js.map