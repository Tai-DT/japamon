import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';
import JishoAPI from 'unofficial-jisho-api';

interface JishoWord {
  slug: string;
  is_common: boolean;
  tags: string[];
  jlpt: string[];
  japanese: Array<{
    word?: string;
    reading: string;
  }>;
  senses: Array<{
    english_definitions: string[];
    parts_of_speech: string[];
    links: Array<{
      text: string;
      url: string;
    }>;
    tags: string[];
    restrictions: string[];
    see_also: string[];
    antonyms: string[];
    source: Array<{
      language: string;
      word: string;
    }>;
    info: string[];
  }>;
  attribution: {
    jmdict: boolean;
    jmnedict: boolean;
    dbpedia: string | null;
  };
}

export interface VocabCardData {
  kanji?: string;
  kana: string;
  romaji: string;
  meaning: string;
  jlptLevel: string;
  topic: string;
  audioUrl?: string;
  imageUrl?: string;
}

@Injectable()
export class JapaneseApiService {
  private readonly logger = new Logger(JapaneseApiService.name);
  private readonly jishoBaseUrl = 'https://jisho.org/api/v1/search/words';
  private readonly jisho = new JishoAPI();
  
  // Unsplash API (free, no key required for basic usage)
  private readonly unsplashBaseUrl = 'https://api.unsplash.com';
  private readonly unsplashAccessKey = process.env.UNSPLASH_ACCESS_KEY || '';
  
  // Pexels API (free, requires key)
  private readonly pexelsBaseUrl = 'https://api.pexels.com/v1';
  private readonly pexelsApiKey = process.env.PEXELS_API_KEY || '';

  /**
   * Convert hiragana/katakana to romaji
   * Simple conversion - có thể cải thiện với thư viện chuyên dụng
   */
  private kanaToRomaji(kana: string): string {
    // Basic mapping - có thể dùng thư viện như wanakana
    // Tạm thời return kana, sẽ cần convert thực tế
    return kana.toLowerCase();
  }

  /**
   * Map JLPT level from Jisho format
   */
  private mapJlptLevel(jlpt: string[]): string {
    if (!jlpt || jlpt.length === 0) return 'N5'; // Default to N5

    const jlptLevel = jlpt[0];
    // Jisho format: "jlpt-n5", "jlpt-n4", etc.
    if (jlptLevel.includes('n5')) return 'N5';
    if (jlptLevel.includes('n4')) return 'N4';
    if (jlptLevel.includes('n3')) return 'N3';
    if (jlptLevel.includes('n2')) return 'N2';
    if (jlptLevel.includes('n1')) return 'N1';

    return 'N5';
  }

  /**
   * Determine topic from word data
   */
  private determineTopic(senses: any[], japanese: any[]): string {
    // Check parts of speech and tags
    const allTags: string[] = [];
    senses.forEach((sense) => {
      allTags.push(...(sense.tags || []));
      allTags.push(...(sense.parts_of_speech || []));
    });

    // Topic mapping based on parts of speech and tags
    const topicMapping: Record<string, string> = {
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

    // Default topic based on first sense
    const firstSense = senses[0];
    if (firstSense?.parts_of_speech?.[0]) {
      const pos = firstSense.parts_of_speech[0].toLowerCase();
      return topicMapping[pos] || 'Basic';
    }

    return 'Basic';
  }

  /**
   * Search words from Jisho API
   * Uses unofficial-jisho-api package for better interface
   */
  async searchJisho(query: string): Promise<any[]> {
    try {
      // Use unofficial-jisho-api package
      const result = await this.jisho.searchForPhrase(query);
      
      // Convert to our format
      if (result && result.data && result.data.length > 0) {
        return result.data;
      }

      // Fallback to direct API call
      const response = await axios.get<{ data: JishoWord[] }>(
        `${this.jishoBaseUrl}?keyword=${encodeURIComponent(query)}`,
      );

      return response.data.data || [];
    } catch (error) {
      this.logger.error(`Failed to search Jisho for "${query}":`, error);
      
      // Fallback to direct API call
      try {
        const response = await axios.get<{ data: JishoWord[] }>(
          `${this.jishoBaseUrl}?keyword=${encodeURIComponent(query)}`,
        );
        return response.data.data || [];
      } catch (fallbackError) {
        throw new Error(`Failed to search Jisho: ${query}`);
      }
    }
  }

  /**
   * Convert Jisho word to VocabCard format
   */
  async convertJishoToVocabCard(
    jishoWord: JishoWord,
    topic?: string,
    fetchImage: boolean = true,
  ): Promise<VocabCardData | null> {
    if (!jishoWord.japanese || jishoWord.japanese.length === 0) {
      return null;
    }

    const japanese = jishoWord.japanese[0];
    const kanji = japanese.word || undefined;
    const kana = japanese.reading || '';

    if (!kana) {
      return null;
    }

    // Get meaning from senses
    const meanings: string[] = [];
    jishoWord.senses.forEach((sense) => {
      if (sense.english_definitions && sense.english_definitions.length > 0) {
        meanings.push(...sense.english_definitions);
      }
    });

    if (meanings.length === 0) {
      return null;
    }

    // Join meanings with comma
    const meaning = meanings.slice(0, 3).join(', '); // Limit to 3 meanings

    // Get JLPT level
    const jlptLevel = this.mapJlptLevel(jishoWord.jlpt || []);

    // Determine topic
    const determinedTopic = topic || this.determineTopic(jishoWord.senses, jishoWord.japanese);

    // Simple romaji conversion (có thể cải thiện)
    const romaji = this.kanaToRomaji(kana);

    // Fetch image if requested
    let imageUrl: string | null = null;
    if (fetchImage) {
      try {
        imageUrl = await this.getImageForVocab(meaning, kanji, kana);
      } catch (error) {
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

  /**
   * Search and convert multiple words
   */
  async searchAndConvertWords(
    queries: string[],
    topic?: string,
    fetchImages: boolean = true,
  ): Promise<VocabCardData[]> {
    const vocabCards: VocabCardData[] = [];

    for (const query of queries) {
      try {
        const jishoWords = await this.searchJisho(query);
        
        // Take first result that can be converted
        for (const word of jishoWords) {
          const vocabCard = await this.convertJishoToVocabCard(word, topic, fetchImages);
          if (vocabCard) {
            vocabCards.push(vocabCard);
            break; // Only take first valid result
          }
        }

        // Rate limiting: wait longer if fetching images
        await new Promise((resolve) => setTimeout(resolve, fetchImages ? 1000 : 500));
      } catch (error) {
        this.logger.warn(`Failed to process query "${query}":`, error);
      }
    }

    return vocabCards;
  }

  /**
   * Get common JLPT words
   */
  async getCommonJlptWords(
    jlptLevel: 'N5' | 'N4' | 'N3' | 'N2' | 'N1' = 'N5',
    limit: number = 50,
    fetchImages: boolean = true,
  ) {
    // Common words for each JLPT level
    const commonWords: Record<string, string[]> = {
      N5: [
        '日', '月', '水', '火', '木', '金', '土', // Days
        '人', '時', '年', '今', '前', '後', // Time
        '私', 'あなた', '彼', '彼女', // Pronouns
        '食べる', '飲む', '行く', '来る', '見る', '聞く', // Verbs
        '大きい', '小さい', '新しい', '古い', '良い', '悪い', // Adjectives
        'こんにちは', 'ありがとう', 'すみません', 'おはよう', // Greetings
        '猫', '犬', '鳥', '魚', // Animals
        'りんご', 'ご飯', '水', 'お茶', // Food
      ],
      N4: [
        '勉強', '学校', '会社', '家', '部屋', // Places
        '買う', '売る', '作る', '使う', '教える', // Verbs
        '楽しい', '難しい', '簡単', '忙しい', // Adjectives
        '昨日', '今日', '明日', '来週', '来月', // Time
      ],
      N3: [
        '準備', '計画', '経験', '意見', '問題', // Nouns
        '説明する', '相談する', '参加する', '準備する', // Verbs
        '複雑', '重要', '必要', '可能', // Adjectives
      ],
    };

    const words = commonWords[jlptLevel] || commonWords.N5;
    const limitedWords = words.slice(0, limit);

    return this.searchAndConvertWords(limitedWords, undefined, fetchImages);
  }

  /**
   * Get words by topic
   */
  async getWordsByTopic(
    topic: string,
    limit: number = 30,
    fetchImages: boolean = true,
  ): Promise<VocabCardData[]> {
    // Topic-specific word lists
    const topicWords: Record<string, string[]> = {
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

  /**
   * Translate meaning to Vietnamese using Google Translate API (optional)
   * Note: Requires API key, có thể skip nếu không có
   */
  async translateToVietnamese(text: string): Promise<string> {
    // Placeholder - có thể tích hợp Google Translate API hoặc API khác
    // Tạm thời return English meaning
    return text;
  }

  /**
   * Search image from Unsplash API
   */
  async searchImageFromUnsplash(query: string): Promise<string | null> {
    try {
      // Use Unsplash Source API (no key required, but limited)
      // Or use official API with access key
      const searchQuery = this.extractImageSearchQuery(query);
      
      if (this.unsplashAccessKey) {
        // Use official Unsplash API
        const response = await axios.get(
          `${this.unsplashBaseUrl}/search/photos`,
          {
            params: {
              query: searchQuery,
              per_page: 1,
              orientation: 'squarish',
            },
            headers: {
              Authorization: `Client-ID ${this.unsplashAccessKey}`,
            },
          },
        );

        if (response.data?.results?.length > 0) {
          return response.data.results[0].urls.regular;
        }
      } else {
        // Use Unsplash Source API (no key, but less reliable)
        const encodedQuery = encodeURIComponent(searchQuery);
        // Return a placeholder URL that uses Unsplash Source
        return `https://source.unsplash.com/400x400/?${encodedQuery}`;
      }

      return null;
    } catch (error) {
      this.logger.warn(`Failed to search Unsplash for "${query}":`, error);
      return null;
    }
  }

  /**
   * Search image from Pexels API
   */
  async searchImageFromPexels(query: string): Promise<string | null> {
    if (!this.pexelsApiKey) {
      return null;
    }

    try {
      const searchQuery = this.extractImageSearchQuery(query);
      
      const response = await axios.get(
        `${this.pexelsBaseUrl}/search`,
        {
          params: {
            query: searchQuery,
            per_page: 1,
            orientation: 'square',
          },
          headers: {
            Authorization: this.pexelsApiKey,
          },
        },
      );

      if (response.data?.photos?.length > 0) {
        return response.data.photos[0].src.medium;
      }

      return null;
    } catch (error) {
      this.logger.warn(`Failed to search Pexels for "${query}":`, error);
      return null;
    }
  }

  /**
   * Extract search query for image search from vocab meaning
   */
  private extractImageSearchQuery(meaning: string): string {
    // Extract main word from meaning (before comma, parentheses, etc.)
    let query = meaning.split(',')[0].split('(')[0].trim();
    
    // Remove common words that don't help with image search
    const stopWords = ['the', 'a', 'an', 'to', 'for', 'of', 'in', 'on', 'at'];
    const words = query.split(' ').filter(w => !stopWords.includes(w.toLowerCase()));
    query = words.join(' ');

    // Limit to 3 words max for better search results
    const queryWords = query.split(' ').slice(0, 3);
    return queryWords.join(' ');
  }

  /**
   * Search image from Yahoo Japan Image Search
   * Uses web scraping to get image URLs from Yahoo Japan search results
   * Note: Yahoo Japan doesn't have public API, so we parse HTML results
   */
  async searchImageFromYahooJP(query: string): Promise<string | null> {
    try {
      // Convert query to Japanese-friendly search term
      const searchQuery = encodeURIComponent(query);
      
      // Yahoo Japan Image Search URL
      // Format: https://search.yahoo.co.jp/image/search?p={query}
      const yahooImageSearchUrl = `https://search.yahoo.co.jp/image/search?p=${searchQuery}&ei=UTF-8`;
      
      // Fetch the search results page with proper headers
      const response = await axios.get(yahooImageSearchUrl, {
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
      
      // Method 1: Look for JSON data embedded in script tags
      // Yahoo Japan often embeds image data in JavaScript
      const scriptMatches = html.match(/<script[^>]*>(.*?)<\/script>/gs);
      if (scriptMatches) {
        for (const script of scriptMatches) {
          // Look for image URLs in JSON-like structures
          const jsonImageMatches = script.match(/"(https?:\/\/[^"]+\.(jpg|jpeg|png|webp|gif))"/gi);
          if (jsonImageMatches) {
            for (const match of jsonImageMatches.slice(0, 10)) {
              const urlMatch = match.match(/"((https?:\/\/[^"]+\.(jpg|jpeg|png|webp|gif)))"/i);
              if (urlMatch) {
                const imgUrl = urlMatch[1];
                // Filter out Yahoo's own images, logos, icons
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

      // Method 2: Look for img tags with src or data-src attributes
      // Yahoo Japan uses various attributes for lazy loading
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
            // Extract URL from src, data-src, data-original, or data-lazy
            const srcMatch = imgTag.match(/(?:src|data-src|data-original|data-lazy)=["']([^"']+)["']/i);
            if (srcMatch) {
              let imgUrl = srcMatch[1];
              
              // Handle relative URLs
              if (imgUrl.startsWith('//')) {
                imgUrl = 'https:' + imgUrl;
              } else if (imgUrl.startsWith('/')) {
                imgUrl = 'https://search.yahoo.co.jp' + imgUrl;
              }
              
              // Filter out Yahoo's own assets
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

      // Method 3: Look for background-image URLs in style attributes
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

      // Method 4: Look for JSON-LD structured data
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
          } catch (e) {
            // Continue to next method
          }
        }
      }

      this.logger.debug(`No image found for query "${query}" from Yahoo Japan`);
      return null;
    } catch (error: any) {
      this.logger.warn(`Failed to search Yahoo Japan for "${query}":`, error.message || error);
      return null;
    }
  }

  /**
   * Search image from Google Image Search (as fallback for Japanese queries)
   * Uses web scraping with Japanese locale
   */
  async searchImageFromGoogleJP(query: string): Promise<string | null> {
    try {
      // Google Image Search URL for Japanese locale
      const searchQuery = encodeURIComponent(query);
      const googleImageSearchUrl = `https://www.google.com/search?q=${searchQuery}&tbm=isch&hl=ja&gl=jp&safe=active`;
      
      const response = await axios.get(googleImageSearchUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
          'Accept-Language': 'ja,en-US;q=0.9,en;q=0.8',
          'Referer': 'https://www.google.com/',
        },
        timeout: 15000,
      });

      const html = response.data;
      
      // Method 1: Parse Google's embedded JSON data
      // Google stores image data in JavaScript variables
      const scriptMatches = html.match(/<script[^>]*>(.*?)<\/script>/gs);
      if (scriptMatches) {
        for (const script of scriptMatches) {
          // Look for image URLs in various formats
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
                  // Decode URL if needed
                  try {
                    imgUrl = decodeURIComponent(imgUrl);
                  } catch (e) {
                    // Keep original if decode fails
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

      // Method 2: Look for img tags
      const imgMatches = html.match(/<img[^>]*src=["']([^"']+)["'][^>]*>/gi);
      if (imgMatches) {
        for (const imgTag of imgMatches.slice(0, 20)) {
          const srcMatch = imgTag.match(/src=["']([^"']+)["']/);
          if (srcMatch) {
            let imgUrl = srcMatch[1];
            
            // Handle data URLs and relative URLs
            if (imgUrl.startsWith('data:')) continue;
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
    } catch (error: any) {
      this.logger.warn(`Failed to search Google JP for "${query}":`, error.message || error);
      return null;
    }
  }

  /**
   * Get image URL for vocab card
   * Tries multiple sources: Yahoo Japan, Google JP, Unsplash, Pexels
   */
  async getImageForVocab(meaning: string, kanji?: string, kana?: string): Promise<string | null> {
    // Priority 1: Try Yahoo Japan (for Japanese context)
    let imageUrl: string | null = null;
    
    // Try with kanji first (most Japanese-specific)
    if (kanji) {
      imageUrl = await this.searchImageFromYahooJP(kanji);
      if (imageUrl) return imageUrl;
    }

    // Try with kana
    if (!imageUrl && kana) {
      imageUrl = await this.searchImageFromYahooJP(kana);
      if (imageUrl) return imageUrl;
    }

    // Try with meaning (English)
    if (!imageUrl) {
      imageUrl = await this.searchImageFromYahooJP(meaning);
    }

    // Priority 2: Try Google JP (Japanese locale)
    if (!imageUrl && kanji) {
      imageUrl = await this.searchImageFromGoogleJP(kanji);
      if (imageUrl) return imageUrl;
    }

    if (!imageUrl && kana) {
      imageUrl = await this.searchImageFromGoogleJP(kana);
      if (imageUrl) return imageUrl;
    }

    if (!imageUrl) {
      imageUrl = await this.searchImageFromGoogleJP(meaning);
    }

    // Priority 3: Fallback to Unsplash
    if (!imageUrl) {
      imageUrl = await this.searchImageFromUnsplash(meaning);
    }

    // Priority 4: Fallback to Pexels
    if (!imageUrl) {
      imageUrl = await this.searchImageFromPexels(meaning);
    }

    // Last resort: Try with kanji/kana on Unsplash
    if (!imageUrl && kanji) {
      imageUrl = await this.searchImageFromUnsplash(kanji);
    }

    if (!imageUrl && kana) {
      imageUrl = await this.searchImageFromUnsplash(kana);
    }

    return imageUrl;
  }
}
