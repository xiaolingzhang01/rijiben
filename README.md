# 思绪MindFlow 日记APP

## 模块1：项目初始化与数据模型

### 项目概述
「思绪MindFlow」是一款智能日记APP，使用 React Native + TypeScript + WatermelonDB 构建，支持语义分析、情绪追踪和 AI 洞察。

### 技术栈
- **React Native 0.73.0** - 跨平台移动应用框架
- **TypeScript 5.0.4** - 类型安全的 JavaScript
- **WatermelonDB 0.27.1** - 高性能本地数据库
- **date-fns** - 日期处理库
- **uuid** - UUID 生成

### 项目结构

```
mindflow/
├── package.json              # 项目依赖配置
├── tsconfig.json            # TypeScript 配置
├── babel.config.js          # Babel 配置（支持装饰器）
├── .eslintrc.js             # ESLint 配置
├── App.tsx                  # 应用入口文件
├── README.md                # 项目说明
└── src/
    ├── models/              # 数据模型
    │   ├── index.ts         # 统一导出
    │   ├── Memo.ts          # 思绪卡片模型
    │   ├── Tag.ts           # 标签模型
    │   ├── Insight.ts       # 洞察报告模型
    │   ├── TopicCluster.ts  # 主题聚类模型
    │   ├── UserStats.ts     # 用户统计模型
    │   └── MemoTag.ts       # Memo-Tag 关联模型
    └── database/
        ├── schema.ts        # 数据库 Schema
        └── index.ts         # 数据库初始化和服务封装
```

### 数据模型

#### 1. Memo (思绪卡片)
```typescript
interface Memo {
  id: string;                    // UUID
  content: string;               // 内容
  createdAt: Date;               // 创建时间
  updatedAt: Date;               // 更新时间
  emotion?: 'positive' | 'negative' | 'neutral';  // 情绪标记
  vector?: number[];             // 语义向量 (128维)
  isDeleted: boolean;            // 软删除标记
}
```

#### 2. Tag (标签)
```typescript
interface Tag {
  id: string;                    // UUID
  name: string;                  // 标签名称
  parentId?: string;             // 父标签ID（支持多级）
  color?: string;                // 标签颜色
  usageCount: number;            // 使用次数
}
```

#### 3. Insight (洞察报告)
```typescript
interface Insight {
  id: string;                    // UUID
  type: 'weekly' | 'monthly' | 'pattern' | 'inference';
  title: string;                 // 报告标题
  content: string;               // 报告内容
  relatedMemoIds: string[];      // 关联的Memo IDs
  generatedAt: Date;             // 生成时间
  isRead: boolean;               // 是否已读
}
```

#### 4. TopicCluster (主题聚类)
```typescript
interface TopicCluster {
  id: string;                    // UUID
  name: string;                  // 主题名称
  memoIds: string[];             // 包含的Memo IDs
  keywords: string[];            // 主题关键词
}
```

#### 5. UserStats (用户统计)
```typescript
interface UserStats {
  id: string;                    // 隐式ID
  date: Date;                    // 统计日期
  memoCount: number;             // Memo数量
  tagDistribution: Record<string, number>;      // 标签分布
  emotionDistribution: Record<string, number>;  // 情绪分布
  streakDays: number;            // 连续记录天数
}
```

### 快速开始

#### 1. 安装依赖
```bash
cd mindflow
npm install
# 或
yarn install
```

#### 2. Android 开发环境配置
确保已安装：
- Android Studio
- Android SDK
- Android 模拟器或真机

#### 3. 运行应用
```bash
# Android
npm run android

# iOS (需要 Mac)
npm run ios
```

### 数据库 Schema 版本
当前版本：**1**

WatermelonDB 会自动处理数据库迁移，当需要更新 Schema 时，请增加 `DATABASE_VERSION` 常量。

### 主要功能

#### App.tsx 演示功能
1. **数据统计** - 显示思绪、标签、洞察、主题的数量统计
2. **添加思绪** - 创建带有随机情绪和语义向量的示例 Memo
3. **添加标签** - 创建工作、生活、学习、情感、健康等标签
4. **添加洞察** - 生成周报、月报、模式发现、智能推断等报告
5. **数据展示** - 显示最近的思绪列表
6. **数据清空** - 清空所有数据（开发调试用）

### 模型方法

#### Memo 模型
- `get vector()` - 获取语义向量
- `set vector(vector)` - 设置语义向量
- `softDelete()` - 软删除
- `restore()` - 恢复删除
- `addTag(tag)` - 添加标签
- `removeTag(tag)` - 移除标签
- `getSummary(maxLength)` - 获取内容摘要
- `calculateSimilarity(otherMemo)` - 计算语义相似度

#### Tag 模型
- `incrementUsage()` - 增加使用计数
- `decrementUsage()` - 减少使用计数
- `getChildren()` - 获取子标签
- `getPath()` - 获取完整路径
- `setParent(tag)` - 设置父标签
- `getAllDescendants()` - 获取所有后代标签

#### Insight 模型
- `markAsRead()` - 标记为已读
- `markAsUnread()` - 标记为未读
- `getSummary(maxLength)` - 获取摘要
- `addRelatedMemoId(memoId)` - 添加关联Memo

#### TopicCluster 模型
- `getMemos()` - 获取关联的Memo列表
- `addMemo(memoId)` - 添加Memo
- `removeMemo(memoId)` - 移除Memo
- `addKeyword(keyword)` - 添加关键词
- `hasKeyword(keyword)` - 检查关键词

#### UserStats 模型
- `updateTagCount(tagName, count)` - 更新标签计数
- `updateEmotionCount(emotion, count)` - 更新情绪计数
- `get dominantEmotion` - 主导情绪
- `get positiveEmotionRatio` - 积极情绪比例

### 后续开发计划

#### 模块2：AI 服务集成
- 语义向量生成
- 情绪分析 API
- 文本摘要生成
- 主题聚类算法

#### 模块3：UI/UX 完善
- 思绪编辑器
- 标签管理界面
- 洞察报告展示
- 数据可视化图表

#### 模块4：数据同步
- 云端备份
- 多设备同步
- 数据导出/导入

### 开发注意事项

1. **装饰器语法** - 模型使用了 `@field`, `@date`, `@relation` 等装饰器，需要在 `babel.config.js` 中配置
2. **数据库事务** - 所有写操作都需要在 `database.write()` 中执行
3. **JSON 字段** - 数组和对象类型需要序列化为 JSON 字符串存储
4. **软删除** - Memo 使用 `isDeleted` 字段实现软删除，查询时注意过滤

### 许可证
MIT License
