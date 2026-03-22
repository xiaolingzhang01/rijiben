/**
 * MindFlow - InsightCard 洞察卡片组件
 */

import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { Colors, Fonts, Spacing, BorderRadius } from '../utils/constants';
import type { Insight } from '../types';

interface InsightCardProps {
  insight: Insight | null;
  onDismiss?: () => void;
  onPress?: () => void;
}

export const InsightCard: React.FC<InsightCardProps> = ({
  insight,
  onDismiss,
  onPress,
}) => {
  if (!insight) {
    return null;
  }

  const getIconByType = (type: Insight['type']) => {
    switch (type) {
      case 'weekly':
        return '📊';
      case 'monthly':
        return '📈';
      case 'ai':
        return '✨';
      default:
        return '💡';
    }
  };

  const getTypeLabel = (type: Insight['type']) => {
    switch (type) {
      case 'weekly':
        return '本周洞察';
      case 'monthly':
        return '月度总结';
      case 'ai':
        return 'AI 洞察';
      default:
        return '洞察';
    }
  };

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.8}
    >
      {/* 头部 */}
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <Text style={styles.icon}>{getIconByType(insight.type)}</Text>
          <Text style={styles.title}>{getTypeLabel(insight.type)}</Text>
        </View>
        
        {onDismiss && (
          <TouchableOpacity
            style={styles.dismissButton}
            onPress={onDismiss}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Text style={styles.dismissText}>×</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* 内容 */}
      <View style={styles.contentContainer}>
        <Text style={styles.content} numberOfLines={2}>
          "{insight.content}"
        </Text>
      </View>

      {/* 装饰元素 */}
      <View style={styles.decoration}>
        <View style={styles.decorationDot} />
        <View style={[styles.decorationDot, styles.decorationDotSmall]} />
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.primaryLight,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginHorizontal: Layout.screenPadding,
    marginBottom: Spacing.md,
    borderLeftWidth: 4,
    borderLeftColor: Colors.primary,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  icon: {
    fontSize: Fonts.sizeLG,
  },
  title: {
    fontSize: Fonts.sizeSM,
    fontWeight: Fonts.weightSemiBold,
    color: Colors.primary,
  },
  dismissButton: {
    padding: Spacing.xs,
  },
  dismissText: {
    fontSize: Fonts.sizeLG,
    color: Colors.textTertiary,
    fontWeight: Fonts.weightLight,
    lineHeight: Fonts.sizeLG,
  },
  contentContainer: {
    paddingRight: Spacing.md,
  },
  content: {
    fontSize: Fonts.sizeBase,
    color: Colors.textPrimary,
    lineHeight: Fonts.lineHeightRelaxed * Fonts.sizeBase,
  },
  decoration: {
    position: 'absolute',
    right: -10,
    bottom: -10,
    opacity: 0.1,
  },
  decorationDot: {
    width: 60,
    height: 60,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.primary,
    position: 'absolute',
    right: 0,
    bottom: 0,
  },
  decorationDotSmall: {
    width: 30,
    height: 30,
    right: 40,
    bottom: 40,
  },
});
