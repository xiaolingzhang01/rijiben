/**
 * 标签推荐服务
 * 基于内容关键词提取和历史相似MEMO推荐标签
 */

import { Memo, TagRecommendation } from '../../types';
import { getEmbeddingService } from './embedding';
import { getVectorDB } from '../storage/vectorStore';

// 常见标签库（可扩展）
const COMMON_TAGS = [
  '工作', '学习', '生活', '情感', '健康', '旅行', '美食', '运动',
  '阅读', '电影', '音乐', '家庭', '朋友', '思考', '灵感', '计划',
  '反思', '成就', '挑战', '感恩', '心情', '周末', '假期', '日常',
  'work', 'study', 'life', 'emotion', 'health', 'travel', 'food', 'sport',
  'reading', 'movie', 'music', 'family', 'friend', 'thought', 'idea', 'plan'
];

// 停用词
const STOP_WORDS = new Set([
  '的', '了', '在', '是', '我', '有', '和', '就', '不', '人', '都', '一', '一个', '上', '也', '很', '到', '说', '要', '去', '你', '会', '着', '没有', '看', '好', '自己', '这', '那', '啊', '呢', '吧', '吗', '哦', '嗯',
  'the', 'a', 'an', 'is', 'are', 'was', 'were', 'be', 'been', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should', 'may', 'might', 'must', 'shall', 'can', 'need', 'dare', 'ought', 'used', 'to', 'of', 'in', 'for', 'on', 'with', 'at', 'by', 'from', 'as', 'into', 'through', 'during', 'before', 'after', 'above', 'below', 'between', 'under', 'and', 'but', 'or', 'yet', 'so', 'if', 'because', 'although', 'though', 'while', 'where', 'when', 'that', 'which', 'who', 'whom', 'whose', 'what', 'this', 'these', 'those', 'i', 'you', 'he', 'she', 'it', 'we', 'they', 'me', 'him', 'her', 'us', 'them'
]);

class TagRecommendationService {
  private embeddingService = getEmbeddingService();
  private vectorDB = getVectorDB();
  private tagEmbeddings: Map<string, number[]> = new Map();

  /**
   * 推荐标签（主API）
   */
  async recommendTags(text: string, existingMemos: Memo[] = [], limit: number = 5): Promise<string[]> {
    // 多源标签收集
    const contentTags = await this.extractFromContent(text);
    const historyTags = await this.extractFromHistory(text, existingMemos);
    const similarTags = await this.extractFromSimilar(text, existingMemos);

    // 合并并去重，计算综合分数
    const tagScores = new Map<string, { score: number; source: Set<string> }>();

    // 内容标签权重
    for (let i = 0; i < contentTags.length; i++) {
      const tag = contentTags[i];
      const score = 1 - i * 0.1; // 排名越前分数越高
      this.updateTagScore(tagScores, tag, score * 1.0, 'content');
    }

    // 历史标签权重
    for (let i = 0; i < historyTags.length; i++) {
      const tag = historyTags[i];
      const score = 1 - i * 0.1;
      this.updateTagScore(tagScores, tag, score * 0.8, 'history');
    }

    // 相似MEMO标签权重
    for (let i = 0; i < similarTags.length; i++) {
      const tag = similarTags[i];
      const score = 1 - i * 0.1;
      this.updateTagScore(tagScores, tag, score * 0.9, 'similar');
    }

    // 排序并返回
    const sorted = Array.from(tagScores.entries())
      .sort((a, b) => b[1].score - a[1].score)
      .slice(0, limit);

    return sorted.map(([tag]) => tag);
  }

  /**
   * 从内容提取关键词作为标签
   */
  private async extractFromContent(text: string): Promise<string[]> {
    const keywords = this.extractKeywords(text);
    return keywords.slice(0, 10);
  }

  /**
   * 从历史MEMO推荐标签
   */
  private async extractFromHistory(text: string, memos: Memo[]): Promise<string[]> {
    if (memos.length === 0) return [];

    // 统计历史标签频率
    const tagFrequency = new Map<string, number>();
    
    for (const memo of memos) {
      for (const tag of memo.tags) {
        tagFrequency.set(tag, (tagFrequency.get(tag) || 0) + 1);
      }
    }

    // 按频率排序
    return Array.from(tagFrequency.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([tag]) => tag)
      .slice(0, 10);
  }

  /**
   * 从相似MEMO提取标签
   */
  private async extractFromSimilar(text: string, memos: Memo[]): Promise<string[]> {
    if (memos.length === 0) return [];

    try {
      // 向量化查询文本
      const queryVector = await this.embeddingService.embed(text);

      // 获取所有已有向量的MEMO
      const memoVectors = await Promise.all(
        memos.map(async m => ({
          memo: m,
          vector: await this.vectorDB.getVector(m.id).then(r => r?.vector)
        }))
      );

      // 计算相似度
      const withSimilarity = memoVectors
        .filter(mv => mv.vector)
        .map(mv => ({
          memo: mv.memo,
          similarity: this.cosineSimilarity(queryVector, mv.vector!)
        }))
        .sort((a, b) => b.similarity - a.similarity)
        .slice(0, 5); // 取最相似的5条

      // 收集这些MEMO的标签
      const tagSet = new Set<string>();
      for (const { memo } of withSimilarity) {
        memo.tags.forEach(tag => tagSet.add(tag));
      }

      return Array.from(tagSet).slice(0, 10);
    } catch (error) {
      console.error('[TagRecommendation] 相似MEMO标签提取失败:', error);
      return [];
    }
  }

  /**
   * 关键词提取（TF-IDF简化版）
   */
  private extractKeywords(text: string): string[] {
    // 预处理
    const cleaned = text
      .toLowerCase()
      .replace(/[^\u4e00-\u9fa5a-zA-Z\s]/g, ' ');

    // 分词
    const words = this.tokenize(cleaned);

    // 计算词频
    const wordFreq = new Map<string, number>();
    for (const word of words) {
      if (word.length < 2 || STOP_WORDS.has(word)) continue;
      wordFreq.set(word, (wordFreq.get(word) || 0) + 1);
    }

    // 过滤并排序
    return Array.from(wordFreq.entries())
      .filter(([word, freq]) => freq >= 1 && word.length >= 2)
      .sort((a, b) => b[1] - a[1])
      .map(([word]) => word)
      .slice(0, 15);
  }

  /**
   * 中文分词（简化版）
   */
  private tokenize(text: string): string[] {
    const tokens: string[] = [];
    
    // 英文分词
    const englishTokens = text.match(/[a-zA-Z]+/g) || [];
    tokens.push(...englishTokens);

    // 中文分词（二元切分）
    const chineseChars = text.match(/[\u4e00-\u9fa5]/g) || [];
    for (let i = 0; i < chineseChars.length - 1; i++) {
      tokens.push(chineseChars[i] + chineseChars[i + 1]);
    }

    return tokens;
  }

  /**
   * 更新标签分数
   */
  private updateTagScore(
    scores: Map<string, { score: number; source: Set<string> }>,
    tag: string,
    score: number,
    source: string
  ): void {
    const existing = scores.get(tag);
    if (existing) {
      existing.score += score;
      existing.source.add(source);
    } else {
      scores.set(tag, { score, source: new Set([source]) });
    }
  }

  /**
   * 余弦相似度
   */
  private cosineSimilarity(a: number[], b: number[]): number {
    let dotProduct = 0;
    let normA = 0;
    let normB = 0;

    for (let i = 0; i < a.length; i++) {
      dotProduct += a[i] * b[i];
      normA += a[i] * a[i];
      normB += b[i] * b[i];
    }

    if (normA === 0 || normB === 0) return 0;
    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
  }

  /**
   * 智能标签完成
   */
  async suggestTagCompletions(partial: string, existingTags: string[] = []): Promise<string[]> {
    const allTags = [...COMMON_TAGS, ...existingTags];
    const uniqueTags = [...new Set(allTags)];
    
    const lowerPartial = partial.toLowerCase();
    
    return uniqueTags
      .filter(tag => tag.toLowerCase().includes(lowerPartial))
      .sort((a, b) => {
        // 优先匹配开头
        const aStarts = a.toLowerCase().startsWith(lowerPartial);
        const bStarts = b.toLowerCase().startsWith(lowerPartial);
        if (aStarts && !bStarts) return -1;
        if (bStarts && !aStarts) return 1;
        return a.localeCompare(b);
      })
      .slice(0, 10);
  }

  /**
   * 获取热门标签
   */
  async getTrendingTags(memos: Memo[], limit: number = 10): Promise<Array<{ tag: string; count: number }>> {
    const tagCount = new Map<string, number>();
    
    for (const memo of memos) {
      for (const tag of memo.tags) {
        tagCount.set(tag, (tagCount.get(tag) || 0) + 1);
      }
    }

    return Array.from(tagCount.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(([tag, count]) => ({ tag, count }));
  }

  /**
   * 标签相似度推荐
   * 基于标签共现关系
   */
  async recommendRelatedTags(tag: string, memos: Memo[], limit: number = 5): Promise<string[]> {
    // 找到包含该标签的所有MEMO
    const relatedMemos = memos.filter(m => m.tags.includes(tag));
    
    if (relatedMemos.length === 0) return [];

    // 统计这些MEMO中的其他标签
    const cooccurrenceCount = new Map<string, number>();
    
    for (const memo of relatedMemos) {
      for (const otherTag of memo.tags) {
        if (otherTag !== tag) {
          cooccurrenceCount.set(otherTag, (cooccurrenceCount.get(otherTag) || 0) + 1);
        }
      }
    }

    // 计算共现率并排序
    const total = relatedMemos.length;
    return Array.from(cooccurrenceCount.entries())
      .map(([t, count]) => ({ tag: t, rate: count / total }))
      .sort((a, b) => b.rate - a.rate)
      .slice(0, limit)
      .map(r => r.tag);
  }
}

// 单例导出
let tagRecommendationServiceInstance: TagRecommendationService | null = null;

export function getTagRecommendationService(): TagRecommendationService {
  if (!tagRecommendationServiceInstance) {
    tagRecommendationServiceInstance = new TagRecommendationService();
  }
  return tagRecommendationServiceInstance;
}

export { TagRecommendationService };
export default getTagRecommendationService;
