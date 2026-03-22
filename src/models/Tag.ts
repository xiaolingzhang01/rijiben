import { Model, field, relation, children, lazy } from '@nozbe/watermelondb/decorators';
import { Q } from '@nozbe/watermelondb';
import type { Memo } from './Memo';
import type { MemoTag } from './MemoTag';

/**
 * Tag (标签) 数据模型
 * 
 * 支持多级标签结构，可以形成标签树
 */
export class Tag extends Model {
  static table = 'tags';

  // 字段定义
  @field('name') name!: string;
  @field('parent_id') parentId?: string;
  @field('color') color?: string;
  @field('usage_count') usageCount!: number;

  // 关联关系
  @relation('tags', 'parent_id') parent!: any;
  @children('tags') children!: any;
  @relation('memo_tags', 'tag_id') memoTags!: any;

  /**
   * 获取关联的 Memo 列表
   */
  @lazy
  memos = this.collections
    .get('memos')
    .query(Q.on('memo_tags', 'tag_id', this.id));

  /**
   * 增加使用计数
   */
  async incrementUsage(): Promise<void> {
    await this.update(() => ({
      usageCount: this.usageCount + 1,
    }));
  }

  /**
   * 减少使用计数
   */
  async decrementUsage(): Promise<void> {
    await this.update(() => ({
      usageCount: Math.max(0, this.usageCount - 1),
    }));
  }

  /**
   * 获取子标签列表
   */
  async getChildren(): Promise<Tag[]> {
    return this.collections
      .get('tags')
      .query(Q.where('parent_id', this.id))
      .fetch() as Promise<Tag[]>;
  }

  /**
   * 检查是否有子标签
   */
  async hasChildren(): Promise<boolean> {
    const count = await this.collections
      .get('tags')
      .query(Q.where('parent_id', this.id))
      .fetchCount();
    return count > 0;
  }

  /**
   * 获取标签路径（从根标签到当前标签的完整路径）
   * @returns 标签名称数组
   */
  async getPath(): Promise<string[]> {
    const path: string[] = [this.name];
    let currentTag: Tag = this;
    
    while (currentTag.parentId) {
      const parent = await this.collections
        .get('tags')
        .find(currentTag.parentId) as Tag | undefined;
      if (!parent) break;
      path.unshift(parent.name);
      currentTag = parent;
    }
    
    return path;
  }

  /**
   * 获取完整路径字符串
   * @param separator 分隔符，默认 '/'
   */
  async getFullPath(separator: string = '/'): Promise<string> {
    const path = await this.getPath();
    return path.join(separator);
  }

  /**
   * 设置父标签
   * @param parentTag 父标签，设为 undefined 表示移除父标签
   */
  async setParent(parentTag?: Tag): Promise<void> {
    await this.update(() => ({
      parentId: parentTag ? parentTag.id : undefined,
    }));
  }

  /**
   * 获取所有后代标签（递归）
   */
  async getAllDescendants(): Promise<Tag[]> {
    const descendants: Tag[] = [];
    const children = await this.getChildren();
    
    for (const child of children) {
      descendants.push(child);
      const childDescendants = await child.getAllDescendants();
      descendants.push(...childDescendants);
    }
    
    return descendants;
  }

  /**
   * 是否可以删除（检查是否有子标签）
   */
  async canDelete(): Promise<boolean> {
    return !(await this.hasChildren());
  }
}

export default Tag;
