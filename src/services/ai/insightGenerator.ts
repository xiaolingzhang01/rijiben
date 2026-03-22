/**
 * 洞察生成服务
 * 生成各种类型的数据洞察
 */

import { Memo, Insight, SentimentResult } from '../../types';
import { getSentimentService } from './sentiment';
import { getClusteringService } from './clustering';
import { getSimilarityService } from './similarity';

export interface InsightPattern {
  type: 'trend' | 'correlation' | 'anomaly' | 'habit';
  description: string;
  confidence: number;
  data: any;
}

class InsightGenerator {
  private sentimentService = getSentimentService();
  private clusteringService = getClusteringService();
  private similarityService = getSimilarityService();

  /**
   * 生成洞察（主API）
   */
  async generateInsight(
    type: 'weekly' | 'monthly' | 'pattern' | 'inference',
    memos: Memo[]
  ): Promise<Insight> {
    switch (type) {
      case 'weekly':
        return this.generateWeeklyInsight(memos);
      case 'monthly':
        return this.generateMonthlyInsight(memos);
      case 'pattern':
        return this.generatePatternInsight(memos);
      case 'inference':
        return this.generateInferenceInsight(memos);
      default:
        throw new Error(`未知洞察类型: ${type}`);
    }
  }

  /**
   * 生成周度洞察
   */
  private async generateWeeklyInsight(memos: Memo[]): Promise<Insight> {
    const analysis = await this.analyzeWeeklyData(memos);
    
    return {
      id: `weekly-${Date.now()}`,
      type: 'weekly',
      title: this.generateWeeklyTitle(analysis),
      content: this.generateWeeklyContent(analysis),
      relatedMemoIds: analysis.keyMemos.map(m => m.id),
      generatedAt: new Date(),
      confidence: analysis.confidence,
      metadata: { analysis }
    };
  }

  /**
   * 生成月度洞察
   */
  private async generateMonthlyInsight(memos: Memo[]): Promise<Insight> {
    const analysis = await this.analyzeMonthlyData(memos);
    
    return {
      id: `monthly-${Date.now()}`,
      type: 'monthly',
      title: this.generateMonthlyTitle(analysis),
      content: this.generateMonthlyContent(analysis),
      relatedMemoIds: analysis.keyMemos.map(m => m.id),
      generatedAt: new Date(),
      confidence: analysis.confidence,
      metadata: { analysis }
    };
  }

  /**
   * 生成模式洞察
   */
  private async generatePatternInsight(memos: Memo[]): Promise<Insight> {
    const patterns = await this.discoverPatterns(memos);
    
    return {
      id: `pattern-${Date.now()}`,
      type: 'pattern',
      title: '发现你的生活模式',
      content: this.formatPatterns(patterns),
      relatedMemoIds: patterns.flatMap(p => p.relatedMemoIds || []),
      generatedAt: new Date(),
      confidence: patterns.length > 0 
        ? patterns.reduce((sum, p) => sum + p.confidence, 0) / patterns.length 
        : 0,
      metadata: { patterns }
    };
  }

  /**
   * 生成推理洞察
   */
  private async generateInferenceInsight(memos: Memo[]): Promise<Insight> {
    const inferences = await this.makeInferences(memos);
    
    return {
      id: `inference-${Date.now()}`,
      type: 'inference',
      title: '深度分析',
      content: this.formatInferences(inferences),
      relatedMemoIds: inferences.flatMap(i => i.relatedMemoIds || []),
      generatedAt: new Date(),
      confidence: inferences.length > 0 
        ? inferences.reduce((sum, i) => sum + i.confidence, 0) / inferences.length 
        : 0,
      metadata: { inferences }
    };
  }

  /**
   * 分析周度数据
   */
  private async analyzeWeeklyData(memos: Memo[]) {
    const sentiments = await this.sentimentService.analyzeBatch(memos.map(m => m.content));
    
    // 按天分组统计
    const dayStats = new Map<number, { count: number; sentiments: number[] }>();
    
    for (let i = 0; i < memos.length; i++) {
      const day = memos[i].createdAt.getDay();
      if (!dayStats.has(day)) {
        dayStats.set(day, { count: 0, sentiments: [] });
      }
      const stat = dayStats.get(day)!;
      stat.count++;
      stat.sentiments.push(sentiments[i].score);
    }

    // 计算指标
    const avgSentiment = sentiments.reduce((sum, s) => sum + s.score, 0) / sentiments.length;
    const bestDay = Array.from(dayStats.entries())
      .sort((a, b) => {
        const avgA = a[1].sentiments.reduce((s, v) => s + v, 0) / a[1].sentiments.length;
        const avgB = b[1].sentiments.reduce((s, v) => s + v, 0) / b[1].sentiments.length;
        return avgB - avgA;
      })[0];

    const tagCount = new Map<string, number>();
    for (const memo of memos) {
      for (const tag of memo.tags) {
        tagCount.set(tag, (tagCount.get(tag) || 0) + 1);
      }
    }

    const topTags = Array.from(tagCount.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([tag]) => tag);

    return {
      totalMemos: memos.length,
      avgSentiment,
      bestDay: bestDay ? ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][bestDay[0]] : null,
      topTags,
      keyMemos: memos.slice(0, 5),
      confidence: Math.min(0.9, memos.length / 10)
    };
  }

  /**
   * 分析月度数据
   */
  private async analyzeMonthlyData(memos: Memo[]) {
    const sentiments = await this.sentimentService.analyzeBatch(memos.map(m => m.content));
    const clusters = await this.clusteringService.clusterMemos(memos);

    // 情感趋势
    const sentimentTrend = sentiments.map((s, i) => ({
      date: memos[i].createdAt,
      score: s.score
    }));

    // 识别情感高峰和低谷
    const maxSentiment = Math.max(...sentiments.map(s => s.score));
    const minSentiment = Math.min(...sentiments.map(s => s.score));
    
    const peakMemo = memos[sentiments.findIndex(s => s.score === maxSentiment)];
    const valleyMemo = memos[sentiments.findIndex(s => s.score === minSentiment)];

    return {
      totalMemos: memos.length,
      avgSentiment: sentiments.reduce((sum, s) => sum + s.score, 0) / sentiments.length,
      sentimentTrend,
      peakDay: peakMemo?.createdAt,
      valleyDay: valleyMemo?.createdAt,
      topicClusters: clusters.slice(0, 3),
      keyMemos: [peakMemo, valleyMemo].filter(Boolean),
      confidence: Math.min(0.95, memos.length / 20)
    };
  }

  /**
   * 发现模式
   */
  private async discoverPatterns(memos: Memo[]): Promise<InsightPattern[]> {
    const patterns: InsightPattern[] = [];

    // 1. 时间模式
    const timePattern = this.findTimePattern(memos);
    if (timePattern) patterns.push(timePattern);

    // 2. 情感模式
    const sentimentPattern = await this.findSentimentPattern(memos);
    if (sentimentPattern) patterns.push(sentimentPattern);

    // 3. 标签关联模式
    const tagPattern = this.findTagPattern(memos);
    if (tagPattern) patterns.push(tagPattern);

    // 4. 内容相似模式
    const similarityPattern = await this.findSimilarityPattern(memos);
    if (similarityPattern) patterns.push(similarityPattern);

    return patterns;
  }

  /**
   * 寻找时间模式
   */
  private findTimePattern(memos: Memo[]): InsightPattern | null {
    const hourCount = new Map<number, number>();
    
    for (const memo of memos) {
      const hour = memo.createdAt.getHours();
      hourCount.set(hour, (hourCount.get(hour) || 0) + 1);
    }

    const maxHour = Array.from(hourCount.entries())
      .sort((a, b) => b[1] - a[1])[0];

    if (maxHour && maxHour[1] >= memos.length * 0.3) {
      const timeStr = `${maxHour[0]}:00`;
      return {
        type: 'habit',
        description: `你经常在${timeStr}左右记录MEMO，这已成为你的习惯`,
        confidence: maxHour[1] / memos.length,
        data: { peakHour: maxHour[0], count: maxHour[1] }
      };
    }

    return null;
  }

  /**
   * 寻找情感模式
   */
  private async findSentimentPattern(memos: Memo[]): Promise<InsightPattern | null> {
    const sentiments = await this.sentimentService.analyzeBatch(memos.map(m => m.content));
    
    const positiveCount = sentiments.filter(s => s.emotion === 'positive').length;
    const negativeCount = sentiments.filter(s => s.emotion === 'negative').length;
    const total = sentiments.length;

    if (positiveCount > total * 0.6) {
      return {
        type: 'trend',
        description: '这段时间你的情绪整体偏积极，保持了良好的心态',
        confidence: positiveCount / total,
        data: { positiveRatio: positiveCount / total }
      };
    }

    if (negativeCount > total * 0.5) {
      return {
        type: 'trend',
        description: '最近你的情绪有些低落，也许需要更多休息和放松',
        confidence: negativeCount / total,
        data: { negativeRatio: negativeCount / total }
      };
    }

    return null;
  }

  /**
   * 寻找标签模式
   */
  private findTagPattern(memos: Memo[]): InsightPattern | null {
    const tagPairs = new Map<string, number>();
    
    for (const memo of memos) {
      const tags = memo.tags;
      for (let i = 0; i < tags.length; i++) {
        for (let j = i + 1; j < tags.length; j++) {
          const key = [tags[i], tags[j]].sort().join('|');
          tagPairs.set(key, (tagPairs.get(key) || 0) + 1);
        }
      }
    }

    const maxPair = Array.from(tagPairs.entries())
      .sort((a, b) => b[1] - a[1])[0];

    if (maxPair && maxPair[1] >= 3) {
      const [tag1, tag2] = maxPair[0].split('|');
      return {
        type: 'correlation',
        description: `"${tag1}"和"${tag2}"经常同时出现，它们在你的生活中密切相关`,
        confidence: Math.min(0.9, maxPair[1] / 10),
        data: { tags: [tag1, tag2], cooccurrence: maxPair[1] }
      };
    }

    return null;
  }

  /**
   * 寻找相似性模式
   */
  private async findSimilarityPattern(memos: Memo[]): Promise<InsightPattern | null> {
    // 查找相似MEMO对
    const similarPairs = await this.similarityService.findMostSimilarPairs(0.85);
    
    if (similarPairs.length >= 3) {
      return {
        type: 'correlation',
        description: `发现了 ${similarPairs.length} 组内容相似的MEMO，你的某些想法在重复出现`,
        confidence: Math.min(0.8, similarPairs.length / 10),
        data: { pairCount: similarPairs.length, topPairs: similarPairs.slice(0, 5) }
      };
    }

    return null;
  }

  /**
   * 进行推理
   */
  private async makeInferences(memos: Memo[]): Promise<InsightPattern[]> {
    const inferences: InsightPattern[] = [];

    // 1. 情感变化推理
    const sentimentChange = await this.inferSentimentChange(memos);
    if (sentimentChange) inferences.push(sentimentChange);

    // 2. 主题关注推理
    const topicFocus = await this.inferTopicFocus(memos);
    if (topicFocus) inferences.push(topicFocus);

    return inferences;
  }

  /**
   * 推理情感变化
   */
  private async inferSentimentChange(memos: Memo[]): Promise<InsightPattern | null> {
    if (memos.length < 5) return null;

    const sorted = [...memos].sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
    const mid = Math.floor(sorted.length / 2);
    
    const firstHalf = sorted.slice(0, mid);
    const secondHalf = sorted.slice(mid);

    const firstSentiments = await this.sentimentService.analyzeBatch(firstHalf.map(m => m.content));
    const secondSentiments = await this.sentimentService.analyzeBatch(secondHalf.map(m => m.content));

    const firstAvg = firstSentiments.reduce((s, v) => s + v.score, 0) / firstSentiments.length;
    const secondAvg = secondSentiments.reduce((s, v) => s + v.score, 0) / secondSentiments.length;

    const change = secondAvg - firstAvg;
    
    if (Math.abs(change) > 0.2) {
      return {
        type: 'trend',
        description: change > 0 
          ? '与之前相比，你的情绪状态有明显改善，继续保持！'
          : '最近的情绪相比之前有所下降，有什么困扰你吗？',
        confidence: Math.abs(change),
        data: { change, firstAvg, secondAvg },
        relatedMemoIds: [...firstHalf.slice(-2).map(m => m.id), ...secondHalf.slice(0, 2).map(m => m.id)]
      };
    }

    return null;
  }

  /**
   * 推理主题关注
   */
  private async inferTopicFocus(memos: Memo[]): Promise<InsightPattern | null> {
    const clusters = await this.clusteringService.clusterMemos(memos);
    
    if (clusters.length === 0) return null;

    const largestCluster = clusters.sort((a, b) => b.memoIds.length - a.memoIds.length)[0];
    
    if (largestCluster.memoIds.length >= memos.length * 0.3) {
      return {
        type: 'habit',
        description: `你近期最关注的是"${largestCluster.name}"，占据了 ${Math.round(largestCluster.memoIds.length / memos.length * 100)}% 的记录`,
        confidence: largestCluster.memoIds.length / memos.length,
        data: { 
          topic: largestCluster.name,
          keywords: largestCluster.keywords,
          coverage: largestCluster.memoIds.length / memos.length
        },
        relatedMemoIds: largestCluster.memoIds
      };
    }

    return null;
  }

  /**
   * 生成周度标题
   */
  private generateWeeklyTitle(analysis: any): string {
    const sentiment = analysis.avgSentiment > 0.6 ? '积极' : analysis.avgSentiment < 0.4 ? '低沉' : '平稳';
    return `本周情绪${sentiment}，共记录 ${analysis.totalMemos} 条MEMO`;
  }

  /**
   * 生成周度内容
   */
  private generateWeeklyContent(analysis: any): string {
    const parts: string[] = [];
    
    parts.push(`本周你记录了 ${analysis.totalMemos} 条MEMO，`);
    parts.push(`整体情绪状态${analysis.avgSentiment > 0.6 ? '积极向好' : analysis.avgSentiment < 0.4 ? '略显低落' : '保持平稳'}。`);
    
    if (analysis.bestDay) {
      parts.push(`${analysis.bestDay}是你本周心情最好的一天。`);
    }
    
    if (analysis.topTags.length > 0) {
      parts.push(`主要关注的话题是：${analysis.topTags.join('、')}。`);
    }

    return parts.join('');
  }

  /**
   * 生成月度标题
   */
  private generateMonthlyTitle(analysis: any): string {
    return `月度回顾：${analysis.topicClusters.length} 个主题，情绪均值 ${(analysis.avgSentiment * 100).toFixed(0)}%`;
  }

  /**
   * 生成月度内容
   */
  private generateMonthlyContent(analysis: any): string {
    const parts: string[] = [];
    
    parts.push(`本月记录了 ${analysis.totalMemos} 条MEMO。`);
    
    if (analysis.topicClusters.length > 0) {
      const topTopic = analysis.topicClusters[0];
      parts.push(`最关注的话题是"${topTopic.name}"。`);
    }
    
    if (analysis.peakDay) {
      parts.push(`${analysis.peakDay.getMonth() + 1}月${analysis.peakDay.getDate()}日是你的情绪高峰。`);
    }

    return parts.join('');
  }

  /**
   * 格式化模式列表
   */
  private formatPatterns(patterns: InsightPattern[]): string {
    if (patterns.length === 0) {
      return '暂未发现明显的生活模式，继续保持记录习惯，更多数据将帮助发现规律。';
    }

    return patterns.map((p, i) => `${i + 1}. ${p.description}`).join('\n');
  }

  /**
   * 格式化推理列表
   */
  private formatInferences(inferences: InsightPattern[]): string {
    if (inferences.length === 0) {
      return '基于当前数据，暂未形成深度洞察。建议增加记录频率以获取更准确的分析。';
    }

    return inferences.map((inf, i) => `${i + 1}. ${inf.description}`).join('\n');
  }

  /**
   * 批量生成洞察
   */
  async generateInsights(
    types: Array<'weekly' | 'monthly' | 'pattern' | 'inference'>,
    memos: Memo[]
  ): Promise<Insight[]> {
    return Promise.all(types.map(t => this.generateInsight(t, memos)));
  }
}

// 单例导出
let insightGeneratorInstance: InsightGenerator | null = null;

export function getInsightGenerator(): InsightGenerator {
  if (!insightGeneratorInstance) {
    insightGeneratorInstance = new InsightGenerator();
  }
  return insightGeneratorInstance;
}

export { InsightGenerator };
export default getInsightGenerator;
