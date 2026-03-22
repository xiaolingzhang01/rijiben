/**
 * AI服务统一导出
 * 所有AI引擎功能的入口
 */

// 导出服务类
export { EmbeddingService, getEmbeddingService } from './embedding';
export { SimilarityService, getSimilarityService } from './similarity';
export { SentimentService, getSentimentService } from './sentiment';
export { TagRecommendationService, getTagRecommendationService } from './tagRecommendation';
export { ClusteringService, getClusteringService } from './clustering';
export { InsightGenerator, getInsightGenerator } from './insightGenerator';

// 类型导出
export type { SimilarityResult, SimilaritySearchOptions } from './similarity';
export type { InsightPattern } from './insightGenerator';

// 统一AI引擎类
import { EmbeddingService, getEmbeddingService } from './embedding';
import { SimilarityService, getSimilarityService } from './similarity';
import { SentimentService, getSentimentService } from './sentiment';
import { TagRecommendationService, getTagRecommendationService } from './tagRecommendation';
import { ClusteringService, getClusteringService } from './clustering';
import { InsightGenerator, getInsightGenerator } from './insightGenerator';

import { Memo, SentimentResult, TopicCluster, Insight, VectorRecord } from '../../types';

/**
 * MindFlow AI引擎主类
 * 整合所有AI功能，提供统一的API接口
 */
export class MindFlowAI {
  public embedding: EmbeddingService;
  public similarity: SimilarityService;
  public sentiment: SentimentService;
  public tags: TagRecommendationService;
  public clustering: ClusteringService;
  public insights: InsightGenerator;

  constructor() {
    this.embedding = getEmbeddingService();
    this.similarity = getSimilarityService();
    this.sentiment = getSentimentService();
    this.tags = getTagRecommendationService();
    this.clustering = getClusteringService();
    this.insights = getInsightGenerator();
  }

  /**
   * 初始化所有AI服务
   */
  async initialize(): Promise<void> {
    console.log('[MindFlowAI] 初始化AI引擎...');
    await this.embedding.initialize();
    console.log('[MindFlowAI] AI引擎初始化完成');
  }

  /**
   * 处理新MEMO（完整流程）
   * 1. 向量化
   * 2. 情感分析
   * 3. 标签推荐
   */
  async processNewMemo(memo: Memo, existingMemos: Memo[] = []): Promise<{
    memo: Memo;
    vector: number[];
    recommendedTags: string[];
  }> {
    // 并行处理
    const [vector, sentiment, recommendedTags] = await Promise.all([
      this.embedding.embed(memo.content),
      this.sentiment.analyzeSentiment(memo.content),
      this.tags.recommendTags(memo.content, existingMemos, 5)
    ]);

    // 更新MEMO
    const processedMemo: Memo = {
      ...memo,
      vector,
      sentiment
    };

    // 保存向量
    await this.embedding.embedAndSave(memo.id, memo.content);

    return {
      memo: processedMemo,
      vector,
      recommendedTags
    };
  }

  /**
   * 搜索相似MEMO
   */
  async findSimilarMemos(memoId: string, limit: number = 10) {
    return this.similarity.findSimilar(memoId, { limit });
  }

  /**
   * 搜索相似MEMO（基于文本）
   */
  async searchByText(text: string, limit: number = 10) {
    return this.similarity.findSimilarByText(text, { limit });
  }

  /**
   * 分析MEMO情感
   */
  async analyzeSentiment(text: string): Promise<SentimentResult> {
    return this.sentiment.analyzeSentiment(text);
  }

  /**
   * 推荐标签
   */
  async recommendTags(text: string, existingMemos: Memo[] = []): Promise<string[]> {
    return this.tags.recommendTags(text, existingMemos);
  }

  /**
   * 聚类MEMO
   */
  async clusterMemos(memos: Memo[]): Promise<TopicCluster[]> {
    return this.clustering.clusterMemos(memos);
  }

  /**
   * 生成洞察
   */
  async generateInsight(
    type: 'weekly' | 'monthly' | 'pattern' | 'inference',
    memos: Memo[]
  ): Promise<Insight> {
    return this.insights.generateInsight(type, memos);
  }

  /**
   * 生成所有类型洞察
   */
  async generateAllInsights(memos: Memo[]): Promise<Insight[]> {
    return this.insights.generateInsights(['weekly', 'pattern', 'inference'], memos);
  }

  /**
   * 获取状态信息
   */
  getStatus() {
    return {
      embedding: this.embedding.getModelInfo(),
      services: {
        embedding: !!this.embedding,
        similarity: !!this.similarity,
        sentiment: !!this.sentiment,
        tags: !!this.tags,
        clustering: !!this.clustering,
        insights: !!this.insights
      }
    };
  }

  /**
   * 释放资源
   */
  dispose(): void {
    this.embedding.dispose();
  }
}

// 单例实例
let aiInstance: MindFlowAI | null = null;

export function getMindFlowAI(): MindFlowAI {
  if (!aiInstance) {
    aiInstance = new MindFlowAI();
  }
  return aiInstance;
}

// 便捷导出函数
export async function embed(text: string): Promise<number[]> {
  return getEmbeddingService().embed(text);
}

export async function findSimilar(memoId: string, limit?: number) {
  return getSimilarityService().findSimilar(memoId, { limit });
}

export async function analyzeSentiment(text: string): Promise<SentimentResult> {
  return getSentimentService().analyzeSentiment(text);
}

export async function recommendTags(text: string, existingMemos?: Memo[]): Promise<string[]> {
  return getTagRecommendationService().recommendTags(text, existingMemos);
}

export async function clusterMemos(memos: Memo[]): Promise<TopicCluster[]> {
  return getClusteringService().clusterMemos(memos);
}

export async function generateInsight(
  type: 'weekly' | 'monthly' | 'pattern' | 'inference',
  memos: Memo[]
): Promise<Insight> {
  return getInsightGenerator().generateInsight(type, memos);
}

export default getMindFlowAI;
