import { getMindFlowAI } from '../src/services/ai';
import type { Memo } from '../src/types';

// 测试用例
const testMemos: Memo[] = [
  {
    id: '1',
    content: '今天和好朋友去爬山了，虽然很累但很开心，山顶的风景太美了！',
    tags: ['户外', '朋友', '快乐'],
    sentimentScore: 0.8,
    sentimentLabel: '积极',
    createdAt: Date.now() - 86400000 * 2,
    updatedAt: Date.now() - 86400000 * 2,
  },
  {
    id: '2',
    content: '工作压力好大，连续加班三天，感觉快要崩溃了...',
    tags: ['工作', '压力'],
    sentimentScore: -0.6,
    sentimentLabel: '消极',
    createdAt: Date.now() - 86400000,
    updatedAt: Date.now() - 86400000,
  },
  {
    id: '3',
    content: '终于完成了那个难搞的项目，成就感满满！',
    tags: ['工作', '成就'],
    sentimentScore: 0.9,
    sentimentLabel: '积极',
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
];

async function runTests() {
  console.log('🧠 MindFlow AI引擎测试开始...\n');
  
  const ai = getMindFlowAI();
  
  // 1. 初始化测试
  console.log('1️⃣ 初始化AI引擎...');
  try {
    await ai.initialize();
    console.log('   ✅ 初始化成功\n');
  } catch (e) {
    console.log('   ⚠️ 模型加载失败（可能未安装依赖），使用离线模式');
    console.log('   运行: npm install 安装依赖\n');
    return;
  }
  
  // 2. 向量化测试
  console.log('2️⃣ 文本向量化测试...');
  const start1 = Date.now();
  const vector = await ai.embed('今天心情很好');
  console.log(`   ✅ 向量维度: ${vector.length}`);
  console.log(`   ✅ 耗时: ${Date.now() - start1}ms\n`);
  
  // 3. 情感分析测试
  console.log('3️⃣ 情感分析测试...');
  const sentiments = [
    '今天真是太棒了！',
    '有点失落，不知道怎么办',
    '平平淡淡的一天',
  ];
  for (const text of sentiments) {
    const result = ai.analyzeSentiment(text);
    console.log(`   "${text}" → ${result.label}(${result.score > 0 ? '+' : ''}${result.score.toFixed(2)})`);
  }
  console.log('');
  
  // 4. 相似度搜索测试
  console.log('4️⃣ 相似度搜索测试...');
  await ai.indexMemos(testMemos);
  const similar = await ai.findSimilarMemos('1', 2);
  console.log(`   与第一条MEMO最相似的:`);
  similar.forEach((m, i) => {
    console.log(`   ${i+1}. "${m.content.substring(0, 20)}..."`);
  });
  console.log('');
  
  // 5. 标签推荐测试
  console.log('5️⃣ 标签推荐测试...');
  const tags = ai.recommendTags('周末去图书馆看书，很安静，读完了一本小说', testMemos);
  console.log(`   推荐标签: ${tags.join(', ')}\n`);
  
  // 6. 聚类测试
  console.log('6️⃣ 主题聚类测试...');
  const clusters = ai.clusterMemos(testMemos, 2);
  console.log(`   发现 ${clusters.length} 个主题:`);
  clusters.forEach((c, i) => {
    console.log(`   主题${i+1}: ${c.name} (${c.memoIds.length}条)`);
  });
  console.log('');
  
  console.log('✅ 所有测试完成!');
}

runTests().catch(console.error);
