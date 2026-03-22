import { Model, field, date, readonly, relation, lazy } from '@nozbe/watermelondb/decorators';
import { Q } from '@nozbe/watermelondb';
import type { Tag } from './Tag';
import type { MemoTag } from './MemoTag';

/**
 * 情绪类型
 */
export type EmotionType = 'positive' | 'negative' | 'neutral';

/**
 * Memo (思绪卡片) 数据模型
 * 
 * 存储用户的核心思绪记录，支持情绪标记和语义向量
 */
export class Memo extends Model {
  static table = 'memos';

  // 字段定义
  @field('content') content!: string;
  @field('emotion') emotion?: EmotionType;
  @field('vector') vectorJson?: string;
  @field('is_deleted') isDeleted!: boolean;

  // 时间戳
  @readonly @date('created_at') createdAt!: Date;
  @readonly @date('updated_at') updatedAt!: Date;

  // 关联关系 - Memo 与 Tag 是多对多关系
  @relation('memo_tags', 'memo_id') memoTags!: any;

  /**
   * 获取语义向量
   * @returns number[] 或 undefined
   */
  get vector(): number[] | undefined {
    if (!this.vectorJson) return undefined;
    try {
      return JSON.parse(this.vectorJson);
    } catch {
      return undefined;
    }
  }

  /**
   * 设置语义向量
   * @param vector 语义向量数组
   */
  set vector(vector: number[] | undefined) {
    this.update(() => ({
      vectorJson: vector ? JSON.stringify(vector) : undefined,
    }));
  }

  /**
   * 软删除当前 Memo
   */
  async softDelete(): Promise<void> {
    await this.update(() => ({
      isDeleted: true,
    }));
  }

  /**
   * 恢复软删除的 Memo
   */
  async restore(): Promise<void> {
    await this.update(() => ({
      isDeleted: false,
    }));
  }

  /**
   * 获取关联的标签列表
   */
  @lazy
  tags = this.collections
    .get('tags')
    .query(Q.on('memo_tags', 'memo_id', this.id));

  /**
   * 添加标签
   * @param tag 要添加的标签
   */
  async addTag(tag: Tag): Promise<void> {
    const memoTags = this.collections.get('memo_tags');
    await memoTags.create((record: MemoTag) => {
      record.memo.set(this);
      record.tag.set(tag);
    });
    
    // 更新标签使用计数
    await tag.incrementUsage();
  }

  /**
   * 移除标签
   * @param tag 要移除的标签
   */
  async removeTag(tag: Tag): Promise<void> {
    const memoTags = this.collections.get('memo_tags');
    const associations = await memoTags
      .query(Q.and(
        Q.where('memo_id', this.id),
        Q.where('tag_id', tag.id)
      ))
      .fetch();
    
    for (const association of associations) {
      await association.destroyPermanently();
    }
    
    // 更新标签使用计数
    await tag.decrementUsage();
  }

  /**
   * 获取内容摘要
   * @param maxLength 最大长度，默认 100
   */
  getSummary(maxLength: number = 100): string {
    if (this.content.length <= maxLength) {
      return this.content;
    }
    return this.content.substring(0, maxLength) + '...';
  }

  /**
   * 计算与其他 Memo 的语义相似度
   * @param otherMemo 另一个 Memo
   * @returns 相似度分数 (0-1)
   */
  calculateSimilarity(otherMemo: Memo): number {
    const thisVector = this.vector;
    const otherVector = otherMemo.vector;
    
    if (!thisVector || !otherVector || thisVector.length !== otherVector.length) {
      return 0;
    }
    
    // 余弦相似度计算
    let dotProduct = 0;
    let thisMagnitude = 0;
    let otherMagnitude = 0;
    
    for (let i = 0; i < thisVector.length; i++) {
      dotProduct += thisVector[i] * otherVector[i];
      thisMagnitude += thisVector[i] * thisVector[i];
      otherMagnitude += otherVector[i] * otherVector[i];
    }
    
    thisMagnitude = Math.sqrt(thisMagnitude);
    otherMagnitude = Math.sqrt(otherMagnitude);
    
    if (thisMagnitude === 0 || otherMagnitude === 0) {
      return 0;
    }
    
    return dotProduct / (thisMagnitude * otherMagnitude);
  }
}

export default Memo;
