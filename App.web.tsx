/**
 * MindFlow - Web测试版本
 * 简化版App，用于在浏览器中预览测试
 */

import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Dimensions,
} from 'react-native';

const { width } = Dimensions.get('window');

// 模拟数据
const INITIAL_MEMOS = [
  {
    id: '1',
    content: '终于完成了项目的重构，代码整洁了很多。看到自己的努力有成果，特别有成就感！💪',
    tags: ['工作', '成就'],
    sentimentLabel: '积极',
    sentimentScore: 0.85,
    createdAt: Date.now() - 7200000,
  },
  {
    id: '2',
    content: '今天去了一家新开的咖啡馆，环境还可以，就是人有点多。咖啡味道中规中矩。',
    tags: ['生活', '咖啡'],
    sentimentLabel: '中性',
    sentimentScore: 0.1,
    createdAt: Date.now() - 86400000,
  },
  {
    id: '3',
    content: '又失眠了...脑子里各种想法停不下来。希望明天能好一些。',
    tags: ['睡眠', '焦虑'],
    sentimentLabel: '消极',
    sentimentScore: -0.6,
    createdAt: Date.now() - 259200000,
  },
];

// 颜色配置
const Colors = {
  background: '#0F172A',
  surface: 'rgba(30, 41, 59, 0.6)',
  primary: '#667eea',
  secondary: '#764ba2',
  textPrimary: '#E2E8F0',
  textSecondary: '#94A3B8',
  positive: '#10B981',
  neutral: '#64748B',
  negative: '#EF4444',
};

// 工具函数：格式化时间
const formatTime = (timestamp: number) => {
  const diff = Date.now() - timestamp;
  const hours = Math.floor(diff / 3600000);
  if (hours < 1) return '刚刚';
  if (hours < 24) return `${hours}小时前`;
  const days = Math.floor(hours / 24);
  if (days === 1) return '昨天';
  return `${days}天前`;
};

// MEMO卡片组件
const MemoCard: React.FC<{ memo: typeof INITIAL_MEMOS[0] }> = ({ memo }) => {
  const borderColor = 
    memo.sentimentLabel === '积极' ? Colors.positive :
    memo.sentimentLabel === '消极' ? Colors.negative : Colors.neutral;

  return (
    <View style={[styles.memoCard, { borderLeftColor: borderColor }]}>
      <Text style={styles.memoContent}>{memo.content}</Text>
      <View style={styles.memoMeta}>
        <View style={styles.memoTags}>
          {memo.tags.map((tag, i) => (
            <View key={i} style={styles.tagBadge}>
              <Text style={styles.tagText}>{tag}</Text>
            </View>
          ))}
        </View>
        <Text style={styles.memoTime}>{formatTime(memo.createdAt)}</Text>
      </View>
    </View>
  );
};

// 首页
const HomeScreen: React.FC = () => {
  const [memos, setMemos] = useState(INITIAL_MEMOS);
  const [inputText, setInputText] = useState('');
  const [tags, setTags] = useState<string[]>(['心情']);

  const addMemo = useCallback(() => {
    if (!inputText.trim()) return;
    
    const newMemo = {
      id: Date.now().toString(),
      content: inputText.trim(),
      tags: [...tags],
      sentimentLabel: '积极',
      sentimentScore: 0.5,
      createdAt: Date.now(),
    };
    
    setMemos([newMemo, ...memos]);
    setInputText('');
  }, [inputText, tags, memos]);

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>思绪 MindFlow</Text>
        <Text style={styles.headerDate}>2026年3月22日 星期日</Text>
      </View>

      <View style={styles.inputArea}>
        <TextInput
          style={styles.input}
          multiline
          placeholder="此刻，你在想什么..."
          placeholderTextColor="#64748B"
          value={inputText}
          onChangeText={setInputText}
        />
        <View style={styles.inputActions}>
          <View style={styles.tagRow}>
            {tags.map((tag, i) => (
              <View key={i} style={styles.inputTag}>
                <Text style={styles.inputTagText}>{tag}</Text>
              </View>
            ))}
            <TouchableOpacity 
              style={styles.addTagBtn}
              onPress={() => {
                const newTag = prompt('输入标签名:');
                if (newTag) setTags([...tags, newTag]);
              }}
            >
              <Text style={styles.addTagText}>+</Text>
            </TouchableOpacity>
          </View>
          <TouchableOpacity style={styles.saveBtn} onPress={addMemo}>
            <Text style={styles.saveBtnText}>记录</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.memoList} showsVerticalScrollIndicator={false}>
        {memos.map((memo) => (
          <MemoCard key={memo.id} memo={memo} />
        ))}
      </ScrollView>
    </View>
  );
};

// 洞察页
const InsightScreen: React.FC = () => {
  return (
    <View style={styles.screen}>
      <Text style={styles.pageTitle}>洞察</Text>
      
      <View style={styles.statsGrid}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>42</Text>
          <Text style={styles.statLabel}>本月记录</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>68%</Text>
          <Text style={styles.statLabel}>积极情绪</Text>
        </View>
      </View>

      <View style={styles.insightCard}>
        <Text style={styles.insightTitle}>🌟 本周洞察</Text>
        <Text style={styles.insightText}>
          过去一周，你的<Text style={styles.highlight}>工作相关</Text>记录占比较高（45%）。
          值得注意的是，<Text style={styles.highlight}>周三</Text>你的情绪波动较大。
        </Text>
      </View>

      <View style={styles.insightCard}>
        <Text style={styles.insightTitle}>🔗 思维连接</Text>
        <Text style={styles.insightText}>
          你多次提到"代码重构"和"学习新技术"，显示出
          <Text style={styles.highlight}>持续成长</Text>的意愿。
        </Text>
      </View>
    </View>
  );
};

// 星云页
const NebulaScreen: React.FC = () => {
  return (
    <View style={styles.screen}>
      <Text style={styles.pageTitle}>思维星云</Text>
      
      <View style={styles.nebulaContainer}>
        <View style={[styles.nebulaNode, styles.nodeWork]}>
          <Text style={styles.nodeText}>工作</Text>
          <Text style={styles.nodeCount}>15</Text>
        </View>
        <View style={[styles.nebulaNode, styles.nodeLife]}>
          <Text style={styles.nodeText}>生活</Text>
          <Text style={styles.nodeCount}>12</Text>
        </View>
        <View style={[styles.nebulaNode, styles.nodeThought]}>
          <Text style={styles.nodeText}>思考</Text>
          <Text style={styles.nodeCount}>8</Text>
        </View>
      </View>

      <View style={styles.insightCard}>
        <Text style={styles.insightTitle}>🌌 主题分布</Text>
        <Text style={styles.insightText}>
          你的思维星云呈现出<Text style={styles.highlight}>三个核心星系</Text>：
          工作、生活和深度思考。其中工作与生活之间的连接最为紧密。
        </Text>
      </View>
    </View>
  );
};

// 统计页
const StatsScreen: React.FC = () => {
  return (
    <View style={styles.screen}>
      <Text style={styles.pageTitle}>统计</Text>
      
      <View style={styles.statsGrid2}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>156</Text>
          <Text style={styles.statLabel}>总记录数</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>23</Text>
          <Text style={styles.statLabel}>标签数量</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>45天</Text>
          <Text style={styles.statLabel}>连续记录</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>128字</Text>
          <Text style={styles.statLabel}>平均长度</Text>
        </View>
      </View>
    </View>
  );
};

// 主App组件
export default function App() {
  const [activeTab, setActiveTab] = useState('home');

  const renderScreen = () => {
    switch (activeTab) {
      case 'home': return <HomeScreen />;
      case 'insight': return <InsightScreen />;
      case 'nebula': return <NebulaScreen />;
      case 'stats': return <StatsScreen />;
      default: return <HomeScreen />;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.mainContent}>
        {renderScreen()}
      </View>
      
      <View style={styles.tabBar}>
        {[
          { key: 'home', label: '首页', icon: '🏠' },
          { key: 'insight', label: '洞察', icon: '👁️' },
          { key: 'nebula', label: '星云', icon: '🌌' },
          { key: 'stats', label: '统计', icon: '📊' },
        ].map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={[styles.tabItem, activeTab === tab.key && styles.tabActive]}
            onPress={() => setActiveTab(tab.key)}
          >
            <Text style={styles.tabIcon}>{tab.icon}</Text>
            <Text style={[styles.tabLabel, activeTab === tab.key && styles.tabLabelActive]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  mainContent: {
    flex: 1,
  },
  screen: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 20,
  },
  header: {
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '300',
    color: Colors.textPrimary,
    letterSpacing: 2,
  },
  headerDate: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  inputArea: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
  },
  input: {
    color: Colors.textPrimary,
    fontSize: 16,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  inputActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
  },
  tagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  inputTag: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 15,
  },
  inputTagText: {
    color: 'white',
    fontSize: 12,
  },
  addTagBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(102,126,234,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addTagText: {
    color: Colors.primary,
    fontSize: 18,
  },
  saveBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 20,
  },
  saveBtnText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
  },
  memoList: {
    flex: 1,
  },
  memoCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 3,
  },
  memoContent: {
    color: Colors.textPrimary,
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 12,
  },
  memoMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  memoTags: {
    flexDirection: 'row',
    gap: 6,
  },
  tagBadge: {
    backgroundColor: 'rgba(102,126,234,0.2)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  tagText: {
    color: Colors.textSecondary,
    fontSize: 11,
  },
  memoTime: {
    color: '#64748B',
    fontSize: 12,
  },
  pageTitle: {
    fontSize: 24,
    fontWeight: '300',
    color: Colors.textPrimary,
    marginBottom: 20,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  statsGrid2: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  statCard: {
    flex: 1,
    minWidth: width / 2 - 28,
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 32,
    fontWeight: '300',
    color: Colors.primary,
  },
  statLabel: {
    color: Colors.textSecondary,
    fontSize: 12,
    marginTop: 4,
  },
  insightCard: {
    backgroundColor: 'rgba(102,126,234,0.15)',
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
  },
  insightTitle: {
    color: Colors.textPrimary,
    fontSize: 16,
    marginBottom: 12,
  },
  insightText: {
    color: '#CBD5E1',
    fontSize: 14,
    lineHeight: 22,
  },
  highlight: {
    backgroundColor: 'rgba(102,126,234,0.3)',
    color: '#A5B4FC',
    paddingHorizontal: 4,
    borderRadius: 4,
  },
  nebulaContainer: {
    height: 250,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  nebulaNode: {
    position: 'absolute',
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nodeWork: {
    width: 80,
    height: 80,
    backgroundColor: Colors.primary,
    top: 40,
    left: 50,
  },
  nodeLife: {
    width: 70,
    height: 70,
    backgroundColor: '#f5576c',
    top: 80,
    right: 60,
  },
  nodeThought: {
    width: 60,
    height: 60,
    backgroundColor: '#00f2fe',
    top: 30,
    right: 100,
  },
  nodeText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
  },
  nodeCount: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 12,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: 'rgba(15,23,42,0.95)',
    paddingVertical: 12,
    paddingBottom: 24,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.05)',
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  tabActive: {
    opacity: 1,
  },
  tabIcon: {
    fontSize: 20,
  },
  tabLabel: {
    color: '#64748B',
    fontSize: 11,
  },
  tabLabelActive: {
    color: Colors.primary,
  },
});