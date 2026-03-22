/**
 * 思绪MindFlow - 智能日记APP
 * 
 * 模块1: 项目初始化与数据模型
 * 
 * 核心功能:
 * - 使用 WatermelonDB 作为本地数据库
 * - 支持 Memo(思绪卡片)、Tag(标签)、Insight(洞察报告)等数据模型
 * - 支持语义向量和情绪分析
 */

import React, { useEffect, useState } from 'react';
import {
  SafeAreaView,
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import 'react-native-get-random-values';
import { v4 as uuidv4 } from 'uuid';
import { database, DatabaseService } from './src/database';
import { Memo, Tag, Insight, TopicCluster, UserStats } from './src/models';
import { Q } from '@nozbe/watermelondb';
import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';

/**
 * 主应用组件
 */
const App: React.FC = () => {
  const [isInitialized, setIsInitialized] = useState(false);
  const [stats, setStats] = useState({
    totalMemos: 0,
    totalTags: 0,
    totalInsights: 0,
    totalTopicClusters: 0,
  });
  const [recentMemos, setRecentMemos] = useState<Memo[]>([]);
  const [loading, setLoading] = useState(false);

  /**
   * 初始化数据库和加载初始数据
   */
  useEffect(() => {
    initializeApp();
  }, []);

  /**
   * 初始化应用
   */
  const initializeApp = async () => {
    try {
      setLoading(true);
      
      // 验证数据库连接
      const dbService = DatabaseService.getInstance();
      const dbStats = await dbService.getStats();
      
      setStats({
        totalMemos: dbStats.totalMemos,
        totalTags: dbStats.totalTags,
        totalInsights: dbStats.totalInsights,
        totalTopicClusters: dbStats.totalTopicClusters,
      });

      // 加载最近的 Memo
      await loadRecentMemos();
      
      setIsInitialized(true);
      console.log('✅ 思绪MindFlow 初始化成功');
    } catch (error) {
      console.error('❌ 初始化失败:', error);
      Alert.alert('初始化错误', '数据库初始化失败，请检查配置');
    } finally {
      setLoading(false);
    }
  };

  /**
   * 加载最近的 Memo
   */
  const loadRecentMemos = async () => {
    const memosCollection = database.get('memos');
    const memos = await memosCollection
      .query(
        Q.where('is_deleted', false),
        Q.sortBy('created_at', Q.desc),
        Q.take(10)
      )
      .fetch() as Memo[];
    
    setRecentMemos(memos);
  };

  /**
   * 创建示例 Memo
   */
  const createSampleMemo = async () => {
    try {
      setLoading(true);
      
      await database.write(async () => {
        const emotions: Array<'positive' | 'negative' | 'neutral' | undefined> = [
          'positive', 'negative', 'neutral', undefined
        ];
        const randomEmotion = emotions[Math.floor(Math.random() * emotions.length)];
        
        const sampleContents = [
          '今天天气真好，心情也不错，去公园散步了一会儿。',
          '工作上遇到了一些挑战，需要调整一下思路。',
          '读了一本好书，有了新的感悟。',
          '和朋友聊天，分享了近期的想法。',
          '今天学习了新的技能，感觉收获很大。',
        ];
        const randomContent = sampleContents[Math.floor(Math.random() * sampleContents.length)];
        
        // 创建 Memo
        const memo = await database.get('memos').create((record: Memo) => {
          record.content = randomContent;
          record.emotion = randomEmotion;
          record.isDeleted = false;
          // 模拟语义向量（实际应用中应由 AI 生成）
          record.vectorJson = JSON.stringify(
            Array.from({ length: 128 }, () => Math.random() * 2 - 1)
          );
        });

        console.log('📝 创建 Memo:', memo.id);
      });

      // 刷新数据
      await refreshData();
      Alert.alert('成功', '示例思绪已创建');
    } catch (error) {
      console.error('创建 Memo 失败:', error);
      Alert.alert('错误', '创建思绪失败');
    } finally {
      setLoading(false);
    }
  };

  /**
   * 创建示例标签
   */
  const createSampleTag = async () => {
    try {
      setLoading(true);
      
      const sampleTags = [
        { name: '工作', color: '#4A90E2' },
        { name: '生活', color: '#7ED321' },
        { name: '学习', color: '#F5A623' },
        { name: '情感', color: '#D0021B' },
        { name: '健康', color: '#9013FE' },
      ];
      
      const randomTag = sampleTags[Math.floor(Math.random() * sampleTags.length)];
      
      await database.write(async () => {
        await database.get('tags').create((record: Tag) => {
          record.name = randomTag.name;
          record.color = randomTag.color;
          record.usageCount = 0;
        });
      });

      await refreshData();
      Alert.alert('成功', `标签 "${randomTag.name}" 已创建`);
    } catch (error) {
      console.error('创建 Tag 失败:', error);
      Alert.alert('错误', '创建标签失败');
    } finally {
      setLoading(false);
    }
  };

  /**
   * 创建示例洞察报告
   */
  const createSampleInsight = async () => {
    try {
      setLoading(true);
      
      const insightTypes: Array<'weekly' | 'monthly' | 'pattern' | 'inference'> = [
        'weekly', 'monthly', 'pattern', 'inference'
      ];
      const randomType = insightTypes[Math.floor(Math.random() * insightTypes.length)];
      
      const sampleInsights = {
        weekly: {
          title: '本周思绪回顾',
          content: '本周你记录了 15 条思绪，其中 60% 带有积极情绪。主要关注点在工作和个人成长方面。',
        },
        monthly: {
          title: '月度情绪分析',
          content: '本月情绪波动较大，前两周相对平稳，后两周出现了几次低谷。建议多关注自我调节。',
        },
        pattern: {
          title: '发现的模式：晨间思绪',
          content: '分析发现你在早晨 7-9 点记录的内容通常更加积极和富有创造性。',
        },
        inference: {
          title: '关于工作压力的推断',
          content: '根据你近期记录的内容，工作压力似乎有所上升。建议适当调整工作节奏。',
        },
      };
      
      const insight = sampleInsights[randomType];
      
      await database.write(async () => {
        await database.get('insights').create((record: Insight) => {
          record.type = randomType;
          record.title = insight.title;
          record.content = insight.content;
          record.relatedMemoIdsJson = JSON.stringify(['sample-1', 'sample-2']);
          record.isRead = false;
        });
      });

      await refreshData();
      Alert.alert('成功', `洞察 "${insight.title}" 已创建`);
    } catch (error) {
      console.error('创建 Insight 失败:', error);
      Alert.alert('错误', '创建洞察失败');
    } finally {
      setLoading(false);
    }
  };

  /**
   * 刷新数据
   */
  const refreshData = async () => {
    const dbService = DatabaseService.getInstance();
    const dbStats = await dbService.getStats();
    
    setStats({
      totalMemos: dbStats.totalMemos,
      totalTags: dbStats.totalTags,
      totalInsights: dbStats.totalInsights,
      totalTopicClusters: dbStats.totalTopicClusters,
    });
    
    await loadRecentMemos();
  };

  /**
   * 清空所有数据
   */
  const clearAllData = () => {
    Alert.alert(
      '确认清空',
      '确定要删除所有数据吗？此操作不可恢复。',
      [
        { text: '取消', style: 'cancel' },
        {
          text: '确定',
          style: 'destructive',
          onPress: async () => {
            try {
              setLoading(true);
              const dbService = DatabaseService.getInstance();
              await dbService.clearAllData();
              await refreshData();
              Alert.alert('完成', '所有数据已清空');
            } catch (error) {
              console.error('清空数据失败:', error);
              Alert.alert('错误', '清空数据失败');
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  /**
   * 格式化日期
   */
  const formatDate = (date: Date): string => {
    return format(date, 'MM月dd日 HH:mm', { locale: zhCN });
  };

  /**
   * 获取情绪显示文本
   */
  const getEmotionText = (emotion?: string): string => {
    const emotionMap: Record<string, string> = {
      positive: '😊 积极',
      negative: '😔 消极',
      neutral: '😐 中性',
    };
    return emotionMap[emotion || ''] || '未标记';
  };

  if (!isInitialized) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#4A90E2" />
        <Text style={styles.loadingText}>正在初始化思绪MindFlow...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>🧠 思绪MindFlow</Text>
        <Text style={styles.subtitle}>智能日记 · 情绪追踪 · AI洞察</Text>
      </View>

      <ScrollView style={styles.content}>
        {/* 统计卡片 */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{stats.totalMemos}</Text>
            <Text style={styles.statLabel}>思绪</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{stats.totalTags}</Text>
            <Text style={styles.statLabel}>标签</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{stats.totalInsights}</Text>
            <Text style={styles.statLabel}>洞察</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{stats.totalTopicClusters}</Text>
            <Text style={styles.statLabel}>主题</Text>
          </View>
        </View>

        {/* 操作按钮 */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.button, styles.primaryButton]}
            onPress={createSampleMemo}
            disabled={loading}
          >
            <Text style={styles.buttonText}>📝 添加思绪</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.button, styles.secondaryButton]}
            onPress={createSampleTag}
            disabled={loading}
          >
            <Text style={styles.buttonText}>🏷️ 添加标签</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.button, styles.secondaryButton]}
            onPress={createSampleInsight}
            disabled={loading}
          >
            <Text style={styles.buttonText}>💡 添加洞察</Text>
          </TouchableOpacity>
        </View>

        {/* 最近的思绪 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>最近的思绪</Text>
          {recentMemos.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>还没有记录任何思绪</Text>
              <Text style={styles.emptySubtext}>点击上方按钮开始记录</Text>
            </View>
          ) : (
            recentMemos.map((memo) => (
              <View key={memo.id} style={styles.memoCard}>
                <Text style={styles.memoContent} numberOfLines={3}>
                  {memo.content}
                </Text>
                <View style={styles.memoFooter}>
                  <Text style={styles.memoEmotion}>
                    {getEmotionText(memo.emotion)}
                  </Text>
                  <Text style={styles.memoDate}>
                    {formatDate(memo.createdAt)}
                  </Text>
                </View>
              </View>
            ))
          )}
        </View>

        {/* 清空按钮 */}
        <TouchableOpacity
          style={styles.clearButton}
          onPress={clearAllData}
          disabled={loading}
        >
          <Text style={styles.clearButtonText}>🗑️ 清空所有数据</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F6FA',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F6FA',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  header: {
    padding: 20,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E8E8E8',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1A1A1A',
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 4,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#4A90E2',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  button: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    marginHorizontal: 4,
    alignItems: 'center',
  },
  primaryButton: {
    backgroundColor: '#4A90E2',
  },
  secondaryButton: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#4A90E2',
  },
  buttonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 12,
  },
  emptyState: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 32,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
  },
  memoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  memoContent: {
    fontSize: 15,
    color: '#1A1A1A',
    lineHeight: 22,
    marginBottom: 12,
  },
  memoFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  memoEmotion: {
    fontSize: 13,
    color: '#4A90E2',
    fontWeight: '500',
  },
  memoDate: {
    fontSize: 12,
    color: '#999',
  },
  clearButton: {
    backgroundColor: '#FF6B6B',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 40,
  },
  clearButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default App;
