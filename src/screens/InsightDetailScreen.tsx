import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { Insight, InsightType, EmotionTrendPoint, ThemeStats } from '../types';
import {
  PatternCard,
  DeductionCard,
  AssociationCard,
} from '../components/insight';
import {
  EmotionTrendChart,
  ThemeDistributionChart,
  WordCloud,
} from '../components/charts';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface InsightDetailScreenProps {
  navigation?: any;
  route?: {
    params?: {
      insightId: string;
    };
  };
}

// 模拟详细数据
const mockInsightDetail: Record<string, Insight> = {
  '1': {
    id: '1',
    type: 'weekly',
    title: '📊 本周思绪洞察',
    dateRange: {
      start: '2026-03-16',
      end: '2026-03-22',
    },
    coreTheme: {
      name: '职业发展',
      count: 12,
    },
    repeatedQuestions: ['我是否在做对的事？', '这个职业方向适合我吗？'],
    emotionTrend: {
      description: '周中焦虑 → 周末平和',
      data: [
        { date: '2026-03-16', value: 0.2, emotion: 'neutral', count: 2 },
        { date: '2026-03-17', value: -0.3, emotion: 'anxiety', count: 3 },
        { date: '2026-03-18', value: -0.5, emotion: 'anxiety', count: 4 },
        { date: '2026-03-19', value: -0.2, emotion: 'sad', count: 2 },
        { date: '2026-03-20', value: 0.3, emotion: 'calm', count: 3 },
        { date: '2026-03-21', value: 0.6, emotion: 'joy', count: 4 },
        { date: '2026-03-22', value: 0.7, emotion: 'calm', count: 2 },
      ],
    },
    associations: [
      {
        themeA: '工作',
        themeB: '家庭',
        strength: 0.75,
        description: '你的"工作"思考常与"家庭"同时出现，说明你很重视工作与生活的平衡。',
      },
      {
        themeA: '学习',
        themeB: '焦虑',
        strength: 0.6,
        description: '记录中"学习"往往伴随轻微焦虑，可能源于对自我提升的压力。',
      },
    ],
    isRead: true,
    createdAt: '2026-03-22T01:00:00Z',
  },
};

const mockThemeStats: ThemeStats[] = [
  { name: '职业发展', count: 12, percentage: 30, color: '#6C5CE7' },
  { name: '人际关系', count: 8, percentage: 20, color: '#00B894' },
  { name: '学习成长', count: 6, percentage: 15, color: '#E17055' },
  { name: '健康生活', count: 5, percentage: 12, color: '#0984E3' },
  { name: '情绪管理', count: 4, percentage: 10, color: '#FDCB6E' },
  { name: '其他', count: 5, percentage: 13, color: '#95A5A6' },
];

const mockWordCloud = [
  { text: '工作', count: 15, sentiment: 'neutral' as const },
  { text: '成长', count: 12, sentiment: 'positive' as const },
  { text: '焦虑', count: 8, sentiment: 'negative' as const },
  { text: '家庭', count: 10, sentiment: 'positive' as const },
  { text: '目标', count: 9, sentiment: 'positive' as const },
  { text: '压力', count: 7, sentiment: 'negative' as const },
  { text: '平静', count: 6, sentiment: 'positive' as const },
  { text: '挑战', count: 5, sentiment: 'neutral' as const },
];

const typeLabels: Record<InsightType, string> = {
  weekly: '📊 周度洞察',
  monthly: '📈 月度洞察',
  pattern: '🔍 模式发现',
  deduction: '💡 智能推演',
};

const typeColors: Record<InsightType, string> = {
  weekly: '#6C5CE7',
  monthly: '#00B894',
  pattern: '#E17055',
  deduction: '#0984E3',
};

export const InsightDetailScreen: React.FC<InsightDetailScreenProps> = ({
  navigation,
  route,
}) => {
  const [insight, setInsight] = useState<Insight | null>(null);
  const insightId = route?.params?.insightId || '1';

  useEffect(() => {
    // 模拟获取数据
    setInsight(mockInsightDetail[insightId] || mockInsightDetail['1']);
  }, [insightId]);

  if (!insight) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>加载中...</Text>
      </View>
    );
  }

  const dateRangeText = `${new Date(insight.dateRange.start).toLocaleDateString('zh-CN')} - ${new Date(insight.dateRange.end).toLocaleDateString('zh-CN')}`;

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: typeColors[insight.type] }]}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation?.goBack()}
        >
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>

        <View style={styles.typeBadge}>
          <Text style={styles.typeText}>{typeLabels[insight.type]}</Text>
        </View>

        <Text style={styles.title}>{insight.title}</Text>
        <Text style={styles.dateRange}>{dateRangeText}</Text>
      </View>

      <View style={styles.content}>
        {/* 核心主题 */}
        {insight.coreTheme && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>🎯 核心主题</Text>
            <View style={styles.coreThemeBox}>
              <Text style={styles.coreThemeName}>{insight.coreTheme.name}</Text>
              <View style={styles.coreThemeCount}>
                <Text style={styles.coreThemeCountText}>
                  出现 {insight.coreTheme.count} 次
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* 反复出现的问题 */}
        {insight.repeatedQuestions && insight.repeatedQuestions.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>💭 反复出现的疑问</Text>
            {insight.repeatedQuestions.map((question, index) => (
              <View key={index} style={styles.questionBox}>
                <Text style={styles.questionText}>"{question}"</Text>
              </View>
            ))}
          </View>
        )}

        {/* 情绪趋势图 */}
        {insight.emotionTrend && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>😊 情绪趋势</Text>
            <Text style={styles.sectionSubtitle}>
              {insight.emotionTrend.description}
            </Text>
            <View style={styles.chartContainer}>
              <EmotionTrendChart data={insight.emotionTrend.data} />
            </View>
          </View>
        )}

        {/* 主题分布 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📊 主题分布</Text>
          <ThemeDistributionChart data={mockThemeStats} />
        </View>

        {/* 词云 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>☁️ 高频词汇</Text>
          <WordCloud data={mockWordCloud} />
        </View>

        {/* 关联发现 */}
        {insight.associations && insight.associations.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>🔗 关联发现</Text>
            {insight.associations.map((association, index) => (
              <AssociationCard
                key={index}
                association={association}
                index={index}
              />
            ))}
          </View>
        )}

        {/* 模式发现 */}
        {insight.patterns && insight.patterns.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>🔍 模式发现</Text>
            {insight.patterns.map((pattern, index) => (
              <PatternCard key={index} pattern={pattern} index={index} />
            ))}
          </View>
        )}

        {/* 演绎推理 */}
        {insight.deductions && insight.deductions.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>💡 智能推演</Text>
            {insight.deductions.map((deduction, index) => (
              <DeductionCard key={index} deduction={deduction} index={index} />
            ))}
          </View>
        )}

        <View style={styles.footer} />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F6FA',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  backIcon: {
    fontSize: 20,
    color: '#FFF',
    fontWeight: '600',
  },
  typeBadge: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    alignSelf: 'flex-start',
    marginBottom: 12,
  },
  typeText: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: '600',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 8,
  },
  dateRange: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
  },
  content: {
    padding: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 12,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
  },
  coreThemeBox: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  coreThemeName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  coreThemeCount: {
    backgroundColor: '#6C5CE7',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  coreThemeCountText: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: '600',
  },
  questionBox: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#FDCB6E',
  },
  questionText: {
    fontSize: 15,
    color: '#333',
    fontStyle: 'italic',
  },
  chartContainer: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  footer: {
    height: 32,
  },
});
