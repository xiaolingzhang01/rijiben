import { appSchema, tableSchema, TableSchemaSpec } from '@nozbe/watermelondb';

/**
 * 思绪MindFlow 数据库 Schema 定义
 * 使用 WatermelonDB 作为本地数据库
 */

// Memo 表 - 思绪卡片
const memoTableSchema: TableSchemaSpec = {
  name: 'memos',
  columns: [
    { name: 'content', type: 'string' },
    { name: 'created_at', type: 'number' },
    { name: 'updated_at', type: 'number' },
    { name: 'emotion', type: 'string', isOptional: true }, // 'positive' | 'negative' | 'neutral' | null
    { name: 'vector', type: 'string', isOptional: true }, // JSON string of number[]
    { name: 'is_deleted', type: 'boolean' },
  ],
};

// Tag 表 - 标签
const tagTableSchema: TableSchemaSpec = {
  name: 'tags',
  columns: [
    { name: 'name', type: 'string' },
    { name: 'parent_id', type: 'string', isOptional: true },
    { name: 'color', type: 'string', isOptional: true },
    { name: 'usage_count', type: 'number' },
  ],
};

// Insight 表 - 洞察报告
const insightTableSchema: TableSchemaSpec = {
  name: 'insights',
  columns: [
    { name: 'type', type: 'string' }, // 'weekly' | 'monthly' | 'pattern' | 'inference'
    { name: 'title', type: 'string' },
    { name: 'content', type: 'string' },
    { name: 'related_memo_ids', type: 'string' }, // JSON string of string[]
    { name: 'generated_at', type: 'number' },
    { name: 'is_read', type: 'boolean' },
  ],
};

// TopicCluster 表 - 主题聚类
const topicClusterTableSchema: TableSchemaSpec = {
  name: 'topic_clusters',
  columns: [
    { name: 'name', type: 'string' },
    { name: 'memo_ids', type: 'string' }, // JSON string of string[]
    { name: 'keywords', type: 'string' }, // JSON string of string[]
  ],
};

// UserStats 表 - 用户统计
const userStatsTableSchema: TableSchemaSpec = {
  name: 'user_stats',
  columns: [
    { name: 'date', type: 'number' }, // timestamp
    { name: 'memo_count', type: 'number' },
    { name: 'tag_distribution', type: 'string' }, // JSON string of Record<string, number>
    { name: 'emotion_distribution', type: 'string' }, // JSON string of Record<string, number>
    { name: 'streak_days', type: 'number' },
  ],
};

// Memo-Tag 关联表（多对多关系）
const memoTagTableSchema: TableSchemaSpec = {
  name: 'memo_tags',
  columns: [
    { name: 'memo_id', type: 'string' },
    { name: 'tag_id', type: 'string' },
  ],
};

// 数据库 Schema 版本（用于迁移管理）
export const DATABASE_VERSION = 1;

// 导出完整的 Schema
export const schema = appSchema({
  version: DATABASE_VERSION,
  tables: [
    tableSchema(memoTableSchema),
    tableSchema(tagTableSchema),
    tableSchema(insightTableSchema),
    tableSchema(topicClusterTableSchema),
    tableSchema(userStatsTableSchema),
    tableSchema(memoTagTableSchema),
  ],
});

export default schema;
