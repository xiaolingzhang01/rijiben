/**
 * MindFlow - MemoCard 思绪卡片组件
 */

import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { Colors, Fonts, Spacing, BorderRadius } from '../utils/constants';
import { Tag } from './Tag';
import { formatRelativeTime } from '../utils/date';
import type { Memo } from '../types';

interface MemoCardProps {
  memo: Memo;
  onPress?: (memo: Memo) => void;
  onDelete?: (id: string) => void;
  onTagPress?: (tag: string) => void;
  compact?: boolean;
}

export const MemoCard: React.FC<MemoCardProps> = ({
  memo,
  onPress,
  onDelete,
  onTagPress,
  compact = false,
}) => {
  const handleLongPress = () => {
    Alert.alert(
      '操作',
      '选择要执行的操作',
      [
        { text: '取消', style: 'cancel' },
        {
          text: '删除',
          style: 'destructive',
          onPress: () => onDelete?.(memo.id),
        },
      ],
      { cancelable: true }
    );
  };

  const handleDelete = () => {
    Alert.alert(
      '确认删除',
      '确定要删除这条思绪吗？此操作不可恢复。',
      [
        { text: '取消', style: 'cancel' },
        {
          text: '删除',
          style: 'destructive',
          onPress: () => onDelete?.(memo.id),
        },
      ],
      { cancelable: true }
    );
  };

  return (
    <TouchableOpacity
      style={[styles.container, compact && styles.containerCompact]}
      onPress={() => onPress?.(memo)}
      onLongPress={handleLongPress}
      activeOpacity={0.8}
      delayLongPress={500}
    >
      {/* 内容 */}
      <Text
        style={[styles.content, compact && styles.contentCompact]}
        numberOfLines={compact ? 3 : undefined}
      >
        {memo.content}
      </Text>

      {/* 底部信息：标签和时间 */}
      <View style={styles.footer}>
        {/* 标签列表 */}
        {memo.tags.length > 0 && (
          <View style={styles.tagsContainer}>
            {memo.tags.slice(0, compact ? 3 : undefined).map((tag) => (
              <TouchableOpacity
                key={tag}
                onPress={() => onTagPress?.(tag)}
                activeOpacity={0.7}
              >
                <Tag name={tag} size="sm" />
              </TouchableOpacity>
            ))}
            {compact && memo.tags.length > 3 && (
              <Text style={styles.moreTags}>+{memo.tags.length - 3}</Text>
            )}
          </View>
        )}

        {/* 时间 */}
        <View style={styles.metaContainer}>
          <Text style={styles.time}>
            {formatRelativeTime(memo.createdAt)}
          </Text>
          
          {/* 删除按钮（仅在非紧凑模式显示） */}
          {!compact && (
            <TouchableOpacity
              style={styles.deleteButton}
              onPress={handleDelete}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Text style={styles.deleteText}>删除</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.cardBackground,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginHorizontal: Layout.screenPadding,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: Colors.cardShadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 4,
    elevation: 2,
  },
  containerCompact: {
    padding: Spacing.base,
  },
  content: {
    fontSize: Fonts.sizeBase,
    color: Colors.textPrimary,
    lineHeight: Fonts.lineHeightNormal * Fonts.sizeBase,
    marginBottom: Spacing.sm,
  },
  contentCompact: {
    fontSize: Fonts.sizeSM,
    lineHeight: Fonts.lineHeightNormal * Fonts.sizeSM,
    marginBottom: Spacing.base,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  tagsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: Spacing.xs,
    flex: 1,
  },
  moreTags: {
    fontSize: Fonts.sizeXS,
    color: Colors.textTertiary,
  },
  metaContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  time: {
    fontSize: Fonts.sizeXS,
    color: Colors.textTertiary,
  },
  deleteButton: {
    paddingHorizontal: Spacing.xs,
  },
  deleteText: {
    fontSize: Fonts.sizeXS,
    color: Colors.error,
  },
});
