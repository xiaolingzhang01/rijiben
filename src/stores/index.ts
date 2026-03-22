/**
 * MindFlow - Zustand 状态管理
 * 管理思绪记录、标签、洞察等全局状态
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Memo, Tag, Insight } from '../types';
import { generateId, getTodayStart } from '../utils/date';

// ==================== Memos Store ====================

interface MemosState {
  memos: Memo[];
  isLoading: boolean;
  hasMore: boolean;
  page: number;
}

interface MemosActions {
  // CRUD 操作
  addMemo: (content: string, tags: string[]) => Memo;
  deleteMemo: (id: string) => void;
  updateMemo: (id: string, content: string, tags: string[]) => void;
  getMemoById: (id: string) => Memo | undefined;
  
  // 列表操作
  loadMemos: (page?: number) => Promise<void>;
  refreshMemos: () => Promise<void>;
  loadMore: () => Promise<void>;
  
  // 查询
  getTodayMemos: () => Memo[];
  getMemosByTag: (tagName: string) => Memo[];
  getWeeklyMemos: () => Memo[];
  searchMemos: (keyword: string) => Memo[];
}

const PAGE_SIZE = 20;

export const useMemosStore = create<MemosState & MemosActions>()(
  persist(
    (set, get) => ({
      // 初始状态
      memos: [],
      isLoading: false,
      hasMore: true,
      page: 1,

      // 添加思绪
      addMemo: (content: string, tags: string[]) => {
        const newMemo: Memo = {
          id: generateId(),
          content: content.trim(),
          tags,
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        
        set((state) => ({
          memos: [newMemo, ...state.memos],
        }));
        
        // 同时更新标签计数
        useTagsStore.getState().incrementTagCount(tags);
        
        return newMemo;
      },

      // 删除思绪
      deleteMemo: (id: string) => {
        const memo = get().memos.find((m) => m.id === id);
        if (memo) {
          set((state) => ({
            memos: state.memos.filter((m) => m.id !== id),
          }));
          // 更新标签计数
          useTagsStore.getState().decrementTagCount(memo.tags);
        }
      },

      // 更新思绪
      updateMemo: (id: string, content: string, tags: string[]) => {
        const oldMemo = get().memos.find((m) => m.id === id);
        
        set((state) => ({
          memos: state.memos.map((m) =>
            m.id === id
              ? { ...m, content: content.trim(), tags, updatedAt: new Date() }
              : m
          ),
        }));
        
        // 更新标签计数
        if (oldMemo) {
          useTagsStore.getState().decrementTagCount(oldMemo.tags);
          useTagsStore.getState().incrementTagCount(tags);
        }
      },

      // 获取单个思绪
      getMemoById: (id: string) => {
        return get().memos.find((m) => m.id === id);
      },

      // 加载思绪列表（模拟分页）
      loadMemos: async (page = 1) => {
        set({ isLoading: true });
        
        // 模拟网络延迟
        await new Promise((resolve) => setTimeout(resolve, 300));
        
        const allMemos = get().memos;
        const start = (page - 1) * PAGE_SIZE;
        const end = start + PAGE_SIZE;
        const paginatedMemos = allMemos.slice(start, end);
        
        set({
          isLoading: false,
          hasMore: end < allMemos.length,
          page,
        });
      },

      // 刷新列表
      refreshMemos: async () => {
        set({ isLoading: true, page: 1 });
        await new Promise((resolve) => setTimeout(resolve, 300));
        set({ isLoading: false, hasMore: get().memos.length > PAGE_SIZE });
      },

      // 加载更多
      loadMore: async () => {
        if (!get().hasMore || get().isLoading) return;
        await get().loadMemos(get().page + 1);
      },

      // 获取今日思绪
      getTodayMemos: () => {
        const todayStart = getTodayStart();
        return get().memos.filter((m) => new Date(m.createdAt) >= todayStart);
      },

      // 根据标签获取思绪
      getMemosByTag: (tagName: string) => {
        return get().memos.filter((m) => m.tags.includes(tagName));
      },

      // 获取本周思绪
      getWeeklyMemos: () => {
        const now = new Date();
        const weekStart = new Date(now.setDate(now.getDate() - now.getDay()));
        weekStart.setHours(0, 0, 0, 0);
        return get().memos.filter((m) => new Date(m.createdAt) >= weekStart);
      },

      // 搜索思绪
      searchMemos: (keyword: string) => {
        const lowerKeyword = keyword.toLowerCase();
        return get().memos.filter(
          (m) =>
            m.content.toLowerCase().includes(lowerKeyword) ||
            m.tags.some((tag) => tag.toLowerCase().includes(lowerKeyword))
        );
      },
    }),
    {
      name: 'mindflow-memos',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ memos: state.memos }),
    }
  )
);

// ==================== Tags Store ====================

interface TagsState {
  tags: Tag[];
  recentTags: string[];
}

interface TagsActions {
  // 标签管理
  addTag: (name: string) => void;
  deleteTag: (id: string) => void;
  getTagSuggestions: (query: string) => string[];
  
  // 计数管理
  incrementTagCount: (tagNames: string[]) => void;
  decrementTagCount: (tagNames: string[]) => void;
  
  // 最近使用
  addToRecentTags: (tagName: string) => void;
  getAllTagNames: () => string[];
}

export const useTagsStore = create<TagsState & TagsActions>()(
  persist(
    (set, get) => ({
      // 初始状态
      tags: [
        { id: '1', name: '工作', count: 5 },
        { id: '2', name: '情绪', count: 3 },
        { id: '3', name: '学习', count: 2 },
        { id: '4', name: '生活', count: 4 },
        { id: '5', name: '灵感', count: 1 },
      ],
      recentTags: ['工作', '情绪'],

      // 添加标签
      addTag: (name: string) => {
        const trimmedName = name.trim();
        if (!trimmedName) return;
        
        const exists = get().tags.some(
          (t) => t.name.toLowerCase() === trimmedName.toLowerCase()
        );
        
        if (!exists) {
          set((state) => ({
            tags: [
              ...state.tags,
              { id: generateId(), name: trimmedName, count: 0 },
            ],
          }));
        }
      },

      // 删除标签
      deleteTag: (id: string) => {
        set((state) => ({
          tags: state.tags.filter((t) => t.id !== id),
        }));
      },

      // 获取标签建议
      getTagSuggestions: (query: string) => {
        const lowerQuery = query.toLowerCase();
        return get()
          .tags.filter((t) => t.name.toLowerCase().includes(lowerQuery))
          .sort((a, b) => b.count - a.count)
          .map((t) => t.name)
          .slice(0, 5);
      },

      // 增加标签计数
      incrementTagCount: (tagNames: string[]) => {
        set((state) => ({
          tags: state.tags.map((t) =>
            tagNames.includes(t.name) ? { ...t, count: t.count + 1 } : t
          ),
        }));
      },

      // 减少标签计数
      decrementTagCount: (tagNames: string[]) => {
        set((state) => ({
          tags: state.tags.map((t) =>
            tagNames.includes(t.name)
              ? { ...t, count: Math.max(0, t.count - 1) }
              : t
          ),
        }));
      },

      // 添加到最近使用
      addToRecentTags: (tagName: string) => {
        set((state) => {
          const filtered = state.recentTags.filter((t) => t !== tagName);
          return {
            recentTags: [tagName, ...filtered].slice(0, 5),
          };
        });
      },

      // 获取所有标签名
      getAllTagNames: () => {
        return get().tags.map((t) => t.name);
      },
    }),
    {
      name: 'mindflow-tags',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

// ==================== Insights Store ====================

interface InsightsState {
  insights: Insight[];
  currentInsight: Insight | null;
}

interface InsightsActions {
  generateInsight: () => void;
  dismissInsight: () => void;
  getLatestInsight: () => Insight | null;
}

export const useInsightsStore = create<InsightsState & InsightsActions>()(
  persist(
    (set, get) => ({
      // 初始状态
      insights: [],
      currentInsight: {
        id: '1',
        title: '本周洞察',
        content: '你最近常思考职业发展，建议记录更多具体的想法和行动计划，帮助理清思路。',
        type: 'weekly',
        generatedAt: new Date(),
      },

      // 生成洞察
      generateInsight: () => {
        const memosStore = useMemosStore.getState();
        const weeklyMemos = memosStore.getWeeklyMemos();
        
        // 简单的洞察生成逻辑
        let content = '';
        if (weeklyMemos.length === 0) {
          content = '本周还没有记录思绪，开始记录你的想法吧！';
        } else {
          const tagCounts: Record<string, number> = {};
          weeklyMemos.forEach((m) => {
            m.tags.forEach((t) => {
              tagCounts[t] = (tagCounts[t] || 0) + 1;
            });
          });
          
          const topTags = Object.entries(tagCounts)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 2)
            .map(([name]) => name);
          
          if (topTags.length > 0) {
            content = `你最近常思考${topTags.join('、')}相关的内容，继续保持记录的习惯！`;
          } else {
            content = `本周已记录${weeklyMemos.length}条思绪，坚持记录是一种很好的习惯。`;
          }
        }
        
        const newInsight: Insight = {
          id: generateId(),
          title: '本周洞察',
          content,
          type: 'weekly',
          generatedAt: new Date(),
        };
        
        set((state) => ({
          insights: [newInsight, ...state.insights],
          currentInsight: newInsight,
        }));
      },

      // 关闭洞察
      dismissInsight: () => {
        set({ currentInsight: null });
      },

      // 获取最新洞察
      getLatestInsight: () => {
        return get().currentInsight;
      },
    }),
    {
      name: 'mindflow-insights',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

// ==================== UI State Store ====================

interface UIState {
  // 输入框状态
  inputText: string;
  selectedTags: string[];
  isInputFocused: boolean;
  showTagSuggestions: boolean;
  tagQuery: string;
  
  // 动作
  setInputText: (text: string) => void;
  setSelectedTags: (tags: string[]) => void;
  addSelectedTag: (tag: string) => void;
  removeSelectedTag: (tag: string) => void;
  setInputFocused: (focused: boolean) => void;
  setShowTagSuggestions: (show: boolean) => void;
  setTagQuery: (query: string) => void;
  clearInput: () => void;
}

export const useUIStore = create<UIState>()((set) => ({
  // 初始状态
  inputText: '',
  selectedTags: [],
  isInputFocused: false,
  showTagSuggestions: false,
  tagQuery: '',

  // 设置输入文本
  setInputText: (text) => set({ inputText: text }),

  // 设置选中的标签
  setSelectedTags: (tags) => set({ selectedTags: tags }),

  // 添加选中的标签
  addSelectedTag: (tag) =>
    set((state) => ({
      selectedTags: state.selectedTags.includes(tag)
        ? state.selectedTags
        : [...state.selectedTags, tag],
    })),

  // 移除选中的标签
  removeSelectedTag: (tag) =>
    set((state) => ({
      selectedTags: state.selectedTags.filter((t) => t !== tag),
    })),

  // 设置输入框焦点
  setInputFocused: (focused) => set({ isInputFocused: focused }),

  // 设置显示标签建议
  setShowTagSuggestions: (show) => set({ showTagSuggestions: show }),

  // 设置标签查询
  setTagQuery: (query) => set({ tagQuery: query }),

  // 清空输入
  clearInput: () =>
    set({
      inputText: '',
      selectedTags: [],
      showTagSuggestions: false,
      tagQuery: '',
    }),
}));
