/**
 * 情感分析服务
 * 基于规则+轻量模型识别文本情感倾向
 */

import { SentimentResult, Memo } from '../../types';

// 情感词典
const SENTIMENT_DICT = {
  positive: [
    // 中文积极词汇
    '开心', '快乐', '幸福', '美好', '优秀', '棒', '赞', '喜欢', '爱', '满意',
    '惊喜', '感动', '温暖', '舒服', '顺利', '成功', '进步', '收获', '感谢', '期待',
    '兴奋', '激动', '自豪', '欣慰', '轻松', '愉快', '欢乐', '甜蜜', '美好', '精彩',
    '赞', '棒', '优秀', '出色', '完美', '厉害', '牛', '强', '好', '不错',
    'happy', 'good', 'great', 'excellent', 'amazing', 'wonderful', 'love', 'like',
    'awesome', 'fantastic', 'perfect', 'beautiful', 'best', 'joy', 'excited', 'glad'
  ],
  negative: [
    // 中文消极词汇
    '难过', '伤心', '失望', '糟糕', '痛苦', '累', '烦', '讨厌', '恨', '不满',
    '焦虑', '压力', '担心', '害怕', '恐惧', '孤独', '无助', '委屈', '生气', '愤怒',
    '遗憾', '后悔', '失落', '沮丧', '郁闷', '疲惫', '困难', '挫折', '失败', '麻烦',
    '差', '烂', '糟', '坏', '弱', '惨', '疼', '痛', '哭', '泪',
    'sad', 'bad', 'terrible', 'awful', 'hate', 'angry', 'disappointed', 'worried',
    'anxious', 'stressed', 'frustrated', 'depressed', 'upset', 'annoyed', 'pain',
    'hurt', 'cry', 'tired', 'exhausted', 'boring', 'difficult', 'hard'
  ],
  intensifiers: [
    // 程度副词（增强情感强度）
    '很', '非常', '特别', '超级', '极其', '格外', '十分', '相当', '太', '最',
    '真的', '实在', '确实', '绝对', '完全', '十分', '万分', '特别',
    'very', 'really', 'so', 'extremely', 'quite', 'too', 'totally', 'absolutely'
  ],
  negations: [
    // 否定词（反转情感极性）
    '不', '没', '无', '非', '勿', '别', '没有', '不是', '不能', '不会',
    '不再', '从未', '毫无', '决不', '并非',
    'not', 'no', 'never', 'none', 'nothing', 'nobody', 'nowhere', 'neither', 'nor'
  ]
};

// 表情符号情感映射
const EMOJI_SENTIMENT: Record<string, 'positive' | 'negative' | 'neutral'> = {
  '😀': 'positive', '😃': 'positive', '😄': 'positive', '😁': 'positive', '😊': 'positive',
  '🙂': 'positive', '😉': 'positive', '😍': 'positive', '🥰': 'positive', '😘': 'positive',
  '🤗': 'positive', '🤩': 'positive', '🥳': 'positive', '😎': 'positive', '👍': 'positive',
  '❤️': 'positive', '💖': 'positive', '💕': 'positive', '💗': 'positive', '🎉': 'positive',
  '✨': 'positive', '🌟': 'positive', '💪': 'positive', '🔥': 'positive', '💯': 'positive',
  
  '😢': 'negative', '😭': 'negative', '😞': 'negative', '😔': 'negative', '😟': 'negative',
  '😕': 'negative', '🙁': 'negative', '☹️': 'negative', '😫': 'negative', '😩': 'negative',
  '😤': 'negative', '😠': 'negative', '😡': 'negative', '🤬': 'negative', '👎': 'negative',
  '💔': 'negative', '😰': 'negative', '😨': 'negative', '😱': 'negative', '😣': 'negative',
  '😖': 'negative', '😓': 'negative', '😥': 'negative', '😪': 'negative', '💀': 'negative'
};

class SentimentService {
  /**
   * 分析文本情感（主API）
   */
  async analyzeSentiment(text: string): Promise<SentimentResult> {
    if (!text || text.trim().length === 0) {
      return { emotion: 'neutral', score: 0.5 };
    }

    // 多维度分析
    const wordScore = this.analyzeWords(text);
    const emojiScore = this.analyzeEmojis(text);
    const punctuationScore = this.analyzePunctuation(text);

    // 加权融合
    const finalScore = this.fuseScores([
      { score: wordScore, weight: 0.6 },
      { score: emojiScore, weight: 0.3 },
      { score: punctuationScore, weight: 0.1 }
    ]);

    const emotion = this.scoreToEmotion(finalScore);

    return {
      emotion,
      score: finalScore,
      details: {
        positiveScore: Math.max(0, finalScore - 0.5) * 2,
        negativeScore: Math.max(0, 0.5 - finalScore) * 2,
        neutralScore: 1 - Math.abs(finalScore - 0.5) * 2
      }
    };
  }

  /**
   * 批量分析
   */
  async analyzeBatch(texts: string[]): Promise<SentimentResult[]> {
    return Promise.all(texts.map(t => this.analyzeSentiment(t)));
  }

  /**
   * 分析Memo情感并附加到对象
   */
  async analyzeMemo(memo: Memo): Promise<Memo> {
    const sentiment = await this.analyzeSentiment(memo.content);
    return { ...memo, sentiment };
  }

  /**
   * 基于词汇的情感分析
   * 返回0-1的分数，0.5为中性
   */
  private analyzeWords(text: string): number {
    const words = this.tokenize(text);
    let positiveCount = 0;
    let negativeCount = 0;
    let totalWeight = 0;

    for (let i = 0; i < words.length; i++) {
      const word = words[i];
      let weight = 1;

      // 检查程度副词
      if (i > 0 && SENTIMENT_DICT.intensifiers.includes(words[i - 1])) {
        weight = 1.5;
      }

      // 检查否定词（反转极性）
      let isNegated = false;
      const lookbackStart = Math.max(0, i - 3);
      for (let j = lookbackStart; j < i; j++) {
        if (SENTIMENT_DICT.negations.includes(words[j])) {
          isNegated = !isNegated; // 双重否定
        }
      }

      if (SENTIMENT_DICT.positive.includes(word)) {
        if (isNegated) {
          negativeCount += weight;
        } else {
          positiveCount += weight;
        }
        totalWeight += weight;
      } else if (SENTIMENT_DICT.negative.includes(word)) {
        if (isNegated) {
          positiveCount += weight;
        } else {
          negativeCount += weight;
        }
        totalWeight += weight;
      }
    }

    if (totalWeight === 0) return 0.5;

    // 计算分数 (0-1)
    const netScore = (positiveCount - negativeCount) / totalWeight;
    return Math.max(0, Math.min(1, 0.5 + netScore * 0.5));
  }

  /**
   * 基于表情符号的分析
   */
  private analyzeEmojis(text: string): number {
    let positive = 0;
    let negative = 0;

    for (const char of text) {
      const sentiment = EMOJI_SENTIMENT[char];
      if (sentiment === 'positive') positive++;
      if (sentiment === 'negative') negative++;
    }

    const total = positive + negative;
    if (total === 0) return 0.5;

    return positive / total;
  }

  /**
   * 基于标点的分析
   */
  private analyzePunctuation(text: string): number {
    const exclamationCount = (text.match(/!/g) || []).length;
    const questionCount = (text.match(/\?/g) || []).length;
    const ellipsisCount = (text.match(/…|\.\.\./g) || []).length;

    // 感叹号偏向积极，问号和省略号偏向中性/消极
    if (exclamationCount > questionCount + ellipsisCount) {
      return 0.6;
    } else if (questionCount + ellipsisCount > exclamationCount) {
      return 0.4;
    }
    return 0.5;
  }

  /**
   * 融合多个分数
   */
  private fuseScores(scores: Array<{ score: number; weight: number }>): number {
    let weightedSum = 0;
    let totalWeight = 0;

    for (const { score, weight } of scores) {
      weightedSum += score * weight;
      totalWeight += weight;
    }

    return weightedSum / totalWeight;
  }

  /**
   * 分数转换为情感类型
   */
  private scoreToEmotion(score: number): 'positive' | 'negative' | 'neutral' {
    if (score > 0.6) return 'positive';
    if (score < 0.4) return 'negative';
    return 'neutral';
  }

  /**
   * 简单分词（中英文混合）
   */
  private tokenize(text: string): string[] {
    // 中文分词：按字和常用词
    const chineseWords: string[] = [];
    const chars = text.split('');
    
    for (let i = 0; i < chars.length; i++) {
      // 单字
      chineseWords.push(chars[i]);
      
      // 双字词
      if (i < chars.length - 1) {
        chineseWords.push(chars[i] + chars[i + 1]);
      }
      
      // 三字词
      if (i < chars.length - 2) {
        chineseWords.push(chars[i] + chars[i + 1] + chars[i + 2]);
      }
    }

    // 英文分词
    const englishWords = text
      .toLowerCase()
      .replace(/[^a-zA-Z\s]/g, ' ')
      .split(/\s+/)
      .filter(w => w.length > 0);

    return [...chineseWords, ...englishWords];
  }

  /**
   * 获取情感趋势
   */
  async getSentimentTrend(memos: Memo[], windowSize: number = 7): Promise<Array<{ date: Date; sentiment: number }>> {
    const sortedMemos = [...memos].sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
    const results: Array<{ date: Date; sentiment: number }> = [];

    for (let i = 0; i < sortedMemos.length; i += windowSize) {
      const window = sortedMemos.slice(i, i + windowSize);
      const sentiments = await this.analyzeBatch(window.map(m => m.content));
      const avgSentiment = sentiments.reduce((sum, s) => sum + s.score, 0) / sentiments.length;
      
      results.push({
        date: window[window.length - 1].createdAt,
        sentiment: avgSentiment
      });
    }

    return results;
  }

  /**
   * 情感统计
   */
  async getSentimentStats(memos: Memo[]): Promise<{
    positive: number;
    negative: number;
    neutral: number;
    averageScore: number;
  }> {
    const sentiments = await this.analyzeBatch(memos.map(m => m.content));
    
    let positive = 0, negative = 0, neutral = 0;
    let totalScore = 0;

    for (const s of sentiments) {
      if (s.emotion === 'positive') positive++;
      else if (s.emotion === 'negative') negative++;
      else neutral++;
      totalScore += s.score;
    }

    return {
      positive,
      negative,
      neutral,
      averageScore: sentiments.length > 0 ? totalScore / sentiments.length : 0.5
    };
  }
}

// 单例导出
let sentimentServiceInstance: SentimentService | null = null;

export function getSentimentService(): SentimentService {
  if (!sentimentServiceInstance) {
    sentimentServiceInstance = new SentimentService();
  }
  return sentimentServiceInstance;
}

export { SentimentService };
export default getSentimentService;
