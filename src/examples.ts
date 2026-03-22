/**
 * AI引擎使用示例
 */

import { 
  getMindFlowAI, 
  embed, 
  findSimilar, 
  analyzeSentiment, 
  recommendTags,
  clusterMemos,
  generateInsight
} from './services/ai';
import { Memo } from './types';

// ============ 示例1: 初始化AI引擎 ============
async function exampleInit() {
  const ai = getMindFlowAI();
  await ai.initialize();
  
  console.log('AI引擎状态:', ai.getStatus());
  return ai;
}

// ============ 示例2: 向量化文本 ============
async function exampleEmbedding() {
  // 单条向量化
  const vector = await embed('今天是个好日子！');
  console.log('向量维度:', vector.length); // 768
  
  // 批量向量化
  const texts = [
    '今天工作很顺利',
    '周末去爬山了',
    '读了一本好书'
  ];
  const vectors = await embed(texts);
  console.log('批量向量化结果:', vectors.length, '条');
}

// ============ 示例3: 情感分析 ============
async function exampleSentiment() {
  const texts = [
    '今天真是太开心了！完成了一个大项目！',
    '感觉有点累，最近工作压力有点大',
    '今天天气不错，平平常常的一天'
  ];
  
  for (const text of texts) {
    const result = await analyzeSentiment(text);
    console.log(`文本: ${text}`);
    console.log(`情感: ${result.emotion}, 分数: ${result.score.toFixed(2)}`);
    console.log('---');
  }
}

// ============ 示例4: 处理新MEMO完整流程 ============
async function exampleProcessMemo(ai: ReturnType<typeof getMindFlowAI>) {
  const existingMemos: Memo[] = [
    {
      id: 'memo-001',
      content: '今天学习了TypeScript的高级类型',
      createdAt: new Date(Date.now() - 86400000),
      updatedAt: new Date(Date.now() - 86400000),
      tags: ['学习', '编程']
    },
    {
      id: 'memo-002',
      content: '周末和家人一起吃饭很开心',
      createdAt: new Date(Date.now() - 172800000),
      updatedAt: new Date(Date.now() - 172800000),
      tags: ['家庭', '美食']
    }
  ];
  
  const newMemo: Memo = {
    id: 'memo-003',
    content: '今天学习了很多新知识，感觉很充实！',
    createdAt: new Date(),
    updatedAt: new Date(),
    tags: []
  };
  
  const result = await ai.processNewMemo(newMemo, existingMemos);
  
  console.log('处理结果:');
  console.log('- 情感:', result.memo.sentiment);
  console.log('- 推荐标签:', result.recommendedTags);
  console.log('- 向量维度:', result.vector.length);
}

// ============ 示例5: 相似度检索 ============
async function exampleSimilarity() {
  // 基于memoId查找相似MEMO
  const similarMemos = await findSimilar('memo-001', 5);
  console.log('相似MEMO:', similarMemos);
  
  // 基于文本查找相似MEMO
  const ai = getMindFlowAI();
  const textSimilar = await ai.searchByText('学习编程的心得', 5);
  console.log('文本搜索:', textSimilar);
}

// ============ 示例6: 标签推荐 ============
async function exampleTagRecommendation() {
  const existingMemos: Memo[] = [
    { id: '1', content: '工作相关', createdAt: new Date(), updatedAt: new Date(), tags: ['工作'] },
    { id: '2', content: '学习笔记', createdAt: new Date(), updatedAt: new Date(), tags: ['学习'] },
    { id: '3', content: '运动记录', createdAt: new Date(), updatedAt: new Date(), tags: ['运动'] }
  ];
  
  const newText = '今天在健身房锻炼了两个小时，感觉非常舒服';
  const tags = await recommendTags(newText, existingMemos);
  console.log('推荐标签:', tags); // 预期包含 '运动'
}

// ============ 示例7: 主题聚类 ============
async function exampleClustering() {
  const memos: Memo[] = [
    { id: '1', content: '今天学习了React hooks', createdAt: new Date(), updatedAt: new Date(), tags: ['编程'] },
    { id: '2', content: 'TypeScript类型系统很复杂', createdAt: new Date(), updatedAt: new Date(), tags: ['编程'] },
    { id: '3', content: '周末去爬山了', createdAt: new Date(), updatedAt: new Date(), tags: ['运动'] },
    { id: '4', content: '跑步五公里', createdAt: new Date(), updatedAt: new Date(), tags: ['运动'] },
    { id: '5', content: '和妈妈通电话', createdAt: new Date(), updatedAt: new Date(), tags: ['家庭'] }
  ];
  
  const clusters = await clusterMemos(memos);
  console.log('聚类结果:');
  clusters.forEach(cluster => {
    console.log(`- ${cluster.name} (${cluster.memoIds.length}条): ${cluster.keywords.join(', ')}`);
  });
}

// ============ 示例8: 生成洞察 ============
async function exampleInsights() {
  const memos: Memo[] = Array.from({ length: 20 }, (_, i) => ({
    id: `memo-${i}`,
    content: [
      '今天工作很顺利',
      '学习新技术很有趣',
      '和朋友聚餐很开心',
      '运动让我放松',
      '读书有收获'
    ][i % 5],
    createdAt: new Date(Date.now() - i * 86400000),
    updatedAt: new Date(Date.now() - i * 86400000),
    tags: [['工作'], ['学习'], ['社交'], ['运动'], ['阅读']][i % 5]
  }));
  
  // 生成周度洞察
  const weeklyInsight = await generateInsight('weekly', memos.slice(0, 7));
  console.log('周度洞察:', weeklyInsight.title);
  console.log(weeklyInsight.content);
  
  // 生成模式洞察
  const patternInsight = await generateInsight('pattern', memos);
  console.log('\n模式洞察:', patternInsight.title);
  console.log(patternInsight.content);
}

// ============ 运行所有示例 ============
async function runExamples() {
  console.log('=== MindFlow AI引擎示例 ===\n');
  
  try {
    const ai = await exampleInit();
    console.log('✓ 初始化完成\n');
    
    await exampleEmbedding();
    console.log('✓ 向量化示例完成\n');
    
    await exampleSentiment();
    console.log('✓ 情感分析示例完成\n');
    
    await exampleProcessMemo(ai);
    console.log('✓ MEMO处理示例完成\n');
    
    await exampleSimilarity();
    console.log('✓ 相似度检索示例完成\n');
    
    await exampleTagRecommendation();
    console.log('✓ 标签推荐示例完成\n');
    
    await exampleClustering();
    console.log('✓ 主题聚类示例完成\n');
    
    await exampleInsights();
    console.log('✓ 洞察生成示例完成\n');
    
    console.log('=== 所有示例运行完成 ===');
  } catch (error) {
    console.error('示例运行出错:', error);
  }
}

// 导出示例函数供测试使用
export {
  exampleInit,
  exampleEmbedding,
  exampleSentiment,
  exampleProcessMemo,
  exampleSimilarity,
  exampleTagRecommendation,
  exampleClustering,
  exampleInsights,
  runExamples
};

// 如果直接运行此文件
if (require.main === module) {
  runExamples();
}
