import { Model, field, date, readonly } from '@nozbe/watermelondb/decorators';

/**
 * 情绪分布类型
 */
export type EmotionDistribution = Record<string, number>;

/**
 * 标签分布类型
 */
export type TagDistribution = Record<string, number>;

/**
 * UserStats (用户统计) 数据模型
 * 
 * 按日期统计用户的日记活动数据，包括情绪分布、标签分布等
 */
export class UserStats extends Model {
  static table = 'user_stats';

  // 字段定义
  @field('memo_count') memoCount!: number;
  @field('tag_distribution') tagDistributionJson!: string;
  @field('emotion_distribution') emotionDistributionJson!: string;
  @field('streak_days') streakDays!: number;

  // 时间戳
  @readonly @date('date') date!: Date;

  /**
   * 获取标签分布
   */
  get tagDistribution(): TagDistribution {
    try {
      return JSON.parse(this.tagDistributionJson) || {};
    } catch {
      return {};
    }
  }

  /**
   * 设置标签分布
   */
  set tagDistribution(distribution: TagDistribution) {
    this.update(() => ({
      tagDistributionJson: JSON.stringify(distribution),
    }));
  }

  /**
   * 获取情绪分布
   */
  get emotionDistribution(): EmotionDistribution {
    try {
      return JSON.parse(this.emotionDistributionJson) || {};
    } catch {
      return {};
    }
  }

  /**
   * 设置情绪分布
   */
  set emotionDistribution(distribution: EmotionDistribution) {
    this.update(() => ({
      emotionDistributionJson: JSON.stringify(distribution),
    }));
  }

  /**
   * 增加 Memo 计数
   */
  async incrementMemoCount(): Promise<void> {
    await this.update(() => ({
      memoCount: this.memoCount + 1,
    }));
  }

  /**
   * 减少 Memo 计数
   */
  async decrementMemoCount(): Promise<void> {
    await this.update(() => ({
      memoCount: Math.max(0, this.memoCount - 1),
    }));
  }

  /**
   * 更新标签使用次数
   * @param tagName 标签名称
   * @param count 次数变化（正数增加，负数减少）
   */
  async updateTagCount(tagName: string, count: number): Promise<void> {
    const distribution = this.tagDistribution;
    distribution[tagName] = (distribution[tagName] || 0) + count;
    
    // 清理零值或负值
    if (distribution[tagName] <= 0) {
      delete distribution[tagName];
    }
    
    await this.update(() => ({
      tagDistributionJson: JSON.stringify(distribution),
    }));
  }

  /**
   * 更新情绪计数
   * @param emotion 情绪类型
   * @param count 次数变化
   */
  async updateEmotionCount(emotion: string, count: number): Promise<void> {
    const distribution = this.emotionDistribution;
    distribution[emotion] = (distribution[emotion] || 0) + count;
    
    // 清理零值或负值
    if (distribution[emotion] <= 0) {
      delete distribution[emotion];
    }
    
    await this.update(() => ({
      emotionDistributionJson: JSON.stringify(distribution),
    }));
  }

  /**
   * 获取主导情绪（数量最多的情绪）
   */
  get dominantEmotion(): string | null {
    const distribution = this.emotionDistribution;
    const entries = Object.entries(distribution);
    
    if (entries.length === 0) return null;
    
    return entries.reduce((a, b) => a[1] > b[1] ? a : b)[0];
  }

  /**
   * 获取主导标签
   */
  get dominantTag(): string | null {
    const distribution = this.tagDistribution;
    const entries = Object.entries(distribution);
    
    if (entries.length === 0) return null;
    
    return entries.reduce((a, b) => a[1] > b[1] ? a : b)[0];
  }

  /**
   * 获取积极情绪比例
   */
  get positiveEmotionRatio(): number {
    const distribution = this.emotionDistribution;
    const total = Object.values(distribution).reduce((a, b) => a + b, 0);
    
    if (total === 0) return 0;
    
    const positive = distribution['positive'] || 0;
    return positive / total;
  }

  /**
   * 获取日期字符串（YYYY-MM-DD）
   */
  get dateString(): string {
    return this.date.toISOString().split('T')[0];
  }

  /**
   * 获取统计数据的简要总结
   */
  get summary(): string {
    const dominant = this.dominantEmotion;
    const emotionText = dominant ? `主要情绪: ${dominant}` : '暂无情绪数据';
    return `${this.dateString} | ${this.memoCount} 条记录 | ${emotionText} | 连续 ${this.streakDays} 天`;
  }
}

export default UserStats;
