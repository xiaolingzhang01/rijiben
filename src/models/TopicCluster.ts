import { Model, field } from '@nozbe/watermelondb/decorators';
import { Q } from '@nozbe/watermelondb';
import type { Memo } from './Memo';

/**
 * TopicCluster (主题聚类) 数据模型
 * 
 * 存储 AI 自动聚类生成的主题，将相似的 Memo 聚合在一起
 */
export class TopicCluster extends Model {
  static table = 'topic_clusters';

  // 字段定义
  @field('name') name!: string;
  @field('memo_ids') memoIdsJson!: string;
  @field('keywords') keywordsJson!: string;

  /**
   * 获取关联的 Memo ID 列表
   */
  get memoIds(): string[] {
    try {
      return JSON.parse(this.memoIdsJson) || [];
    } catch {
      return [];
    }
  }

  /**
   * 设置关联的 Memo ID 列表
   */
  set memoIds(ids: string[]) {
    this.update(() => ({
      memoIdsJson: JSON.stringify(ids),
    }));
  }

  /**
   * 获取主题关键词列表
   */
  get keywords(): string[] {
    try {
      return JSON.parse(this.keywordsJson) || [];
    } catch {
      return [];
    }
  }

  /**
   * 设置主题关键词列表
   */
  set keywords(words: string[]) {
    this.update(() => ({
      keywordsJson: JSON.stringify(words),
    }));
  }

  /**
   * 获取关联的 Memo 对象列表
   */
  async getMemos(): Promise<Memo[]> {
    const ids = this.memoIds;
    if (ids.length === 0) return [];
    
    const memos = await this.collections
      .get('memos')
      .query(Q.where('id', Q.oneOf(ids)))
      .fetch() as Memo[];
    
    // 保持原始顺序
    const memoMap = new Map(memos.map(m => [m.id, m]));
    return ids
      .map(id => memoMap.get(id))
      .filter((m): m is Memo => m !== undefined);
  }

  /**
   * 获取 Memo 数量
   */
  get memoCount(): number {
    return this.memoIds.length;
  }

  /**
   * 添加 Memo 到聚类
   * @param memoId Memo ID
   */
  async addMemo(memoId: string): Promise<void> {
    const ids = this.memoIds;
    if (!ids.includes(memoId)) {
      ids.push(memoId);
      await this.update(() => ({
        memoIdsJson: JSON.stringify(ids),
      }));
    }
  }

  /**
   * 从聚类中移除 Memo
   * @param memoId Memo ID
   */
  async removeMemo(memoId: string): Promise<void> {
    const ids = this.memoIds.filter(id => id !== memoId);
    await this.update(() => ({
      memoIdsJson: JSON.stringify(ids),
    }));
  }

  /**
   * 添加关键词
   * @param keyword 关键词
   */
  async addKeyword(keyword: string): Promise<void> {
    const words = this.keywords;
    if (!words.includes(keyword)) {
      words.push(keyword);
      await this.update(() => ({
        keywordsJson: JSON.stringify(words),
      }));
    }
  }

  /**
   * 移除关键词
   * @param keyword 关键词
   */
  async removeKeyword(keyword: string): Promise<void> {
    const words = this.keywords.filter(w => w !== keyword);
    await this.update(() => ({
      keywordsJson: JSON.stringify(words),
    }));
  }

  /**
   * 获取关键词字符串（逗号分隔）
   */
  get keywordsString(): string {
    return this.keywords.join(', ');
  }

  /**
   * 检查是否包含特定关键词
   * @param keyword 关键词
   */
  hasKeyword(keyword: string): boolean {
    return this.keywords.includes(keyword);
  }

  /**
   * 获取主题的代表性摘要
   * @param maxLength 最大长度，默认 150
   */
  async getRepresentativeSummary(maxLength: number = 150): Promise<string> {
    const memos = await this.getMemos();
    if (memos.length === 0) {
      return '';
    }
    
    // 选择最新的 Memo 作为代表
    const latestMemo = memos.sort((a, b) => 
      b.createdAt.getTime() - a.createdAt.getTime()
    )[0];
    
    return latestMemo.getSummary(maxLength);
  }
}

export default TopicCluster;
