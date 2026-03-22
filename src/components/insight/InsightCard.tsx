import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { Insight, InsightType } from '../../types';

interface InsightCardProps {
  insight: Insight;
  onPress: () => void;
}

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

export const InsightCard: React.FC<InsightCardProps> = ({
  insight,
  onPress,
}) => {
  const dateRangeText = `${new Date(insight.dateRange.start).toLocaleDateString('zh-CN', {
    month: 'short',
    day: 'numeric',
  })} - ${new Date(insight.dateRange.end).toLocaleDateString('zh-CN', {
    month: 'short',
    day: 'numeric',
  })}`;

  return (
    <TouchableOpacity
      style={[styles.container, !insight.isRead && styles.unread]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View style={styles.header}>
        <View
          style={[
            styles.typeBadge,
            { backgroundColor: `${typeColors[insight.type]}20` },
          ]}
        >
          <Text
            style={[styles.typeText, { color: typeColors[insight.type] }]}
          >
            {typeLabels[insight.type]}
          </Text>
        </View>
        {!insight.isRead && <View style={styles.unreadDot} />}
      </View>

      <Text style={styles.title}>{insight.title}</Text>

      {insight.coreTheme && (
        <View style={styles.highlightRow}>
          <Text style={styles.highlightLabel}>🎯 核心主题</Text>
          <Text style={styles.highlightValue}>
            {insight.coreTheme.name} (出现{insight.coreTheme.count}次)
          </Text>
        </View>
      )}

      {insight.emotionTrend && (
        <View style={styles.highlightRow}>
          <Text style={styles.highlightLabel}>😊 情绪趋势</Text>
          <Text style={styles.highlightValue} numberOfLines={1}>
            {insight.emotionTrend.description}
          </Text>
        </View>
      )}

      <View style={styles.footer}>
        <Text style={styles.dateRange}>{dateRangeText}</Text>
        <Text style={styles.createdAt}>
          {new Date(insight.createdAt).toLocaleDateString('zh-CN')}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  unread: {
    borderLeftWidth: 3,
    borderLeftColor: '#6C5CE7',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  typeBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  typeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FF6B6B',
  },
  title: {
    fontSize: 17,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 12,
  },
  highlightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  highlightLabel: {
    fontSize: 13,
    color: '#666',
    marginRight: 8,
    width: 80,
  },
  highlightValue: {
    flex: 1,
    fontSize: 13,
    color: '#333',
    fontWeight: '500',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  dateRange: {
    fontSize: 12,
    color: '#999',
  },
  createdAt: {
    fontSize: 12,
    color: '#999',
  },
});
