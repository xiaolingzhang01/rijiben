/**
 * MindFlow - 自定义 Hooks
 */

import { useState, useCallback, useEffect, useRef } from 'react';
import { useMemosStore, useUIStore, useTagsStore } from '../stores';
import { Layout } from '../utils/constants';

// ==================== 输入框 Hook ====================

export const useInput = () => {
  const {
    inputText,
    selectedTags,
    isInputFocused,
    showTagSuggestions,
    tagQuery,
    setInputText,
    addSelectedTag,
    removeSelectedTag,
    setInputFocused,
    setShowTagSuggestions,
    setTagQuery,
    clearInput,
  } = useUIStore();

  const addMemo = useMemosStore((state) => state.addMemo);
  const { getTagSuggestions, addTag, addToRecentTags } = useTagsStore();

  // 检测标签输入
  const handleTextChange = useCallback(
    (text: string) => {
      setInputText(text);

      // 检测 # 触发标签建议
      const lastHashIndex = text.lastIndexOf('#');
      if (lastHashIndex !== -1 && lastHashIndex === text.length - 1) {
        setShowTagSuggestions(true);
        setTagQuery('');
      } else if (lastHashIndex !== -1 && showTagSuggestions) {
        const afterHash = text.substring(lastHashIndex + 1);
        // 如果包含空格，结束标签输入
        if (afterHash.includes(' ')) {
          setShowTagSuggestions(false);
        } else {
          setTagQuery(afterHash);
        }
      } else {
        setShowTagSuggestions(false);
      }
    },
    [setInputText, setShowTagSuggestions, setTagQuery, showTagSuggestions]
  );

  // 选择标签
  const handleSelectTag = useCallback(
    (tag: string) => {
      addSelectedTag(tag);
      addToRecentTags(tag);

      // 从输入中移除 #query
      const lastHashIndex = inputText.lastIndexOf('#');
      if (lastHashIndex !== -1) {
        const newText = inputText.substring(0, lastHashIndex).trim();
        setInputText(newText);
      }

      setShowTagSuggestions(false);
      setTagQuery('');
    },
    [
      addSelectedTag,
      addToRecentTags,
      inputText,
      setInputText,
      setShowTagSuggestions,
      setTagQuery,
    ]
  );

  // 创建新标签
  const handleCreateTag = useCallback(
    (tagName: string) => {
      const trimmed = tagName.trim();
      if (trimmed) {
        addTag(trimmed);
        handleSelectTag(trimmed);
      }
    },
    [addTag, handleSelectTag]
  );

  // 提交思绪
  const handleSubmit = useCallback(() => {
    const trimmedText = inputText.trim();
    if (!trimmedText) return;

    // 清理文本中的 # 符号
    const cleanText = trimmedText.replace(/#(\w+)/g, '$1');
    addMemo(cleanText, selectedTags);
    clearInput();
  }, [inputText, selectedTags, addMemo, clearInput]);

  // 字数统计
  const charCount = inputText.length;
  const isOverLimit = charCount > Layout.maxContentLength;
  const remainingChars = Layout.maxContentLength - charCount;

  // 获取标签建议
  const tagSuggestions = getTagSuggestions(tagQuery);

  return {
    // 状态
    inputText,
    selectedTags,
    isInputFocused,
    showTagSuggestions,
    tagQuery,
    charCount,
    isOverLimit,
    remainingChars,
    tagSuggestions,

    // 动作
    setInputText: handleTextChange,
    setInputFocused,
    addSelectedTag: handleSelectTag,
    removeSelectedTag,
    handleCreateTag,
    handleSubmit,
    clearInput,
  };
};

// ==================== 思绪列表 Hook ====================

export const useMemoList = () => {
  const memos = useMemosStore((state) => state.memos);
  const isLoading = useMemosStore((state) => state.isLoading);
  const hasMore = useMemosStore((state) => state.hasMore);
  const refreshMemos = useMemosStore((state) => state.refreshMemos);
  const loadMore = useMemosStore((state) => state.loadMore);
  const deleteMemo = useMemosStore((state) => state.deleteMemo);

  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);

  // 下拉刷新
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refreshMemos();
    setRefreshing(false);
  }, [refreshMemos]);

  // 上拉加载更多
  const onLoadMore = useCallback(async () => {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    await loadMore();
    setLoadingMore(false);
  }, [loadingMore, hasMore, loadMore]);

  return {
    memos,
    isLoading,
    hasMore,
    refreshing,
    loadingMore,
    onRefresh,
    onLoadMore,
    deleteMemo,
  };
};

// ==================== 今日思绪 Hook ====================

export const useTodayMemos = () => {
  const getTodayMemos = useMemosStore((state) => state.getTodayMemos);
  const [count, setCount] = useState(0);

  useEffect(() => {
    const memos = getTodayMemos();
    setCount(memos.length);
  }, [getTodayMemos]);

  return { count };
};

// ==================== 标签管理 Hook ====================

export const useTagManagement = () => {
  const tags = useTagsStore((state) => state.tags);
  const recentTags = useTagsStore((state) => state.recentTags);
  const getTagSuggestions = useTagsStore((state) => state.getTagSuggestions);
  const addTag = useTagsStore((state) => state.addTag);

  return {
    tags,
    recentTags,
    getTagSuggestions,
    addTag,
  };
};

// ==================== 防抖 Hook ====================

export const useDebounce = <T>(value: T, delay: number): T => {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(timer);
    };
  }, [value, delay]);

  return debouncedValue;
};

// ==================== 点击外部 Hook ====================

export const useClickOutside = (
  ref: React.RefObject<any>,
  callback: () => void
) => {
  useEffect(() => {
    const handleClickOutside = (event: any) => {
      if (ref.current && !ref.current.contains(event.target)) {
        callback();
      }
    };

    // 使用 touchstart 适配移动端
    document.addEventListener('touchstart', handleClickOutside);
    return () => {
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [ref, callback]);
};
