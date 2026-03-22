import React, { useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { NebulaNode, NebulaLink } from '../types';
import { NebulaGraph, NodeDetailModal, NebulaControls } from '../components/nebula';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface NebulaScreenProps {
  navigation?: any;
}

// 模拟标签视图数据
const mockTagNodes: NebulaNode[] = [
  { id: '1', label: '工作', size: 60, x: 0, y: 0, color: '#6C5CE7', memoCount: 15, type: 'tag', relatedMemos: ['1', '2', '3'] },
  { id: '2', label: '生活', size: 50, x: 0, y: 0, color: '#00B894', memoCount: 12, type: 'tag', relatedMemos: ['4', '5'] },
  { id: '3', label: '学习', size: 45, x: 0, y: 0, color: '#E17055', memoCount: 10, type: 'tag', relatedMemos: ['6', '7'] },
  { id: '4', label: '家庭', size: 55, x: 0, y: 0, color: '#0984E3', memoCount: 14, type: 'tag', relatedMemos: ['8', '9'] },
  { id: '5', label: '健康', size: 40, x: 0, y: 0, color: '#FDCB6E', memoCount: 8, type: 'tag', relatedMemos: ['10'] },
  { id: '6', label: '旅行', size: 35, x: 0, y: 0, color: '#E84393', memoCount: 6, type: 'tag', relatedMemos: ['11'] },
  { id: '7', label: '读书', size: 38, x: 0, y: 0, color: '#A29BFE', memoCount: 7, type: 'tag', relatedMemos: ['12'] },
  { id: '8', label: '运动', size: 42, x: 0, y: 0, color: '#FD79A8', memoCount: 9, type: 'tag', relatedMemos: ['13'] },
  { id: '9', label: '情绪', size: 48, x: 0, y: 0, color: '#6C5CE7', memoCount: 11, type: 'tag', relatedMemos: ['14'] },
  { id: '10', label: '目标', size: 44, x: 0, y: 0, color: '#00B894', memoCount: 8, type: 'tag', relatedMemos: ['15'] },
];

const mockTagLinks: NebulaLink[] = [
  { id: 'l1', source: '1', target: '4', strength: 0.8, memoCount: 6 },
  { id: 'l2', source: '1', target: '9', strength: 0.6, memoCount: 4 },
  { id: 'l3', source: '2', target: '5', strength: 0.7, memoCount: 5 },
  { id: 'l4', source: '2', target: '6', strength: 0.5, memoCount: 3 },
  { id: 'l5', source: '3', target: '7', strength: 0.9, memoCount: 7 },
  { id: 'l6', source: '3', target: '10', strength: 0.6, memoCount: 4 },
  { id: 'l7', source: '4', target: '5', strength: 0.4, memoCount: 2 },
  { id: 'l8', source: '5', target: '8', strength: 0.8, memoCount: 6 },
  { id: 'l9', source: '6', target: '7', strength: 0.3, memoCount: 1 },
  { id: 'l10', source: '9', target: '10', strength: 0.5, memoCount: 3 },
];

// 模拟主题视图数据
const mockThemeNodes: NebulaNode[] = [
  { id: 't1', label: '职业发展', size: 70, x: 0, y: 0, color: '#6C5CE7', memoCount: 20, type: 'theme', relatedMemos: ['1', '2', '3', '4'] },
  { id: 't2', label: '人际关系', size: 60, x: 0, y: 0, color: '#00B894', memoCount: 16, type: 'theme', relatedMemos: ['5', '6', '7'] },
  { id: 't3', label: '学习成长', size: 55, x: 0, y: 0, color: '#E17055', memoCount: 14, type: 'theme', relatedMemos: ['8', '9'] },
  { id: 't4', label: '健康生活', size: 50, x: 0, y: 0, color: '#0984E3', memoCount: 12, type: 'theme', relatedMemos: ['10', '11'] },
  { id: 't5', label: '情绪管理', size: 58, x: 0, y: 0, color: '#FDCB6E', memoCount: 15, type: 'theme', relatedMemos: ['12', '13'] },
  { id: 't6', label: '财务规划', size: 40, x: 0, y: 0, color: '#E84393', memoCount: 8, type: 'theme', relatedMemos: ['14'] },
  { id: 't7', label: '创意灵感', size: 45, x: 0, y: 0, color: '#A29BFE', memoCount: 10, type: 'theme', relatedMemos: ['15', '16'] },
];

const mockThemeLinks: NebulaLink[] = [
  { id: 'tl1', source: 't1', target: 't3', strength: 0.7, memoCount: 8 },
  { id: 'tl2', source: 't1', target: 't5', strength: 0.6, memoCount: 6 },
  { id: 'tl3', source: 't2', target: 't5', strength: 0.8, memoCount: 10 },
  { id: 'tl4', source: 't2', target: 't4', strength: 0.5, memoCount: 4 },
  { id: 'tl5', source: 't3', target: 't7', strength: 0.6, memoCount: 5 },
  { id: 'tl6', source: 't4', target: 't5', strength: 0.7, memoCount: 7 },
  { id: 'tl7', source: 't5', target: 't6', strength: 0.4, memoCount: 3 },
  { id: 'tl8', source: 't6', target: 't1', strength: 0.5, memoCount: 4 },
];

export const NebulaScreen: React.FC<NebulaScreenProps> = ({ navigation }) => {
  const [viewMode, setViewMode] = useState<'tag' | 'theme'>('tag');
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedNode, setSelectedNode] = useState<NebulaNode | null>(null);
  const [scale, setScale] = useState(1);

  const currentNodes = useMemo(() => {
    return viewMode === 'tag' ? mockTagNodes : mockThemeNodes;
  }, [viewMode]);

  const currentLinks = useMemo(() => {
    return viewMode === 'tag' ? mockTagLinks : mockThemeLinks;
  }, [viewMode]);

  const handleNodePress = useCallback((node: NebulaNode) => {
    setSelectedNodeId(node.id === selectedNodeId ? null : node.id);
  }, [selectedNodeId]);

  const handleNodeLongPress = useCallback((node: NebulaNode) => {
    setSelectedNode(node);
    setModalVisible(true);
  }, []);

  const handleNodeDoublePress = useCallback((node: NebulaNode) => {
    navigation?.navigate('MemoList', {
      filter: {
        type: viewMode,
        value: node.label,
        memoIds: node.relatedMemos,
      },
    });
  }, [navigation, viewMode]);

  const handleViewModeChange = useCallback((mode: 'tag' | 'theme') => {
    setViewMode(mode);
    setSelectedNodeId(null);
  }, []);

  const handleReset = useCallback(() => {
    setScale(1);
    setSelectedNodeId(null);
  }, []);

  const handleZoomIn = useCallback(() => {
    setScale((prev) => Math.min(prev + 0.2, 2));
  }, []);

  const handleZoomOut = useCallback(() => {
    setScale((prev) => Math.max(prev - 0.2, 0.5));
  }, []);

  const handleViewMemos = useCallback(() => {
    setModalVisible(false);
    if (selectedNode) {
      navigation?.navigate('MemoList', {
        filter: {
          type: viewMode,
          value: selectedNode.label,
          memoIds: selectedNode.relatedMemos,
        },
      });
    }
  }, [navigation, selectedNode, viewMode]);

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>思维星云</Text>
        <Text style={styles.headerSubtitle}>
          {viewMode === 'tag' ? '🏷️ 标签视图' : '🎯 主题视图'} · 
          {currentNodes.length} 个节点 · {currentLinks.length} 条连接
        </Text>
      </View>

      {/* 提示信息 */}
      <View style={styles.tipsContainer}>
        <Text style={styles.tipsText}>
          点击高亮 · 长按详情 · 双击查看MEMO
        </Text>
      </View>

      {/* 星云图 */}
      <View style={styles.graphContainer}>
        <NebulaGraph
          nodes={currentNodes}
          links={currentLinks}
          width={SCREEN_WIDTH - 32}
          height={SCREEN_HEIGHT * 0.55}
          onNodePress={handleNodePress}
          onNodeLongPress={handleNodeLongPress}
          onNodeDoublePress={handleNodeDoublePress}
          selectedNodeId={selectedNodeId}
          viewMode={viewMode}
        />
      </View>

      {/* 选中节点信息 */}
      {selectedNodeId && (
        <View style={styles.selectedInfo}>
          {(() => {
            const node = currentNodes.find((n) => n.id === selectedNodeId);
            if (!node) return null;
            return (
              <>
                <View style={[styles.nodeDot, { backgroundColor: node.color }]} />
                <View style={styles.nodeInfo}>
                  <Text style={styles.nodeLabel}>{node.label}</Text>
                  <Text style={styles.nodeCount}>{node.memoCount} 条MEMO</Text>
                </View>
                <TouchableOpacity
                  style={styles.viewButton}
                  onPress={() => handleNodeDoublePress(node)}
                >
                  <Text style={styles.viewButtonText}>查看 →</Text>
                </TouchableOpacity>
              </>
            );
          })()}
        </View>
      )}

      {/* 控制面板 */}
      <NebulaControls
        viewMode={viewMode}
        onViewModeChange={handleViewModeChange}
        onReset={handleReset}
        onZoomIn={handleZoomIn}
        onZoomOut={handleZoomOut}
      />

      {/* 节点详情弹窗 */}
      <NodeDetailModal
        visible={modalVisible}
        node={selectedNode}
        onClose={() => setModalVisible(false)}
        onViewMemos={handleViewMemos}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F6FA',
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 12,
    backgroundColor: '#FFF',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1A1A1A',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  tipsContainer: {
    backgroundColor: '#6C5CE7',
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 8,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    alignSelf: 'center',
  },
  tipsText: {
    fontSize: 12,
    color: '#FFF',
    fontWeight: '500',
  },
  graphContainer: {
    flex: 1,
    marginHorizontal: 16,
    marginTop: 8,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: '#FAFAFA',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  selectedInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    marginHorizontal: 16,
    marginVertical: 12,
    padding: 16,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  nodeDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    marginRight: 12,
  },
  nodeInfo: {
    flex: 1,
  },
  nodeLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
  },
  nodeCount: {
    fontSize: 13,
    color: '#666',
    marginTop: 2,
  },
  viewButton: {
    backgroundColor: '#6C5CE7',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
  },
  viewButtonText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
  },
});
