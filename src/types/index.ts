/**
 * MindFlow - 类型定义
 * 包含Memo、Insight等核心类型定义
 */

export interface Memo {
  id: string;
  content: string;
  createdAt: Date;
  updatedAt: Date;
  tags: string[];
  sentiment?: SentimentResult;
  vector?: number[]; // 768维向量
  metadata?: Record<string, any>;
}

export interface SentimentResult {
  emotion: 'positive' | 'negative' | 'neutral';
  score: number; // 0-1
  details?: {
    positiveScore: number;
    negativeScore: number;
    neutralScore: number;
  };
}

export interface TopicCluster {
  id: string;
  name: string;
  keywords: string[];
  memoIds: string[];
  centroid: number[];
  coherence: number; // 聚类紧密度 0-1
}

export interface Insight {
  id: string;
  type: 'weekly' | 'monthly' | 'pattern' | 'inference';
  title: string;
  content: string;
  relatedMemoIds: string[];
  generatedAt: Date;
  confidence: number; // 0-1
  metadata?: Record<string, any>;
}

export interface VectorRecord {
  memoId: string;
  vector: number[];
  createdAt: Date;
}

export interface TagRecommendation {
  tag: string;
  score: number; // 相关性分数
  source: 'content' | 'history' | 'similar';
}

export interface EmbeddingModelConfig {
  modelUrl?: string;
  dimension: number;
  batchSize: number;
}

export interface ClusteringConfig {
  algorithm: 'kmeans' | 'dbscan';
  k?: number; // K-Means的K值
  eps?: number; // DBSCAN的邻域半径
  minPts?: number; // DBSCAN的最小点数
}
