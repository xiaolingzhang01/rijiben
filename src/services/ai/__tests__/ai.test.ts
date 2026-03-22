/**
 * AI引擎单元测试
 */

import { 
  getEmbeddingService,
  getSimilarityService,
  getSentimentService,
  getTagRecommendationService,
  getClusteringService,
  getInsightGenerator,
  getMindFlowAI
} from './services/ai';
import { Memo } from './types';

// Mock数据
const mockMemos: Memo[] = [
  {
    id: 'memo-001',
    content: '今天学习了TensorFlow.js的使用方法，感觉很充实！',
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
    tags: ['学习', '编程', 'AI']
  },
  {
    id: 'memo-002',
    content: '周末去爬山了，风景很美，身体也得到了锻炼。',
    createdAt: new Date('2024-01-02'),
    updatedAt: new Date('2024-01-02'),
    tags: ['运动', '户外']
  },
  {
    id: 'memo-003',
    content: '工作中遇到了一些挑战，但最终都解决了，很有成就感。',
    createdAt: new Date('2024-01-03'),
    updatedAt: new Date('2024-01-03'),
    tags: ['工作', '成长']
  },
  {
    id: 'memo-004',
    content: '读完了一本好书，收获很多新知识。',
    createdAt: new Date('2024-01-04'),
    updatedAt: new Date('2024-01-04'),
    tags: ['阅读', '学习']
  },
  {
    id: 'memo-005',
    content: '和家人一起吃饭，感觉很温暖。',
    createdAt: new Date('2024-01-05'),
    updatedAt: new Date('2024-01-05'),
    tags: ['家庭', '情感']
  }
];

describe('MindFlow AI引擎测试', () => {
  
  describe('1. 向量化服务', () => {
    const embeddingService = getEmbeddingService();

    test('embed应返回768维向量', async () => {
      const text = '测试文本';
      const vector = await embeddingService.embed(text);
      
      expect(vector).toHaveLength(768);
      expect(vector.every(v => typeof v === 'number' && !isNaN(v))).toBe(true);
    });

    test('embedBatch应批量向量化', async () => {
      const texts = ['文本1', '文本2', '文本3'];
      const vectors = await embeddingService.embedBatch(texts);
      
      expect(vectors).toHaveLength(3);
      vectors.forEach(v => expect(v).toHaveLength(768));
    });

    test('相同文本应产生相同向量', async () => {
      const text = '相同的测试文本';
      const vector1 = await embeddingService.embed(text);
      const vector2 = await embeddingService.embed(text);
      
      // 允许微小浮点误差
      vector1.forEach((v, i) => {
        expect(Math.abs(v - vector2[i])).toBeLessThan(0.0001);
      });
    });
  });

  describe('2. 相似度服务', () => {
    const similarityService = getSimilarityService();

    test('cosineSimilarity应计算正确', () => {
      const a = [1, 0, 0];
      const b = [0, 1, 0];
      const c = [1, 0, 0];
      
      // 正交向量相似度为0
      expect(similarityService.cosineSimilarity(a, b)).toBeCloseTo(0, 5);
      // 相同向量相似度为1
      expect(similarityService.cosineSimilarity(a, c)).toBeCloseTo(1, 5);
    });

    test('euclideanDistance应计算正确', () => {
      const a = [0, 0, 0];
      const b = [3, 4, 0];
      
      expect(similarityService.euclideanDistance(a, b)).toBeCloseTo(5, 5);
    });

    test('pearsonCorrelation应在[-1,1]范围内', () => {
      const a = [1, 2, 3, 4, 5];
      const b = [2, 4, 6, 8, 10];
      
      const corr = similarityService.pearsonCorrelation(a, b);
      expect(corr).toBeGreaterThanOrEqual(-1);
      expect(corr).toBeLessThanOrEqual(1);
    });
  });

  describe('3. 情感分析服务', () => {
    const sentimentService = getSentimentService();

    test('应识别积极情绪', async () => {
      const text = '今天真是太开心了！完成了一个大项目！';
      const result = await sentimentService.analyzeSentiment(text);
      
      expect(result.emotion).toBe('positive');
      expect(result.score).toBeGreaterThan(0.6);
    });

    test('应识别消极情绪', async () => {
      const text = '今天很难过，发生了一些不好的事情';
      const result = await sentimentService.analyzeSentiment(text);
      
      expect(result.emotion).toBe('negative');
      expect(result.score).toBeLessThan(0.4);
    });

    test('应识别中性情绪', async () => {
      const text = '今天天气晴朗';
      const result = await sentimentService.analyzeSentiment(text);
      
      expect(result.score).toBeGreaterThanOrEqual(0.4);
      expect(result.score).toBeLessThanOrEqual(0.6);
    });

    test('批处理应正常工作', async () => {
      const texts = ['开心', '难过', '一般'];
      const results = await sentimentService.analyzeBatch(texts);
      
      expect(results).toHaveLength(3);
      expect(results[0].emotion).toBe('positive');
      expect(results[1].emotion).toBe('negative');
    });
  });

  describe('4. 标签推荐服务', () => {
    const tagService = getTagRecommendationService();

    test('应推荐相关标签', async () => {
      const text = '今天在健身房锻炼了两个小时';
      const tags = await tagService.recommendTags(text, mockMemos, 5);
      
      expect(tags.length).toBeGreaterThan(0);
      expect(tags.length).toBeLessThanOrEqual(5);
    });

    test('应提供标签补全', async () => {
      const completions = await tagService.suggestTagCompletions('学', ['学习', '学生', '学校', '工作']);
      
      expect(completions).toContain('学习');
      expect(completions.length).toBeGreaterThan(0);
    });

    test('应识别热门标签', async () => {
      const trending = await tagService.getTrendingTags(mockMemos, 3);
      
      expect(trending.length).toBeLessThanOrEqual(3);
      expect(trending[0]).toHaveProperty('tag');
      expect(trending[0]).toHaveProperty('count');
    });
  });

  describe('5. 聚类服务', () => {
    const clusteringService = getClusteringService();

    test('应对MEMO进行聚类', async () => {
      // 为每个MEMO添加mock向量
      const memosWithVectors = mockMemos.map((memo, i) => ({
        ...memo,
        vector: Array(768).fill(0).map((_, j) => Math.sin(i * 100 + j) * 0.5)
      }));
      
      const clusters = await clusteringService.clusterMemos(memosWithVectors);
      
      expect(clusters.length).toBeGreaterThan(0);
      clusters.forEach(cluster => {
        expect(cluster).toHaveProperty('id');
        expect(cluster).toHaveProperty('name');
        expect(cluster).toHaveProperty('keywords');
        expect(cluster).toHaveProperty('memoIds');
        expect(cluster).toHaveProperty('coherence');
      });
    });

    test('聚类紧密度应在有效范围内', async () => {
      const memosWithVectors = mockMemos.map((memo, i) => ({
        ...memo,
        vector: Array(768).fill(i) // 每个簇内向量相同
      }));
      
      const clusters = await clusteringService.clusterMemos(memosWithVectors);
      
      clusters.forEach(cluster => {
        expect(cluster.coherence).toBeGreaterThanOrEqual(0);
        expect(cluster.coherence).toBeLessThanOrEqual(1);
      });
    });
  });

  describe('6. 洞察生成服务', () => {
    const insightGenerator = getInsightGenerator();

    test('应生成周度洞察', async () => {
      const insight = await insightGenerator.generateInsight('weekly', mockMemos);
      
      expect(insight.type).toBe('weekly');
      expect(insight).toHaveProperty('title');
      expect(insight).toHaveProperty('content');
      expect(insight.confidence).toBeGreaterThanOrEqual(0);
      expect(insight.confidence).toBeLessThanOrEqual(1);
    });

    test('应生成模式洞察', async () => {
      const insight = await insightGenerator.generateInsight('pattern', mockMemos);
      
      expect(insight.type).toBe('pattern');
      expect(insight.content.length).toBeGreaterThan(0);
    });

    test('应处理空数据', async () => {
      const insight = await insightGenerator.generateInsight('weekly', []);
      
      expect(insight).toBeDefined();
      expect(insight.confidence).toBe(0);
    });
  });

  describe('7. 统一AI引擎', () => {
    const ai = getMindFlowAI();

    test('应初始化所有服务', async () => {
      await ai.initialize();
      const status = ai.getStatus();
      
      expect(status.services).toEqual({
        embedding: true,
        similarity: true,
        sentiment: true,
        tags: true,
        clustering: true,
        insights: true
      });
    });

    test('processNewMemo应返回完整结果', async () => {
      const memo: Memo = {
        id: 'test-memo',
        content: '测试MEMO内容',
        createdAt: new Date(),
        updatedAt: new Date(),
        tags: []
      };
      
      const result = await ai.processNewMemo(memo, mockMemos);
      
      expect(result).toHaveProperty('memo');
      expect(result).toHaveProperty('vector');
      expect(result).toHaveProperty('recommendedTags');
      expect(result.memo.sentiment).toBeDefined();
      expect(result.vector).toHaveLength(768);
    });
  });
});
