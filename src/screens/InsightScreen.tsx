import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { Insight, InsightType } from '../types';
import { InsightCard } from '../components/insight';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// 模拟数据
const mockInsights: Insight[] = [
  {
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
    emotionTrend: {
      description: '周中焦虑 → 周末平和',
      data: [],
    },
    isRead: false,
    createdAt: '2026-03-22T01:00:00Z',
  },
  {
    id: '2',
    type: 'pattern',
    title: '🔍 发现了你的思维定势',
    dateRange: {
      start: '2026-03-01',
      end: '2026-03-22',
    },
    coreTheme: {
      name: '工作压力',
      count: 8,
    },
    isRead: true,
    createdAt: '2026-03-20T10:00:00Z',
  },
  {
    id: '3',
    type: 'deduction',
    title: '💡 基于你的记录，我有一些想法',
    dateRange: {
      start: '2026-03-10',
      end: '2026-03-22',
    },
    isRead: false,
    createdAt: '2026-03-18T15:30:00Z',
  },
  {
    id: '4',
    type: 'monthly',
    title: '📈 3月思绪月度报告',
    dateRange: {
      start: '2026-03-01',
      end: '2026-03-31',
    },
    coreTheme: {
      name: '人际关系',
      count: 23,
    },
    emotionTrend: {
      description: '整体向好，焦虑减少20%',
      data: [],
    },
    isRead: true,
    createdAt: '2026-03-15T09:00:00Z',
  },
];

interface InsightScreenProps {
  navigation?: any;
}

const typeFilters: { type: InsightType | 'all'; label: string }[] = [
  { type: 'all', label: '全部' },
  { type: 'weekly', label: '周度' },
  { type: 'monthly', label: '月度' },
  { type: 'pattern', label: '模式' },
  { type: 'deduction', label: '推演' },
];

export const InsightScreen: React.FC<InsightScreenProps> = ({ navigation }) => {
  const [insights, setInsights] = useState<Insight[]>(mockInsights);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState<InsightType | 'all'>('all');

  const filteredInsights = selectedFilter === 'all'
    ? insights
    : insights.filter((i) => i.type === selectedFilter);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    // 模拟刷新
    setTimeout(() => {
      setRefreshing(false);
    }, 1500);
  }, []);

  const handleInsightPress = (insight: Insight) => {
    // 标记为已读
    setInsights((prev) =>
      prev.map((i) => (i.id === insight.id ? { ...i, isRead: true } : i))
    );
    // 导航到详情页
    navigation?.navigate('InsightDetail', { insightId: insight.id });
  };

  const renderFilterTabs = () => (
    <View style={styles.filterContainer}>
      <FlatList
        horizontal
        showsHorizontalScrollIndicator={false}
        data={typeFilters}
        keyExtractor={(item) => item.type}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[
              styles.filterButton,
              selectedFilter === item.type && styles.filterButtonActive,
            ]}
            onPress={() => setSelectedFilter(item.type)}
          >
            <Text
              style={[
                styles.filterText,
                selectedFilter === item.type && styles.filterTextActive,
              ]}
            >
              {item.label}
            </Text>
          </TouchableOpacity>
        )}
        contentContainerStyle={styles.filterList}
      />
    </View>
  );

  const renderHeader = () => (
    <View style={styles.header}>
      <Text style={styles.headerTitle}>AI 洞察</Text>
      <Text style={styles.headerSubtitle}>
        已发现 {insights.filter((i) => !i.isRead).length} 条新洞察
      </Text>
    </View>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyIcon}>🔍</Text>
      <Text style={styles.emptyTitle}>暂无此类洞察</Text>
      <Text style={styles.emptySubtitle}>继续记录，AI 会为你发现更多模式</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {renderHeader()}
      {renderFilterTabs()}

      <FlatList
        data={filteredInsights}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <InsightCard insight={item} onPress={() => handleInsightPress(item)} />
        )}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={renderEmptyState}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F6FA',
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 16,
    backgroundColor: '#FFF',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1A1A1A',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  filterContainer: {
    backgroundColor: '#FFF',
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  filterList: {
    paddingHorizontal: 12,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginHorizontal: 4,
    backgroundColor: '#F5F6FA',
  },
  filterButtonActive: {
    backgroundColor: '#6C5CE7',
  },
  filterText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  filterTextActive: {
    color: '#FFF',
    fontWeight: '600',
  },
  listContent: {
    paddingTop: 8,
    paddingBottom: 32,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#999',
  },
});
