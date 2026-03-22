/**
 * MindFlow - Tag 标签展示组件
 */

import React from 'react';
import { TouchableOpacity, Text, StyleSheet, View } from 'react-native';
import { Colors, Fonts, Spacing, BorderRadius } from '../utils/constants';

interface TagProps {
  name: string;
  onPress?: () => void;
  onDelete?: () => void;
  size?: 'sm' | 'md';
  variant?: 'default' | 'filled' | 'outlined';
  disabled?: boolean;
}

export const Tag: React.FC<TagProps> = ({
  name,
  onPress,
  onDelete,
  size = 'md',
  variant = 'default',
  disabled = false,
}) => {
  const isPressable = !!onPress && !disabled;

  const getContainerStyle = () => {
    const baseStyle: any[] = [styles.container];
    
    // 尺寸
    if (size === 'sm') {
      baseStyle.push(styles.containerSm);
    } else {
      baseStyle.push(styles.containerMd);
    }
    
    // 变体
    if (variant === 'filled') {
      baseStyle.push(styles.containerFilled);
    } else if (variant === 'outlined') {
      baseStyle.push(styles.containerOutlined);
    } else {
      baseStyle.push(styles.containerDefault);
    }
    
    // 禁用状态
    if (disabled) {
      baseStyle.push(styles.containerDisabled);
    }
    
    return baseStyle;
  };

  const getTextStyle = () => {
    const baseStyle: any[] = [styles.text];
    
    if (size === 'sm') {
      baseStyle.push(styles.textSm);
    }
    
    if (variant === 'filled') {
      baseStyle.push(styles.textFilled);
    } else if (variant === 'outlined') {
      baseStyle.push(styles.textOutlined);
    } else {
      baseStyle.push(styles.textDefault);
    }
    
    if (disabled) {
      baseStyle.push(styles.textDisabled);
    }
    
    return baseStyle;
  };

  const content = (
    <View style={getContainerStyle()}>
      <Text style={getTextStyle()} numberOfLines={1}>
        #{name}
      </Text>
      {onDelete && (
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={onDelete}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Text style={styles.deleteText}>×</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  if (isPressable) {
    return (
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.7}
        disabled={disabled}
      >
        {content}
      </TouchableOpacity>
    );
  }

  return content;
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: BorderRadius.full,
  },
  containerMd: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
  },
  containerSm: {
    paddingHorizontal: Spacing.xs + 2,
    paddingVertical: 2,
  },
  containerDefault: {
    backgroundColor: Colors.tagBackground,
  },
  containerFilled: {
    backgroundColor: Colors.primary,
  },
  containerOutlined: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  containerDisabled: {
    backgroundColor: Colors.borderLight,
  },
  text: {
    fontSize: Fonts.sizeSM,
    fontWeight: Fonts.weightMedium,
  },
  textMd: {
    fontSize: Fonts.sizeSM,
  },
  textSm: {
    fontSize: Fonts.sizeXS,
  },
  textDefault: {
    color: Colors.tagText,
  },
  textFilled: {
    color: Colors.textWhite,
  },
  textOutlined: {
    color: Colors.primary,
  },
  textDisabled: {
    color: Colors.textTertiary,
  },
  deleteButton: {
    marginLeft: 4,
    paddingHorizontal: 2,
  },
  deleteText: {
    fontSize: Fonts.sizeSM,
    color: Colors.textTertiary,
    fontWeight: Fonts.weightBold,
  },
});
