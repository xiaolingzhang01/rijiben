import { Model, field, date, readonly } from '@nozbe/watermelondb/decorators';

/**
 * 洞察报告类型
 */
export type InsightType = 'weekly' | 'monthly' | 'pattern' | 'inference';

/**
 * Insight (洞察报告) 数据模型
 * 
 * 存储 AI 生成的各种洞察报告，包括周期性总结、模式识别和推理结论
 */
export class Insight extends Model {
  static table = 'insights';

  // 字段定义
  @field('type') type!: InsightType;
  @field('title') title!: string;
  @field('content') content!: string;
  @field('related_memo_ids') relatedMemoIdsJson!: string;
  @field('is_read') isRead!: boolean;

  // 时间戳
  @readonly @date('generated_at') generatedAt!: Date;

  /**
   * 获取关联的 Memo ID 列表
   */
  get relatedMemoIds(): string[] {
    try {
      return JSON.parse(this.relatedMemoIdsJson) || [];
    } catch {
      return [];
    }
  }

  /**
   * 设置关联的 Memo ID 列表
   */
  set relatedMemoIds(ids: string[]) {
    this.update(() => ({
      relatedMemoIdsJson: JSON.stringify(ids),
    }));
  }

  /**
   * 标记为已读
   */
  async markAsRead(): Promise<void> {
    if (!this.isRead) {
      await this.update(() => ({
        isRead: true,
      }));
    }
  }

  /**
   * 标记为未读
   */
  async markAsUnread(): Promise<void> {
    if (this.isRead) {
      await this.update(() => ({
        isRead: false,
      }));
    }
  }

  /**
   * 是否是周期性报告（周报/月报）
   */
  get isPeriodicReport(): boolean {
    return this.type === 'weekly' || this.type === 'monthly';
  }

  /**
   * 获取报告类型的显示名称
   */
  get typeDisplayName(): string {
    const typeNames: Record<InsightType, string> = {
      weekly: '周报',
      monthly: '月报',
      pattern: '模式发现',
      inference: '智能推断',
    };
    return typeNames[this.type] || this.type;
  }

  /**
   * 获取报告摘要
   * @param maxLength 最大长度，默认 200
   */
  getSummary(maxLength: number = 200): string {
    if (this.content.length <= maxLength) {
      return this.content;
    }
    return this.content.substring(0, maxLength) + '...';
  }

  /**
   * 获取关联的 Memo 数量
   */
  get relatedMemoCount(): number {
    return this.relatedMemoIds.length;
  }

  /**
   * 添加关联的 Memo ID
   * @param memoId Memo ID
   */
  async addRelatedMemoId(memoId: string): Promise<void> {
    const ids = this.relatedMemoIds;
    if (!ids.includes(memoId)) {
      ids.push(memoId);
      await this.update(() => ({
        relatedMemoIdsJson: JSON.stringify(ids),
      }));
    }
  }

  /**
   * 移除关联的 Memo ID
   * @param memoId Memo ID
   */
  async removeRelatedMemoId(memoId: string): Promise<void> {
    const ids = this.relatedMemoIds.filter(id => id !== memoId);
    await this.update(() => ({
      relatedMemoIdsJson: JSON.stringify(ids),
    }));
  }
}

export default Insight;
