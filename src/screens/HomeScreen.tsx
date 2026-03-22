/**
 * MindFlow - HomeScreen 首页
 * 思绪日记应用的主页面
 */

import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  SafeAreaView,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { InputArea, MemoCard, InsightCard } from '../components';
import { useMemosStore, useInsightsStore, useUIStore } from '../stores';
import { useMemoList, useTodayMemos } from '../hooks';
import { Colors, Fonts, Spacing, Layout } from '../utils/constants';

// 列表头部组件
const ListHeader: React.FC = () => {
  const currentInsight = useInsightsStore((state) => state.currentInsight);
  const dismissInsight = useInsightsStore((state) => state.dismissInsight);
  const todayCount = useTodayMemos();

  return (
    <View>
      {/* 输入区域 */}
      <InputArea />

      {/* 洞察卡片 */}
      {currentInsight && (
        <View style={styles.insightSection}>
          <InsightCard
            insight={currentInsight}
            onDismiss={dismissInsight}
          />
        </View>
      )}

      {/* 今日思绪标题 */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>
          📝 今日思绪 {todayCount.count > 0 && `(${todayCount.count})`}
        </Text>
      </View>
    </View>
  );
};

// 空列表组件
const EmptyList: React.FC = () => (
  <View style={styles.emptyContainer}>
    <Text style={styles.emptyIcon}>📝</Text>
    <Text style={styles.emptyTitle}>还没有思绪记录</Text>
    <Text style={styles.emptySubtitle}>在上方输入框写下你的想法吧~</Text>
  </View>
);

// 加载更多组件
const ListFooter: React.FC<{ loading: boolean; hasMore: boolean }> = ({
  loading,
  hasMore,
}) => {
  if (!loading && !hasMore) return null;

  return (
    <View style={styles.footer}>
      <Text style={styles.footerText}>
        {loading ? '加载中...' : '没有更多了'}
      </Text>
    </View>
  );
};

export const HomeScreen: React.FC = () => {
  const memos = useMemosStore((state) => state.memos);
  const {
    refreshing,
    loadingMore,
    hasMore,
    onRefresh,
    onLoadMore,
    deleteMemo,
  } = useMemoList();

  // 刷新时重置UI状态
  const clearInput = useUIStore((state) => state.clearInput);

  useEffect(() => {
    // 初始化时生成洞察
    const generateInsight = useInsightsStore.getState().generateInsight;
    generateInsight();
  }, []);

  // 渲染思绪卡片
  const renderMemoCard = ({
    item,
    index,
  }: {
    item: (typeof memos)[0];
    index: number;
  }) => (
    <MemoCard
      memo={item}
      onDelete={deleteMemo}
      onPress={(memo) => {
        console.log('查看思绪详情:', memo.id);
        // TODO: 导航到详情页
      }}
      compact={false}
    />
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={Colors.background}
      />

      {/* 顶部导航栏 */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>思绪MindFlow</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.headerButton}>
            <Text style={styles.headerButtonText}>🔍</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerButton}>
            <Text style={styles.headerButtonText}>⚙️</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* 思绪列表 */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <FlatList
          data={memos}
          keyExtractor={(item) => item.id}
          renderItem={renderMemoCard}
          ListHeaderComponent={ListHeader}
          ListEmptyComponent={EmptyList}
          ListFooterComponent={
            <ListFooter loading={loadingMore} hasMore={hasMore} />
          }
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={Colors.primary}
              colors={[Colors.primary]}
            />
          }
          onEndReached={onLoadMore}
          onEndReachedThreshold={0.5}
          keyboardShouldPersistTaps="handled"
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  keyboardView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Layout.screenPadding,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  headerTitle: {
    fontSize: Fonts.sizeLG,
    fontWeight: Fonts.weightBold,
    color: Colors.textPrimary,
  },
  headerActions: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  headerButton: {
    padding: Spacing.xs,
  },
  headerButtonText: {
    fontSize: Fonts.sizeLG,
  },
  listContent: {
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.xl,
    flexGrow: 1,
  },
  insightSection: {
    marginTop: Spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Layout.screenPadding,
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  sectionTitle: {
    fontSize: Fonts.sizeBase,
    fontWeight: Fonts.weightSemiBold,
    color: Colors.textPrimary,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing['4xl'],
    marginTop: Spacing.xl,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: Spacing.md,
  },
  emptyTitle: {
    fontSize: Fonts.sizeLG,
    fontWeight: Fonts.weightMedium,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  emptySubtitle: {
    fontSize: Fonts.sizeSM,
    color: Colors.textTertiary,
  },
  footer: {
    paddingVertical: Spacing.md,
    alignItems: 'center',
  },
  footerText: {
    fontSize: Fonts.sizeXS,
    color: Colors.textTertiary,
  },
});
