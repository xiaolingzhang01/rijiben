# 思绪 MindFlow - AI日记APP

## 📦 项目信息

- **版本**: v1.0.0
- **创建时间**: 2026-03-22
- **总文件数**: 55个
- **代码行数**: ~12,000行
- **技术栈**: React Native + TypeScript + TensorFlow.js

## 🚀 快速开始

### 环境要求
- Node.js >= 16
- React Native CLI 或 Expo
- Android Studio (Android开发)
- Xcode (iOS开发，仅Mac)

### 安装依赖

```bash
cd mindflow
npm install
```

### 启动开发服务器

```bash
# 启动 Metro
npx react-native start

# 运行 Android (需要模拟器或真机)
npx react-native run-android

# 运行 iOS (仅Mac)
npx react-native run-ios
```

### Web预览版本

```bash
# 直接使用浏览器预览
open preview.html
```

## 📁 项目结构

```
mindflow/
├── App.tsx                 # 主入口
├── App.web.tsx             # Web测试版本
├── package.json            # 依赖配置
├── preview.html            # UI预览
├── src/
│   ├── components/         # UI组件
│   │   ├── charts/         # 图表组件
│   │   ├── insight/        # 洞察卡片
│   │   ├── nebula/         # 星云可视化
│   │   ├── InputArea.tsx   # 输入区域
│   │   ├── MemoCard.tsx    # MEMO卡片
│   │   └── TagInput.tsx    # 标签输入
│   ├── screens/            # 页面
│   │   ├── HomeScreen.tsx      # 首页
│   │   ├── InsightScreen.tsx   # 洞察页
│   │   ├── NebulaScreen.tsx    # 星云页
│   │   └── StatsScreen.tsx     # 统计页
│   ├── services/ai/        # AI引擎
│   │   ├── embedding.ts        # 向量化
│   │   ├── sentiment.ts        # 情感分析
│   │   ├── similarity.ts       # 相似度检索
│   │   ├── clustering.ts       # 聚类算法
│   │   └── insightGenerator.ts # 洞察生成
│   ├── models/             # 数据模型
│   ├── database/           # WatermelonDB配置
│   ├── stores/             # Zustand状态管理
│   ├── hooks/              # 自定义Hooks
│   └── types/              # TypeScript类型
└── README.md
```

## ✨ 核心功能

### 已实现
- ✅ 聊天式输入界面
- ✅ MEMO卡片流展示
- ✅ 智能标签系统
- ✅ 情感分析可视化
- ✅ 周度/月度洞察
- ✅ 思维星云图
- ✅ 本地AI引擎（TensorFlow.js）
- ✅ 语义向量化
- ✅ 相似度检索

### 待优化
- [ ] 真实AI模型部署
- [ ] 云端同步功能
- [ ] 推送通知
- [ ] 数据导出

## 🛠️ 开发文档

### AI引擎使用

```typescript
import { getMindFlowAI } from './src/services/ai';

const ai = getMindFlowAI();
await ai.initialize();

// 处理新MEMO
const result = await ai.processNewMemo(memo, existingMemos);

// 搜索相似MEMO
const similar = await ai.findSimilarMemos('memo-id', 5);

// 生成洞察
const insight = await ai.generateInsight('weekly', memos);
```

### 数据模型

```typescript
interface Memo {
  id: string;
  content: string;
  tags: string[];
  sentimentScore: number;
  sentimentLabel: '积极' | '中性' | '消极';
  createdAt: number;
}
```

## 📱 截图预览

查看 `preview.html` 文件可在浏览器中预览UI界面。

## 📄 许可证

MIT License

---

**思绪MindFlow** - 记录思绪，发现自我。
