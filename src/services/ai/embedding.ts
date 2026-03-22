/**
 * 向量化服务
 * 使用Universal Sentence Encoder将文本转换为768维向量
 */

import * as tf from '@tensorflow/tfjs';
import { load } from '@tensorflow-models/universal-sentence-encoder';
import { VectorRecord } from '../../types';
import { getVectorDB } from './vectorStore';

// 性能优化：使用WebGL后端（如果在浏览器中）
if (typeof window !== 'undefined') {
  tf.setBackend('webgl').catch(() => {
    console.warn('[Embedding] WebGL不可用，使用CPU后端');
    tf.setBackend('cpu');
  });
}

class EmbeddingService {
  private model: any = null;
  private modelLoading: boolean = false;
  private modelLoadPromise: Promise<void> | null = null;
  private vectorCache: Map<string, number[]> = new Map();
  private readonly CACHE_SIZE = 1000;
  private readonly VECTOR_DIMENSION = 768;

  /**
   * 初始化并加载模型
   */
  async initialize(): Promise<void> {
    if (this.model) return;
    if (this.modelLoading) {
      return this.modelLoadPromise!;
    }

    this.modelLoading = true;
    this.modelLoadPromise = this.loadModel();
    
    try {
      await this.modelLoadPromise;
    } finally {
      this.modelLoading = false;
    }
  }

  private async loadModel(): Promise<void> {
    try {
      console.log('[Embedding] 正在加载Universal Sentence Encoder...');
      const startTime = Date.now();
      
      this.model = await load();
      
      const loadTime = Date.now() - startTime;
      console.log(`[Embedding] 模型加载完成，耗时 ${loadTime}ms`);
    } catch (error) {
      console.error('[Embedding] 模型加载失败:', error);
      throw new Error('无法加载向量化模型');
    }
  }

  /**
   * 将文本转换为向量（主API）
   * 性能目标：< 100ms/条
   */
  async embed(text: string): Promise<number[]> {
    await this.initialize();

    // 缓存检查
    const cacheKey = this.hashText(text);
    const cached = this.vectorCache.get(cacheKey);
    if (cached) {
      return [...cached]; // 返回副本
    }

    const startTime = Date.now();

    // 文本预处理
    const processedText = this.preprocessText(text);

    try {
      // 执行向量化
      const embeddings = await this.model.embed([processedText]);
      const vector = await embeddings.array();
      
      // 释放Tensor内存
      embeddings.dispose();

      const result = vector[0] as number[];
      
      // 验证维度
      if (result.length !== this.VECTOR_DIMENSION) {
        throw new Error(`向量维度错误: 期望 ${this.VECTOR_DIMENSION}, 实际 ${result.length}`);
      }

      // 更新缓存
      this.updateCache(cacheKey, result);

      const elapsed = Date.now() - startTime;
      if (elapsed > 100) {
        console.warn(`[Embedding] 向量化耗时 ${elapsed}ms，超过100ms目标`);
      }

      return result;
    } catch (error) {
      console.error('[Embedding] 向量化失败:', error);
      throw error;
    }
  }

  /**
   * 批量向量化
   * 使用批处理优化性能
   */
  async embedBatch(texts: string[]): Promise<number[][]> {
    await this.initialize();

    if (texts.length === 0) return [];

    const startTime = Date.now();
    const batchSize = 32; // 最优批处理大小
    const results: number[][] = [];

    // 分批处理
    for (let i = 0; i < texts.length; i += batchSize) {
      const batch = texts.slice(i, i + batchSize);
      const processedBatch = batch.map(t => this.preprocessText(t));

      const embeddings = await this.model.embed(processedBatch);
      const batchVectors = await embeddings.array();
      embeddings.dispose();

      results.push(...batchVectors);
    }

    const elapsed = Date.now() - startTime;
    const avgTime = elapsed / texts.length;
    console.log(`[Embedding] 批量向量化 ${texts.length} 条，平均 ${avgTime.toFixed(2)}ms/条`);

    return results;
  }

  /**
   * 保存Memo向量到数据库
   */
  async embedAndSave(memoId: string, text: string): Promise<number[]> {
    const vector = await this.embed(text);
    
    const record: VectorRecord = {
      memoId,
      vector,
      createdAt: new Date()
    };

    await getVectorDB().saveVector(record);
    return vector;
  }

  /**
   * 文本预处理
   */
  private preprocessText(text: string): string {
    return text
      .trim()
      .replace(/\s+/g, ' ') // 规范化空白字符
      .replace(/[^\u4e00-\u9fa5a-zA-Z0-9\s.,!?;:()'"\-]/g, '') // 保留中英文和基本标点
      .slice(0, 1000); // 限制长度
  }

  /**
   * 简单文本哈希（用于缓存）
   */
  private hashText(text: string): string {
    let hash = 0;
    for (let i = 0; i < text.length; i++) {
      const char = text.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return hash.toString(36);
  }

  /**
   * 更新缓存（LRU策略）
   */
  private updateCache(key: string, vector: number[]): void {
    if (this.vectorCache.size >= this.CACHE_SIZE) {
      // 删除最早的条目（简单的LRU）
      const firstKey = this.vectorCache.keys().next().value;
      this.vectorCache.delete(firstKey);
    }
    this.vectorCache.set(key, [...vector]);
  }

  /**
   * 释放资源
   */
  dispose(): void {
    if (this.model) {
      this.model = null;
    }
    this.vectorCache.clear();
    
    // 清理TensorFlow内存
    if (typeof window !== 'undefined') {
      tf.engine().startScope();
      tf.engine().endScope();
    }
  }

  /**
   * 获取模型信息
   */
  getModelInfo() {
    return {
      loaded: !!this.model,
      dimension: this.VECTOR_DIMENSION,
      cacheSize: this.vectorCache.size,
      backend: tf.getBackend()
    };
  }
}

// 单例导出
let embeddingServiceInstance: EmbeddingService | null = null;

export function getEmbeddingService(): EmbeddingService {
  if (!embeddingServiceInstance) {
    embeddingServiceInstance = new EmbeddingService();
  }
  return embeddingServiceInstance;
}

export { EmbeddingService };
export default getEmbeddingService;
