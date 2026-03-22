/**
 * 存储服务 - 向量存储与检索
 * 使用SQLite本地存储向量数据
 */

import { VectorRecord, Memo } from '../../types';

// 模拟SQLite数据库（实际项目中使用 better-sqlite3 或 sql.js）
class VectorDatabase {
  private vectors: Map<string, VectorRecord> = new Map();
  private initialized: boolean = false;

  async initialize(): Promise<void> {
    if (this.initialized) return;
    
    // 实际项目中初始化SQLite数据库
    // const sqlite3 = require('better-sqlite3');
    // this.db = new sqlite3('mindflow_vectors.db');
    // this.db.exec(`
    //   CREATE TABLE IF NOT EXISTS vectors (
    //     memoId TEXT PRIMARY KEY,
    //     vector BLOB NOT NULL,
    //     createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    //   );
    //   CREATE INDEX IF NOT EXISTS idx_vectors_created ON vectors(createdAt);
    // `);
    
    this.initialized = true;
    console.log('[VectorDB] 向量数据库初始化完成');
  }

  /**
   * 保存向量
   */
  async saveVector(record: VectorRecord): Promise<void> {
    await this.initialize();
    
    // 压缩向量以减少存储空间（使用Float32Array）
    const compressed = new Float32Array(record.vector);
    
    this.vectors.set(record.memoId, {
      ...record,
      vector: Array.from(compressed)
    });

    // 实际SQLite实现：
    // const stmt = this.db.prepare('INSERT OR REPLACE INTO vectors (memoId, vector) VALUES (?, ?)');
    // stmt.run(record.memoId, Buffer.from(new Float32Array(record.vector).buffer));
  }

  /**
   * 批量保存向量
   */
  async saveVectors(records: VectorRecord[]): Promise<void> {
    await this.initialize();
    
    // 批量插入优化
    const batchSize = 100;
    for (let i = 0; i < records.length; i += batchSize) {
      const batch = records.slice(i, i + batchSize);
      await Promise.all(batch.map(r => this.saveVector(r)));
    }

    console.log(`[VectorDB] 批量保存 ${records.length} 个向量`);
  }

  /**
   * 获取向量
   */
  async getVector(memoId: string): Promise<VectorRecord | null> {
    await this.initialize();
    return this.vectors.get(memoId) || null;
  }

  /**
   * 获取所有向量
   */
  async getAllVectors(): Promise<VectorRecord[]> {
    await this.initialize();
    return Array.from(this.vectors.values());
  }

  /**
   * 删除向量
   */
  async deleteVector(memoId: string): Promise<void> {
    await this.initialize();
    this.vectors.delete(memoId);
  }

  /**
   * 搜索相似向量（使用余弦相似度）
   */
  async searchSimilar(
    queryVector: number[], 
    limit: number = 10,
    excludeIds?: string[]
  ): Promise<Array<{ memoId: string; similarity: number }>> {
    await this.initialize();
    
    const excludeSet = new Set(excludeIds || []);
    const results: Array<{ memoId: string; similarity: number }> = [];

    for (const [memoId, record] of this.vectors) {
      if (excludeSet.has(memoId)) continue;
      
      const similarity = this.cosineSimilarity(queryVector, record.vector);
      results.push({ memoId, similarity });
    }

    // 按相似度排序并返回前N个
    return results
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, limit);
  }

  /**
   * 余弦相似度计算
   */
  private cosineSimilarity(a: number[], b: number[]): number {
    if (a.length !== b.length) {
      throw new Error('向量维度不匹配');
    }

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
   * 获取向量数量
   */
  async getCount(): Promise<number> {
    await this.initialize();
    return this.vectors.size;
  }

  /**
   * 清空数据库
   */
  async clear(): Promise<void> {
    await this.initialize();
    this.vectors.clear();
  }
}

// 单例模式
let vectorDBInstance: VectorDatabase | null = null;

export function getVectorDB(): VectorDatabase {
  if (!vectorDBInstance) {
    vectorDBInstance = new VectorDatabase();
  }
  return vectorDBInstance;
}

export { VectorDatabase };
