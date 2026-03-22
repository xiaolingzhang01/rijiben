/**
 * MindFlow - TagInput 标签输入组件
 * 支持 # 触发标签建议
 */

import React, { useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { Colors, Fonts, Spacing, BorderRadius, Layout } from '../utils/constants';
import { Tag } from './Tag';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface TagInputProps {
  // 输入状态
  inputText: string;
  selectedTags: string[];
  isFocused: boolean;
  
  // 标签建议
  showTagSuggestions: boolean;
  tagSuggestions: string[];
  tagQuery: string;
  
  // 事件
  onChangeText: (text: string) => void;
  onFocus: () => void;
  onBlur: () => void;
  onSelectTag: (tag: string) => void;
  onCreateTag: (tagName: string) => void;
  onRemoveTag: (tag: string) => void;
  onSubmit: () => void;
  
  // 统计
  charCount: number;
  remainingChars: number;
  isOverLimit: boolean;
}

export const TagInput: React.FC<TagInputProps> = ({
  inputText,
  selectedTags,
  isFocused,
  showTagSuggestions,
  tagSuggestions,
  tagQuery,
  onChangeText,
  onFocus,
  onBlur,
  onSelectTag,
  onCreateTag,
  onRemoveTag,
  onSubmit,
  charCount,
  remainingChars,
  isOverLimit,
}) => {
  const inputRef = useRef<TextInput>(null);

  const isSubmitDisabled = !inputText.trim() || isOverLimit;

  return (
    <View style={styles.container}>
      {/* 输入框区域 */}
      <View
        style={[
          styles.inputContainer,
          isFocused && styles.inputContainerFocused,
        ]}
      >
        {/* 已选标签展示 */}
        {selectedTags.length > 0 && (
          <View style={styles.selectedTagsContainer}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.selectedTagsContent}
            >
              {selectedTags.map((tag) => (
                <View key={tag} style={styles.selectedTagWrapper}>
                  <Tag
                    name={tag}
                    variant="filled"
                    size="sm"
                    onDelete={() => onRemoveTag(tag)}
                  />
                </View>
              ))}
            </ScrollView>
          </View>
        )}

        {/* 多行输入框 */}
        <TextInput
          ref={inputRef}
          style={styles.input}
          value={inputText}
          onChangeText={onChangeText}
          onFocus={onFocus}
          onBlur={onBlur}
          placeholder="今天在想什么？"
          placeholderTextColor={Colors.textTertiary}
          multiline
          maxLength={Layout.maxContentLength + 50}
          textAlignVertical="top"
          returnKeyType="default"
          blurOnSubmit={false}
        />

        {/* 字数统计 */}
        <View style={styles.footer}>
          <Text
            style={[
              styles.charCount,
              isOverLimit && styles.charCountOverLimit,
              charCount > Layout.maxContentLength * 0.8 &&
                !isOverLimit &&
                styles.charCountWarning,
            ]}
          >
            {isOverLimit
              ? `超出 ${Math.abs(remainingChars)} 字`
              : `${charCount}/${Layout.maxContentLength}`}
          </Text>
        </View>
      </View>

      {/* 标签建议下拉框 */}
      {showTagSuggestions && (
        <View style={styles.suggestionsContainer}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* 创建新标签选项 */}
            {tagQuery.length > 0 && !tagSuggestions.includes(tagQuery) && (
              <TouchableOpacity
                style={styles.suggestionItem}
                onPress={() => onCreateTag(tagQuery)}
              >
                <Text style={styles.suggestionText}>
                  创建 "<Text style={styles.suggestionHighlight}>{tagQuery}</Text>"
                </Text>
              </TouchableOpacity>
            )}

            {/* 现有标签建议 */}
            {tagSuggestions.map((tag) => (
              <TouchableOpacity
                key={tag}
                style={styles.suggestionItem}
                onPress={() => onSelectTag(tag)}
              >
                <Tag name={tag} variant="outlined" size="sm" />
              </TouchableOpacity>
            ))}

            {/* 无建议时的提示 */}
            {tagSuggestions.length === 0 && tagQuery.length === 0 && (
              <Text style={styles.noSuggestions}>输入标签名称...</Text>
            )}
          </ScrollView>
        </View>
      )}

      {/* 发送按钮 */}
      <View style={styles.submitContainer}>
        <TouchableOpacity
          style={[
            styles.submitButton,
            isSubmitDisabled && styles.submitButtonDisabled,
          ]}
          onPress={onSubmit}
          disabled={isSubmitDisabled}
          activeOpacity={0.7}
        >
          <Text
            style={[
              styles.submitText,
              isSubmitDisabled && styles.submitTextDisabled,
            ]}
          >
            发送
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: Layout.screenPadding,
    marginTop: Spacing.md,
  },
  inputContainer: {
    backgroundColor: Colors.cardBackground,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    minHeight: 120,
  },
  inputContainerFocused: {
    borderColor: Colors.primary,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 2,
  },
  selectedTagsContainer: {
    marginBottom: Spacing.sm,
  },
  selectedTagsContent: {
    flexDirection: 'row',
    flexWrap: 'nowrap',
  },
  selectedTagWrapper: {
    marginRight: Spacing.xs,
  },
  input: {
    fontSize: Fonts.sizeBase,
    color: Colors.textPrimary,
    lineHeight: Fonts.lineHeightNormal * Fonts.sizeBase,
    minHeight: 60,
    maxHeight: Layout.maxInputHeight,
    padding: 0,
    textAlignVertical: 'top',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: Spacing.sm,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  charCount: {
    fontSize: Fonts.sizeXS,
    color: Colors.textTertiary,
  },
  charCountWarning: {
    color: Colors.warning,
  },
  charCountOverLimit: {
    color: Colors.error,
    fontWeight: Fonts.weightMedium,
  },
  suggestionsContainer: {
    marginTop: Spacing.sm,
    backgroundColor: Colors.cardBackground,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    maxHeight: 50,
  },
  suggestionItem: {
    marginRight: Spacing.sm,
    justifyContent: 'center',
  },
  suggestionText: {
    fontSize: Fonts.sizeSM,
    color: Colors.textSecondary,
  },
  suggestionHighlight: {
    color: Colors.primary,
    fontWeight: Fonts.weightMedium,
  },
  noSuggestions: {
    fontSize: Fonts.sizeSM,
    color: Colors.textTertiary,
    fontStyle: 'italic',
  },
  submitContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: Spacing.sm,
  },
  submitButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    minWidth: 80,
    alignItems: 'center',
  },
  submitButtonDisabled: {
    backgroundColor: Colors.border,
  },
  submitText: {
    color: Colors.textWhite,
    fontSize: Fonts.sizeSM,
    fontWeight: Fonts.weightMedium,
  },
  submitTextDisabled: {
    color: Colors.textTertiary,
  },
});
