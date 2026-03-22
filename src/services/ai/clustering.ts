/**
 * 聚类算法服务
 * 使用K-Means和DBSCAN对MEMO进行主题聚类
 */

import { Memo, TopicCluster } from '../../types';
import { getVectorDB } from '../storage/vectorStore';
import { getEmbeddingService } from './embedding';

interface VectorPoint {
  memoId: string;
  vector: number[];
}

class ClusteringService {
  private vectorDB = getVectorDB();
  private embeddingService = getEmbeddingService();

  /**
   * 对MEMO进行聚类（主API）
   * 自动选择算法并确定最佳聚类数
   */
  async clusterMemos(memos: Memo[]): Promise<TopicCluster[]> {
    if (memos.length < 3) {
      // 数据量太少，每个MEMO单独成簇
      return memos.map((memo, index) => ({
        id: `cluster-${index}`,
        name: '未分类',
        keywords: this.extractKeywords(memo.content),
        memoIds: [memo.id],
        centroid: [],
        coherence: 1.0
      }));
    }

    // 获取所有MEMO的向量
    const vectors = await this.getMemoVectors(memos);
    
    if (vectors.length < 3) {
      return this.createSingleCluster(memos, vectors);
    }

    // 自动选择聚类数（使用肘部法则简化版）
    const k = this.determineOptimalK(vectors.length);
    
    // 执行K-Means聚类
    const clusters = this.kmeans(vectors, k);
    
    // 转换为TopicCluster格式
    return this.formatClusters(clusters, vectors, memos);
  }

  /**
   * K-Means聚类算法
   */
  private kmeans(vectors: VectorPoint[], k: number, maxIterations: number = 100): Map<number, VectorPoint[]> {
    const n = vectors.length;
    const dim = vectors[0].vector.length;
    
    // 初始化质心（K-Means++改进）
    let centroids = this.kmeansPlusPlus(vectors, k);
    
    // 迭代优化
    let assignments = new Array<number>(n).fill(-1);
    let iterations = 0;
    let changed = true;

    while (changed && iterations < maxIterations) {
      changed = false;
      iterations++;

      // 分配步骤
      for (let i = 0; i < n; i++) {
        const vector = vectors[i].vector;
        let minDist = Infinity;
        let bestCluster = -1;

        for (let j = 0; j < k; j++) {
          const dist = this.euclideanDistance(vector, centroids[j]);
          if (dist < minDist) {
            minDist = dist;
            bestCluster = j;
          }
        }

        if (assignments[i] !== bestCluster) {
          assignments[i] = bestCluster;
          changed = true;
        }
      }

      // 更新步骤
      const newCentroids = Array(k).fill(null).map(() => Array(dim).fill(0));
      const counts = Array(k).fill(0);

      for (let i = 0; i < n; i++) {
        const cluster = assignments[i];
        counts[cluster]++;
        for (let d = 0; d < dim; d++) {
          newCentroids[cluster][d] += vectors[i].vector[d];
        }
      }

      for (let j = 0; j < k; j++) {
        if (counts[j] > 0) {
          for (let d = 0; d < dim; d++) {
            newCentroids[j][d] /= counts[j];
          }
          centroids[j] = newCentroids[j];
        }
      }
    }

    console.log(`[Clustering] K-Means收敛，迭代 ${iterations} 次`);

    // 构建聚类结果
    const clusters = new Map<number, VectorPoint[]>();
    for (let i = 0; i < n; i++) {
      const cluster = assignments[i];
      if (!clusters.has(cluster)) {
        clusters.set(cluster, []);
      }
      clusters.get(cluster)!.push(vectors[i]);
    }

    return clusters;
  }

  /**
   * K-Means++初始化
   */
  private kmeansPlusPlus(vectors: VectorPoint[], k: number): number[][] {
    const n = vectors.length;
    const centroids: number[][] = [];
    
    // 随机选择第一个质心
    centroids.push([...vectors[Math.floor(Math.random() * n)].vector]);

    for (let i = 1; i < k; i++) {
      const distances = vectors.map(v => {
        let minDist = Infinity;
        for (const c of centroids) {
          const dist = this.euclideanDistance(v.vector, c);
          minDist = Math.min(minDist, dist);
        }
        return minDist * minDist; // 使用距离平方
      });

      const sumDist = distances.reduce((a, b) => a + b, 0);
      const probabilities = distances.map(d => d / sumDist);

      // 轮盘赌选择
      let rand = Math.random();
      let cumulative = 0;
      let selected = 0;

      for (let j = 0; j < n; j++) {
        cumulative += probabilities[j];
        if (rand <= cumulative) {
          selected = j;
          break;
        }
      }

      centroids.push([...vectors[selected].vector]);
    }

    return centroids;
  }

  /**
   * DBSCAN聚类（备用算法）
   */
  private dbscan(vectors: VectorPoint[], eps: number, minPts: number): Map<number, VectorPoint[]> {
    const n = vectors.length;
    const visited = new Array<boolean>(n).fill(false);
    const clustered = new Array<boolean>(n).fill(false);
    const assignments = new Array<number>(n).fill(-1);
    let clusterId = 0;

    for (let i = 0; i < n; i++) {
      if (visited[i]) continue;
      visited[i] = true;

      const neighbors = this.regionQuery(vectors, i, eps);
      
      if (neighbors.length < minPts) {
        assignments[i] = -1; // 噪声点
      } else {
        this.expandCluster(vectors, i, neighbors, clusterId, eps, minPts, visited, clustered, assignments);
        clusterId++;
      }
    }

    // 构建聚类结果
    const clusters = new Map<number, VectorPoint[]>();
    for (let i = 0; i < n; i++) {
      if (assignments[i] >= 0) {
        if (!clusters.has(assignments[i])) {
          clusters.set(assignments[i], []);
        }
        clusters.get(assignments[i])!.push(vectors[i]);
      }
    }

    return clusters;
  }

  /**
   * DBSCAN区域查询
   */
  private regionQuery(vectors: VectorPoint[], idx: number, eps: number): number[] {
    const neighbors: number[] = [];
    for (let i = 0; i < vectors.length; i++) {
      if (this.euclideanDistance(vectors[idx].vector, vectors[i].vector) <= eps) {
        neighbors.push(i);
      }
    }
    return neighbors;
  }

  /**
   * DBSCAN扩展聚类
   */
  private expandCluster(
    vectors: VectorPoint[],
    coreIdx: number,
    neighbors: number[],
    clusterId: number,
    eps: number,
    minPts: number,
    visited: boolean[],
    clustered: boolean[],
    assignments: number[]
  ): void {
    assignments[coreIdx] = clusterId;
    clustered[coreIdx] = true;

    let i = 0;
    while (i < neighbors.length) {
      const neighborIdx = neighbors[i];

      if (!visited[neighborIdx]) {
        visited[neighborIdx] = true;
        const neighborNeighbors = this.regionQuery(vectors, neighborIdx, eps);
        
        if (neighborNeighbors.length >= minPts) {
          neighbors.push(...neighborNeighbors);
        }
      }

      if (!clustered[neighborIdx]) {
        assignments[neighborIdx] = clusterId;
        clustered[neighborIdx] = true;
      }

      i++;
    }
  }

  /**
   * 确定最优聚类数
   */
  private determineOptimalK(n: number): number {
    // 简化版：基于数据量确定
    if (n <= 10) return Math.max(2, Math.floor(n / 2));
    if (n <= 50) return Math.min(5, Math.floor(n / 5));
    if (n <= 200) return Math.min(10, Math.floor(n / 10));
    return Math.min(20, Math.floor(Math.sqrt(n)));
  }

  /**
   * 格式化聚类结果
   */
  private formatClusters(
    clusters: Map<number, VectorPoint[]>,
    allVectors: VectorPoint[],
    memos: Memo[]
  ): TopicCluster[] {
    const memoMap = new Map(memos.map(m => [m.id, m]));
    const result: TopicCluster[] = [];

    for (const [clusterId, points] of clusters) {
      if (points.length === 0) continue;

      // 计算质心
      const centroid = this.computeCentroid(points.map(p => p.vector));
      
      // 获取MEMO内容
      const clusterMemos = points
        .map(p => memoMap.get(p.memoId))
        .filter((m): m is Memo => !!m);

      // 提取关键词
      const allContent = clusterMemos.map(m => m.content).join(' ');
      const keywords = this.extractKeywords(allContent);

      // 生成主题名称
      const name = this.generateTopicName(clusterMemos, keywords);

      // 计算聚类紧密度
      const coherence = this.computeCoherence(points.map(p => p.vector), centroid);

      result.push({
        id: `cluster-${clusterId}`,
        name,
        keywords,
        memoIds: points.map(p => p.memoId),
        centroid,
        coherence
      });
    }

    return result.sort((a, b) => b.coherence - a.coherence);
  }

  /**
   * 生成主题名称
   */
  private generateTopicName(memos: Memo[], keywords: string[]): string {
    if (keywords.length > 0) {
      // 使用前两个关键词
      return keywords.slice(0, 2).join('·');
    }
    
    // 基于时间生成
    const dates = memos.map(m => m.createdAt);
    const earliest = new Date(Math.min(...dates.map(d => d.getTime())));
    const latest = new Date(Math.max(...dates.map(d => d.getTime())));
    
    if (earliest.toDateString() === latest.toDateString()) {
      return `${earliest.getMonth() + 1}月${earliest.getDate()}日`;
    }
    
    return '主题 ' + Math.random().toString(36).substr(2, 4);
  }

  /**
   * 提取关键词
   */
  private extractKeywords(text: string): string[] {
    // 简单TF统计
    const words = text.toLowerCase()
      .replace(/[^\u4e00-\u9fa5a-zA-Z]/g, ' ')
      .split(/\s+/)
      .filter(w => w.length >= 2);

    const freq = new Map<string, number>();
    for (const w of words) {
      freq.set(w, (freq.get(w) || 0) + 1);
    }

    return Array.from(freq.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([w]) => w);
  }

  /**
   * 计算质心
   */
  private computeCentroid(vectors: number[][]): number[] {
    const n = vectors.length;
    const dim = vectors[0].length;
    const centroid = Array(dim).fill(0);

    for (const v of vectors) {
      for (let i = 0; i < dim; i++) {
        centroid[i] += v[i];
      }
    }

    return centroid.map(c => c / n);
  }

  /**
   * 计算聚类紧密度（平均余弦相似度）
   */
  private computeCoherence(vectors: number[][], centroid: number[]): number {
    let totalSim = 0;
    for (const v of vectors) {
      totalSim += this.cosineSimilarity(v, centroid);
    }
    return totalSim / vectors.length;
  }

  /**
   * 获取MEMO向量
   */
  private async getMemoVectors(memos: Memo[]): Promise<VectorPoint[]> {
    const vectors: VectorPoint[] = [];

    for (const memo of memos) {
      if (memo.vector) {
        vectors.push({ memoId: memo.id, vector: memo.vector });
      } else {
        // 从数据库获取或重新计算
        const record = await this.vectorDB.getVector(memo.id);
        if (record) {
          vectors.push({ memoId: memo.id, vector: record.vector });
        }
      }
    }

    return vectors;
  }

  /**
   * 创建单簇（当数据量太少时）
   */
  private createSingleCluster(memos: Memo[], vectors: VectorPoint[]): TopicCluster[] {
    const allContent = memos.map(m => m.content).join(' ');
    const keywords = this.extractKeywords(allContent);
    const centroid = vectors.length > 0 ? this.computeCentroid(vectors.map(v => v.vector)) : [];

    return [{
      id: 'cluster-0',
      name: keywords.slice(0, 2).join('·') || '所有MEMO',
      keywords,
      memoIds: memos.map(m => m.id),
      centroid,
      coherence: 1.0
    }];
  }

  /**
   * 欧几里得距离
   */
  private euclideanDistance(a: number[], b: number[]): number {
    let sum = 0;
    for (let i = 0; i < a.length; i++) {
      const diff = a[i] - b[i];
      sum += diff * diff;
    }
    return Math.sqrt(sum);
  }

  /**
   * 余弦相似度
   */
  private cosineSimilarity(a: number[], b: number[]): number {
    let dot = 0, normA = 0, normB = 0;
    for (let i = 0; i < a.length; i++) {
      dot += a[i] * b[i];
      normA += a[i] * a[i];
      normB += b[i] * b[i];
    }
    if (normA === 0 || normB === 0) return 0;
    return dot / (Math.sqrt(normA) * Math.sqrt(normB));
  }

  /**
   * 层次聚类（备用）
   */
  async hierarchicalCluster(memos: Memo[], targetClusters: number): Promise<TopicCluster[]> {
    const vectors = await this.getMemoVectors(memos);
    
    if (vectors.length <= targetClusters) {
      return this.formatClusters(
        new Map(vectors.map((v, i) => [i, [v]])),
        vectors,
        memos
      );
    }

    // 初始：每个点一个簇
    let clusters: VectorPoint[][] = vectors.map(v => [v]);

    // 凝聚过程
    while (clusters.length > targetClusters) {
      let minDist = Infinity;
      let toMerge: [number, number] = [0, 1];

      // 找到最近的两个簇
      for (let i = 0; i < clusters.length; i++) {
        for (let j = i + 1; j < clusters.length; j++) {
          const dist = this.clusterDistance(clusters[i], clusters[j]);
          if (dist < minDist) {
            minDist = dist;
            toMerge = [i, j];
          }
        }
      }

      // 合并
      const [i, j] = toMerge;
      clusters[i] = [...clusters[i], ...clusters[j]];
      clusters.splice(j, 1);
    }

    const clusterMap = new Map(clusters.map((c, i) => [i, c]));
    return this.formatClusters(clusterMap, vectors, memos);
  }

  /**
   * 簇间距离（平均链接）
   */
  private clusterDistance(a: VectorPoint[], b: VectorPoint[]): number {
    let totalDist = 0;
    let count = 0;
    
    for (const p1 of a) {
      for (const p2 of b) {
        totalDist += this.euclideanDistance(p1.vector, p2.vector);
        count++;
      }
    }
    
    return count > 0 ? totalDist / count : Infinity;
  }
}

// 单例导出
let clusteringServiceInstance: ClusteringService | null = null;

export function getClusteringService(): ClusteringService {
  if (!clusteringServiceInstance) {
    clusteringServiceInstance = new ClusteringService();
  }
  return clusteringServiceInstance;
}

export { ClusteringService };
export default getClusteringService;
