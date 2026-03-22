/**
 * StatsScreen - 统计页面
 * 
 * 展示用户的记录统计数据：
 * - 记录热力图
 * - 情绪趋势
 * - 标签分布
 * - 连续记录天数
 */

import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Dimensions,
} from 'react-native';
import { Text, Card, Divider } from 'react-native-paper';

import { Colors, Spacing } from '../utils/constants';
import { formatDate } from '../utils/date';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Mock 统计数据
const STATS = {
  totalMemos: 156,
  totalTags: 12,
  currentStreak: 7,
  longestStreak: 23,
  thisWeek: 12,
  thisMonth: 45,
};

// 标签分布数据
const TAG_DISTRIBUTION = [
  { name: '工作', count: 35, color: '#5B8DEF' },
  { name: '情绪', count: 28, color: '#FF6B6B' },
  { name: '成长', count: 24, color: '#52C41A' },
  { name: '读书', count: 18, color: '#FAAD14' },
  { name: '其他', count: 51, color: '#999999' },
];

// 情绪分布数据
const EMOTION_DISTRIBUTION = {
  positive: 68,
  neutral: 22,
  negative: 10,
};

// 生成热力图数据（过去 30 天）
const generateHeatmapData = () => {
  const data: { date: Date; count: number }[] = [];
  const today = new Date();
  
  for (let i = 29; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    // 随机生成记录数量
    const count = Math.random() > 0.3 ? Math.floor(Math.random() * 8) + 1 : 0;
    data.push({ date, count });
  }
  
  return data;
};

const HEATMAP_DATA = generateHeatmapData();

// 获取颜色强度
const getHeatmapColor = (count: number): string => {
  if (count === 0) return '#E8E8E8';
  if (count <= 2) return '#C7E3FF';
  if (count <= 4) return '#8FC7FF';
  if (count <= 6) return '#5B8DEF';
  return '#2E5AAC';
};

export default function StatsScreen(): React.JSX.Element {
  const [heatmapData] = useState(HEATMAP_DATA);

  // 渲染热力图
  const renderHeatmap = () => {
    return (
      <View style={styles.heatmapContainer}>
        <View style={styles.heatmapGrid}>
          {heatmapData.map((item, index) => (
            <View
              key={index}
              style={[
                styles.heatmapCell,
                { backgroundColor: getHeatmapColor(item.count) },
              ]}
            />
          ))}
        </View>
        <View style={styles.heatmapLegend}>
          <Text style={styles.legendText}>少</Text>
          {[0, 2, 4, 6, 8].map(level => (
            <View
              key={level}
              style={[
                styles.legendCell,
                { backgroundColor: getHeatmapColor(level) },
              ]}
            />
          ))}
          <Text style={styles.legendText}>多</Text>
        </View>
      </View>
    );
  };

  // 渲染标签分布
  const renderTagDistribution = () => {
    const total = TAG_DISTRIBUTION.reduce((sum, tag) => sum + tag.count, 0);
    
    return (
      <View style={styles.tagDistribution}>
        {TAG_DISTRIBUTION.map((tag, index) => {
          const percentage = (tag.count / total) * 100;
          return (
            <View key={index} style={styles.tagBarContainer}>
              <View style={styles.tagBarLabel}>
                <View style={[styles.tagDot, { backgroundColor: tag.color }]} />
                <Text style={styles.tagName}>{tag.name}</Text>
                <Text style={styles.tagCount}>{tag.count}</Text>
              </View>
              <View style={styles.tagBarBackground}>
                <View
                  style={[
                    styles.tagBarFill,
                    {
                      width: `${percentage}%`,
                      backgroundColor: tag.color,
                    },
                  ]}
                />
              </View>
            </View>
          );
        })}
      </View>
    );
  };

  // 渲染情绪分布
  const renderEmotionDistribution = () => {
    const total = EMOTION_DISTRIBUTION.positive + 
                  EMOTION_DISTRIBUTION.neutral + 
                  EMOTION_DISTRIBUTION.negative;
    
    return (
      <View style={styles.emotionContainer}>
        <View style={styles.emotionBar}>
          <View
            style={[
              styles.emotionSegment,
              {
                flex: EMOTION_DISTRIBUTION.positive,
                backgroundColor: '#52C41A',
              },
            ]}
          />
          <View
            style={[
              styles.emotionSegment,
              {
                flex: EMOTION_DISTRIBUTION.neutral,
                backgroundColor: '#999999',
              },
            ]}
          />
          <View
            style={[
              styles.emotionSegment,
              {
                flex: EMOTION_DISTRIBUTION.negative,
                backgroundColor: '#FF6B6B',
              },
            ]}
          />
        </View>
        
        <View style={styles.emotionLegend}>
          <View style={styles.emotionLegendItem}>
            <View style={[styles.emotionDot, { backgroundColor: '#52C41A' }]} />
            <Text style={styles.emotionText}>
              积极 {Math.round((EMOTION_DISTRIBUTION.positive / total) * 100)}%
            </Text>
          </View>
          <View style={styles.emotionLegendItem}>
            <View style={[styles.emotionDot, { backgroundColor: '#999999' }]} />
            <Text style={styles.emotionText}>
              中性 {Math.round((EMOTION_DISTRIBUTION.neutral / total) * 100)}%
            </Text>
          </View>
          <View style={styles.emotionLegendItem}>
            <View style={[styles.emotionDot, { backgroundColor: '#FF6B6B' }]} />
            <Text style={styles.emotionText}>
              消极 {Math.round((EMOTION_DISTRIBUTION.negative / total) * 100)}%
            </Text>
          </View>
        </View>
      </View>
    );
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>记录统计</Text>
      </View>

      {/* 概览卡片 */}
      <Card style={styles.overviewCard}>
        <Card.Content>
          <View style={styles.overviewRow}>
            <View style={styles.overviewItem}>
              <Text style={styles.overviewNumber}>{STATS.totalMemos}</Text>
              <Text style={styles.overviewLabel}>总记录</Text>
            </View>
            <View style={styles.overviewItem}>
              <Text style={styles.overviewNumber}>{STATS.totalTags}</Text>
              <Text style={styles.overviewLabel}>标签数</Text>
            </View>
            <View style={styles.overviewItem}>
              <Text style={styles.overviewNumber}>{STATS.currentStreak}</Text>
              <Text style={styles.overviewLabel}>连续天数</Text>
            </View>
          </View>
        </Card.Content>
      </Card>

      {/* 热力图 */}
      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.cardTitle}>📅 记录热力图</Text>
          <Text style={styles.cardSubtitle}>过去30天的记录情况</Text>
          {renderHeatmap()}
        </Card.Content>
      </Card>

      {/* 标签分布 */}
      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.cardTitle}>🏷️ 标签分布</Text>
          {renderTagDistribution()}
        </Card.Content>
      </Card>

      {/* 情绪分布 */}
      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.cardTitle}>😊 情绪分布</Text>
          {renderEmotionDistribution()}
        </Card.Content>
      </Card>

      {/* 里程碑 */}
      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.cardTitle}>🏆 里程碑</Text>
          <View style={styles.milestoneItem}>
            <Text style={styles.milestoneLabel}>最长连续记录</Text>
            <Text style={styles.milestoneValue}>{STATS.longestStreak} 天</Text>
          </View>
          <Divider style={styles.divider} />
          <View style={styles.milestoneItem}>
            <Text style={styles.milestoneLabel}>本周记录</Text>
            <Text style={styles.milestoneValue}>{STATS.thisWeek} 条</Text>
          </View>
          <Divider style={styles.divider} />
          <View style={styles.milestoneItem}>
            <Text style={styles.milestoneLabel}>本月记录</Text>
            <Text style={styles.milestoneValue}>{STATS.thisMonth} 条</Text>
          </View>
        </Card.Content>
      </Card>

      <View style={styles.footer} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    padding: Spacing.md,
    paddingBottom: Spacing.sm,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  overviewCard: {
    margin: Spacing.md,
    marginTop: 0,
    backgroundColor: Colors.primary,
    elevation: 2,
  },
  overviewRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  overviewItem: {
    alignItems: 'center',
  },
  overviewNumber: {
    fontSize: 28,
    fontWeight: '700',
    color: Colors.textWhite,
  },
  overviewLabel: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 4,
  },
  card: {
    margin: Spacing.md,
    marginTop: 0,
    backgroundColor: Colors.cardBackground,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  cardSubtitle: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: Spacing.md,
  },
  heatmapContainer: {
    marginTop: Spacing.sm,
  },
  heatmapGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  heatmapCell: {
    width: (SCREEN_WIDTH - Spacing.md * 4 - 29 * 4) / 30,
    height: (SCREEN_WIDTH - Spacing.md * 4 - 29 * 4) / 30,
    borderRadius: 2,
  },
  heatmapLegend: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginTop: Spacing.sm,
    gap: 4,
  },
  legendText: {
    fontSize: 12,
    color: Colors.textTertiary,
  },
  legendCell: {
    width: 12,
    height: 12,
    borderRadius: 2,
  },
  tagDistribution: {
    marginTop: Spacing.sm,
  },
  tagBarContainer: {
    marginBottom: Spacing.md,
  },
  tagBarLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  tagDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: Spacing.xs,
  },
  tagName: {
    flex: 1,
    fontSize: 14,
    color: Colors.textPrimary,
  },
  tagCount: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  tagBarBackground: {
    height: 8,
    backgroundColor: Colors.border,
    borderRadius: 4,
    overflow: 'hidden',
  },
  tagBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  emotionContainer: {
    marginTop: Spacing.sm,
  },
  emotionBar: {
    height: 24,
    flexDirection: 'row',
    borderRadius: 12,
    overflow: 'hidden',
  },
  emotionSegment: {
    height: '100%',
  },
  emotionLegend: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: Spacing.md,
  },
  emotionLegendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  emotionDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: Spacing.xs,
  },
  emotionText: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  milestoneItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  milestoneLabel: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  milestoneValue: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.primary,
  },
  divider: {
    backgroundColor: Colors.border,
  },
  footer: {
    height: Spacing.xl,
  },
});
