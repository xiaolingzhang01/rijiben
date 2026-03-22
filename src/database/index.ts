import { Database } from '@nozbe/watermelondb';
import SQLiteAdapter from '@nozbe/watermelondb/adapters/sqlite';
import schema, { DATABASE_VERSION } from './schema';
import { Memo, Tag, Insight, TopicCluster, UserStats, MemoTag } from '@models';

/**
 * 数据库模型映射表
 */
const modelClasses = [
  Memo,
  Tag,
  Insight,
  TopicCluster,
  UserStats,
  MemoTag,
];

/**
 * 创建 SQLite 适配器
 * 使用 WatermelonDB 的 SQLite 适配器来存储数据
 */
const adapter = new SQLiteAdapter({
  schema,
  dbName: 'mindflow_db',
  jsi: true, // 启用 JSI 以获得更好的性能
  onSetUpError: (error: Error) => {
    console.error('数据库初始化失败:', error);
  },
});

/**
 * 创建数据库实例
 */
export const database = new Database({
  adapter,
  modelClasses,
});

/**
 * 数据库操作封装
 */
export class DatabaseService {
  private static instance: DatabaseService;
  private db: Database;

  private constructor() {
    this.db = database;
  }

  /**
   * 获取单例实例
   */
  static getInstance(): DatabaseService {
    if (!DatabaseService.instance) {
      DatabaseService.instance = new DatabaseService();
    }
    return DatabaseService.instance;
  }

  /**
   * 获取数据库实例
   */
  getDatabase(): Database {
    return this.db;
  }

  /**
   * 获取特定集合
   */
  getCollection(tableName: string) {
    return this.db.get(tableName);
  }

  /**
   * 在事务中执行批量操作
   */
  async batch(operations: any[]): Promise<void> {
    await this.db.batch(...operations);
  }

  /**
   * 清空所有数据（谨慎使用）
   */
  async clearAllData(): Promise<void> {
    await this.db.write(async () => {
      const collections = ['memos', 'tags', 'insights', 'topic_clusters', 'user_stats', 'memo_tags'];
      
      for (const collectionName of collections) {
        const collection = this.db.get(collectionName);
        const records = await collection.query().fetch();
        
        for (const record of records) {
          await record.destroyPermanently();
        }
      }
    });
  }

  /**
   * 获取数据库统计信息
   */
  async getStats(): Promise<{
    totalMemos: number;
    totalTags: number;
    totalInsights: number;
    totalTopicClusters: number;
    totalUserStats: number;
  }> {
    const [
      totalMemos,
      totalTags,
      totalInsights,
      totalTopicClusters,
      totalUserStats,
    ] = await Promise.all([
      this.db.get('memos').query().fetchCount(),
      this.db.get('tags').query().fetchCount(),
      this.db.get('insights').query().fetchCount(),
      this.db.get('topic_clusters').query().fetchCount(),
      this.db.get('user_stats').query().fetchCount(),
    ]);

    return {
      totalMemos,
      totalTags,
      totalInsights,
      totalTopicClusters,
      totalUserStats,
    };
  }
}

export default DatabaseService;
