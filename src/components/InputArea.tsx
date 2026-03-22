/**
 * MindFlow - InputArea 输入区域组件
 * 包含输入框、标签输入和发送功能
 */

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { TagInput } from './TagInput';
import { useInput } from '../hooks';

export const InputArea: React.FC = () => {
  const {
    inputText,
    selectedTags,
    isInputFocused,
    showTagSuggestions,
    tagQuery,
    charCount,
    remainingChars,
    isOverLimit,
    tagSuggestions,
    setInputText,
    setInputFocused,
    addSelectedTag,
    removeSelectedTag,
    handleCreateTag,
    handleSubmit,
  } = useInput();

  return (
    <View style={styles.container}>
      <TagInput
        inputText={inputText}
        selectedTags={selectedTags}
        isFocused={isInputFocused}
        showTagSuggestions={showTagSuggestions}
        tagSuggestions={tagSuggestions}
        tagQuery={tagQuery}
        onChangeText={setInputText}
        onFocus={() => setInputFocused(true)}
        onBlur={() => setInputFocused(false)}
        onSelectTag={addSelectedTag}
        onCreateTag={handleCreateTag}
        onRemoveTag={removeSelectedTag}
        onSubmit={handleSubmit}
        charCount={charCount}
        remainingChars={remainingChars}
        isOverLimit={isOverLimit}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    // 容器样式由内部组件处理
  },
});
