import { Model, relation } from '@nozbe/watermelondb/decorators';
import type { Memo } from './Memo';
import type { Tag } from './Tag';

/**
 * MemoTag (Memo-Tag 关联) 数据模型
 * 
 * 用于建立 Memo 和 Tag 之间的多对多关系
 */
export class MemoTag extends Model {
  static table = 'memo_tags';

  // 关联关系
  @relation('memos', 'memo_id') memo!: Memo;
  @relation('tags', 'tag_id') tag!: Tag;
}

export default MemoTag;
