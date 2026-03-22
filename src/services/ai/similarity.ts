/**
 * 相似度计算服务
 * 基于余弦相似度实现K近邻搜索
 */

import { Memo } from '../../types';
import { getVectorDB } from '../storage/vectorStore';
import { getEmbeddingService } from './embedding';

export interface SimilarityResult {
  memo: Memo;
  similarity: number; // 0-1
  rank: number;
}

export interface SimilaritySearchOptions {
  limit?: number;
  threshold?: number; // 最小相似度阈值
  excludeSelf?: boolean;
  timeRange?: {
    start?: Date;
    end?: Date;
  };
}

class SimilarityService {
  private embeddingService = getEmbeddingService();
  private vectorDB = getVectorDB();

  /**
   * 计算两个向量之间的余弦相似度
   * 性能：O(n)，n为向量维度
   */
  cosineSimilarity(a: number[], b: number[]): number {
    if (a.length !== b.length) {
      throw new Error(`向量维度不匹配: ${a.length} vs ${b.length}`);
    }

    let dotProduct = 0;
    let normA = 0;
    let normB = 0;

    // 使用局部变量提升性能
    const len = a.length;
    for (let i = 0; i < len; i++) {
      const ai = a[i];
      const bi = b[i];
      dotProduct += ai * bi;
      normA += ai * ai;
      normB += bi * bi;
    }

    if (normA === 0 || normB === 0) return 0;

    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
  }

  /**
   * 批量计算相似度
   */
  batchCosineSimilarity(query: number[], vectors: number[][]): number[] {
    return vectors.map(v => this.cosineSimilarity(query, v));
  }

  /**
   * 欧几里得距离（备用相似度度量）
   */
  euclideanDistance(a: number[], b: number[]): number {
    if (a.length !== b.length) {
      throw new Error('向量维度不匹配');
    }

    let sum = 0;
    for (let i = 0; i < a.length; i++) {
      const diff = a[i] - b[i];
      sum += diff * diff;
    }

    return Math.sqrt(sum);
  }

  /**
   * 曼哈顿距离
   */
  manhattanDistance(a: number[], b: number[]): number {
    if (a.length !== b.length) {
      throw new Error('向量维度不匹配');
    }

    let sum = 0;
    for (let i = 0; i < a.length; i++) {
      sum += Math.abs(a[i] - b[i]);
    }

    return sum;
  }

  /**
   * 皮尔逊相关系数
   */
  pearsonCorrelation(a: number[], b: number[]): number {
    if (a.length !== b.length) {
      throw new Error('向量维度不匹配');
    }

    const n = a.length;
    let sumA = 0, sumB = 0, sumAB = 0, sumA2 = 0, sumB2 = 0;

    for (let i = 0; i < n; i++) {
      sumA += a[i];
      sumB += b[i];
      sumAB += a[i] * b[i];
      sumA2 += a[i] * a[i];
      sumB2 += b[i] * b[i];
    }

    const numerator = n * sumAB - sumA * sumB;
    const denominator = Math.sqrt((n * sumA2 - sumA * sumA) * (n * sumB2 - sumB * sumB));

    if (denominator === 0) return 0;
    return numerator / denominator;
  }

  /**
   * 查找相似MEMO（基于memoId）
   * 性能目标：< 200ms
   */
  async findSimilar(
    memoId: string,
    options: SimilaritySearchOptions = {}
  ): Promise<SimilarityResult[]> {
    const startTime = Date.now();
    const { limit = 10, threshold = 0, excludeSelf = true } = options;

    // 获取查询向量和所有向量
    const [queryRecord, allRecords] = await Promise.all([
      this.vectorDB.getVector(memoId),
      this.vectorDB.getAllVectors()
    ]);

    if (!queryRecord) {
      throw new Error(`未找到Memo ${memoId} 的向量`);
    }

    // 计算相似度
    const similarities: Array<{ memoId: string; similarity: number }> = [];
    
    for (const record of allRecords) {
      if (excludeSelf && record.memoId === memoId) continue;
      
      const similarity = this.cosineSimilarity(queryRecord.vector, record.vector);
      
      if (similarity >= threshold) {
        similarities.push({ memoId: record.memoId, similarity });
      }
    }

    // 排序并限制结果
    const topResults = similarities
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, limit);

    // TODO: 从主数据库获取完整的Memo对象
    const results: SimilarityResult[] = topResults.map((r, index) => ({
      memo: { id: r.memoId } as Memo, // 简化处理，实际应查询完整数据
      similarity: r.similarity,
      rank: index + 1
    }));

    const elapsed = Date.now() - startTime;
    if (elapsed > 200) {
      console.warn(`[Similarity] 相似度检索耗时 ${elapsed}ms，超过200ms目标`);
    }

    return results;
  }

  /**
   * 基于文本查找相似MEMO
   */
  async findSimilarByText(
    text: string,
    options: SimilaritySearchOptions = {}
  ): Promise<SimilarityResult[]> {
    const startTime = Date.now();
    const { limit = 10, threshold = 0 } = options;

    // 向量化查询文本
    const queryVector = await this.embeddingService.embed(text);

    // 搜索相似向量
    const searchResults = await this.vectorDB.searchSimilar(queryVector, limit * 2);
    
    // 过滤并排序
    const filtered = searchResults
      .filter(r => r.similarity >= threshold)
      .slice(0, limit);

    const results: SimilarityResult[] = filtered.map((r, index) => ({
      memo: { id: r.memoId } as Memo,
      similarity: r.similarity,
      rank: index + 1
    }));

    const elapsed = Date.now() - startTime;
    console.log(`[Similarity] 文本相似度检索完成，耗时 ${elapsed}ms`);

    return results;
  }

  /**
   * K近邻搜索（KNN）
   */
  async knnSearch(
    queryVector: number[],
    k: number,
    excludeIds?: string[]
  ): Promise<Array<{ memoId: string; similarity: number }>> {
    return this.vectorDB.searchSimilar(queryVector, k, excludeIds);
  }

  /**
   * 计算MEMO之间的相似度矩阵
   */
  async computeSimilarityMatrix(memoIds: string[]): Promise<number[][]> {
    const vectors: (number[] | null)[] = await Promise.all(
      memoIds.map(id => this.vectorDB.getVector(id).then(r => r?.vector || null))
    );

    const n = memoIds.length;
    const matrix: number[][] = Array(n).fill(null).map(() => Array(n).fill(0));

    for (let i = 0; i < n; i++) {
      for (let j = i; j < n; j++) {
        if (vectors[i] && vectors[j]) {
          const sim = this.cosineSimilarity(vectors[i]!, vectors[j]!);
          matrix[i][j] = sim;
          matrix[j][i] = sim;
        }
      }
    }

    return matrix;
  }

  /**
   * 获取最相似的MEMO对（用于发现关联）
   */
  async findMostSimilarPairs(threshold: number = 0.8): Promise<Array<{ memoId1: string; memoId2: string; similarity: number }>> {
    const records = await this.vectorDB.getAllVectors();
    const pairs: Array<{ memoId1: string; memoId2: string; similarity: number }> = [];

    for (let i = 0; i < records.length; i++) {
      for (let j = i + 1; j < records.length; j++) {
        const sim = this.cosineSimilarity(records[i].vector, records[j].vector);
        if (sim >= threshold) {
          pairs.push({
            memoId1: records[i].memoId,
            memoId2: records[j].memoId,
            similarity: sim
          });
        }
      }
    }

    return pairs.sort((a, b) => b.similarity - a.similarity);
  }
}

// 单例导出
let similarityServiceInstance: SimilarityService | null = null;

export function getSimilarityService(): SimilarityService {
  if (!similarityServiceInstance) {
    similarityServiceInstance = new SimilarityService();
  }
  return similarityServiceInstance;
}

export { SimilarityService };
export default getSimilarityService;
