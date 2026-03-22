import React, { useRef, useEffect, useState, useCallback } from 'react';
import {
  View,
  StyleSheet,
  Dimensions,
  PanResponder,
  GestureResponderEvent,
  PanResponderGestureState,
} from 'react-native';
import Svg, {
  Circle,
  Line,
  Text as SvgText,
  G,
  Defs,
  RadialGradient,
  Stop,
} from 'react-native-svg';
import { NebulaNode, NebulaLink } from '../../types';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const DEFAULT_WIDTH = SCREEN_WIDTH;
const DEFAULT_HEIGHT = SCREEN_HEIGHT * 0.6;

interface NebulaGraphProps {
  nodes: NebulaNode[];
  links: NebulaLink[];
  width?: number;
  height?: number;
  onNodePress?: (node: NebulaNode) => void;
  onNodeLongPress?: (node: NebulaNode) => void;
  onNodeDoublePress?: (node: NebulaNode) => void;
  selectedNodeId?: string | null;
  viewMode: 'tag' | 'theme';
}

// 节点颜色配置
const nodeColors = [
  '#6C5CE7',
  '#00B894',
  '#E17055',
  '#0984E3',
  '#FDCB6E',
  '#E84393',
  '#A29BFE',
  '#FD79A8',
];

export const NebulaGraph: React.FC<NebulaGraphProps> = ({
  nodes: initialNodes,
  links,
  width = DEFAULT_WIDTH,
  height = DEFAULT_HEIGHT,
  onNodePress,
  onNodeLongPress,
  onNodeDoublePress,
  selectedNodeId,
  viewMode,
}) => {
  const [nodes, setNodes] = useState<NebulaNode[]>([]);
  const [scale, setScale] = useState(1);
  const [translate, setTranslate] = useState({ x: 0, y: 0 });
  const animationRef = useRef<number | null>(null);
  const lastPressTime = useRef<number>(0);
  const lastPressNode = useRef<string | null>(null);

  // 初始化节点位置
  useEffect(() => {
    const centerX = width / 2;
    const centerY = height / 2;
    
    const initializedNodes = initialNodes.map((node, index) => ({
      ...node,
      x: node.x || centerX + (Math.random() - 0.5) * 200,
      y: node.y || centerY + (Math.random() - 0.5) * 200,
      vx: 0,
      vy: 0,
      color: node.color || nodeColors[index % nodeColors.length],
    }));
    
    setNodes(initializedNodes);
  }, [initialNodes, width, height, viewMode]);

  // 力导向图模拟
  useEffect(() => {
    if (nodes.length === 0) return;

    const simulate = () => {
      setNodes((prevNodes) => {
        const newNodes = [...prevNodes];
        const centerX = width / 2;
        const centerY = height / 2;

        // 应用力
        newNodes.forEach((node, i) => {
          let fx = 0;
          let fy = 0;

          // 1. 节点间的斥力
          newNodes.forEach((other, j) => {
            if (i === j) return;
            
            const dx = node.x - other.x;
            const dy = node.y - other.y;
            const dist = Math.sqrt(dx * dx + dy * dy) || 1;
            
            if (dist < 200) {
              const force = 5000 / (dist * dist);
              fx += (dx / dist) * force;
              fy += (dy / dist) * force;
            }
          });

          // 2. 连线的引力
          links.forEach((link) => {
            const sourceIndex = newNodes.findIndex((n) => n.id === link.source);
            const targetIndex = newNodes.findIndex((n) => n.id === link.target);
            
            if ((sourceIndex === i || targetIndex === i) && sourceIndex !== -1 && targetIndex !== -1) {
              const other = sourceIndex === i ? newNodes[targetIndex] : newNodes[sourceIndex];
              const dx = other.x - node.x;
              const dy = other.y - node.y;
              const dist = Math.sqrt(dx * dx + dy * dy) || 1;
              
              const targetDist = 100 + (1 - link.strength) * 100;
              const force = (dist - targetDist) * 0.01 * link.strength;
              
              fx += (dx / dist) * force;
              fy += (dy / dist) * force;
            }
          });

          // 3. 向中心的引力（防止飘出屏幕）
          const dx = centerX - node.x;
          const dy = centerY - node.y;
          fx += dx * 0.001;
          fy += dy * 0.001;

          // 应用速度
          node.vx = (node.vx || 0) * 0.8 + fx * 0.1;
          node.vy = (node.vy || 0) * 0.8 + fy * 0.1;
          
          // 限制最大速度
          const maxSpeed = 5;
          const speed = Math.sqrt((node.vx || 0) ** 2 + (node.vy || 0) ** 2);
          if (speed > maxSpeed) {
            node.vx = ((node.vx || 0) / speed) * maxSpeed;
            node.vy = ((node.vy || 0) / speed) * maxSpeed;
          }

          // 更新位置
          node.x += node.vx || 0;
          node.y += node.vy || 0;

          // 边界限制
          const margin = 30 + node.size / 2;
          node.x = Math.max(margin, Math.min(width - margin, node.x));
          node.y = Math.max(margin, Math.min(height - margin, node.y));
        });

        return newNodes;
      });

      animationRef.current = requestAnimationFrame(simulate);
    };

    simulate();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [nodes.length, links, width, height]);

  // 处理节点点击
  const handleNodePress = useCallback((node: NebulaNode) => {
    const now = Date.now();
    const timeDiff = now - lastPressTime.current;
    
    if (lastPressNode.current === node.id && timeDiff < 300) {
      // 双击
      onNodeDoublePress?.(node);
      lastPressTime.current = 0;
      lastPressNode.current = null;
    } else {
      // 单击
      lastPressTime.current = now;
      lastPressNode.current = node.id;
      onNodePress?.(node);
    }
  }, [onNodePress, onNodeDoublePress]);

  // 创建 PanResponder 用于拖拽画布
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderMove: (event: GestureResponderEvent, gestureState: PanResponderGestureState) => {
        setTranslate((prev) => ({
          x: prev.x + gestureState.dx,
          y: prev.y + gestureState.dy,
        }));
      },
    })
  ).current;

  // 计算节点连线
  const getLinkOpacity = (link: NebulaLink) => {
    if (!selectedNodeId) return link.strength * 0.5;
    if (link.source === selectedNodeId || link.target === selectedNodeId) {
      return link.strength;
    }
    return link.strength * 0.1;
  };

  const getNodeOpacity = (node: NebulaNode) => {
    if (!selectedNodeId || node.id === selectedNodeId) return 1;
    
    const isConnected = links.some(
      (link) =>
        (link.source === selectedNodeId && link.target === node.id) ||
        (link.target === selectedNodeId && link.source === node.id)
    );
    
    return isConnected ? 1 : 0.3;
  };

  return (
    <View style={[styles.container, { width, height }]} {...panResponder.panHandlers}>
      <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <Defs>
          {nodeColors.map((color, index) => (
            <RadialGradient
              key={index}
              id={`gradient-${index}`}
              cx="30%"
              cy="30%"
              rx="70%"
              ry="70%"
              fx="30%"
              fy="30%"
            >
              <Stop offset="0%" stopColor={color} stopOpacity={0.9} />
              <Stop offset="100%" stopColor={color} stopOpacity={0.6} />
            </RadialGradient>
          ))}
        </Defs>

        <G transform={`translate(${translate.x}, ${translate.y}) scale(${scale})`}>
          {/* 连线 */}
          {links.map((link, index) => {
            const source = nodes.find((n) => n.id === link.source);
            const target = nodes.find((n) => n.id === link.target);
            
            if (!source || !target) return null;

            return (
              <Line
                key={`${link.source}-${link.target}-${index}`}
                x1={source.x}
                y1={source.y}
                x2={target.x}
                y2={target.y}
                stroke="#6C5CE7"
                strokeWidth={1 + link.strength * 3}
                opacity={getLinkOpacity(link)}
              />
            );
          })}

          {/* 节点 */}
          {nodes.map((node, index) => {
            const colorIndex = nodeColors.indexOf(node.color) !== -1 
              ? nodeColors.indexOf(node.color) 
              : index % nodeColors.length;
            
            return (
              <G
                key={node.id}
                transform={`translate(${node.x}, ${node.y})`}
                onPress={() => handleNodePress(node)}
                onLongPress={() => onNodeLongPress?.(node)}
              >
                <Circle
                  r={node.size / 2 + 4}
                  fill="transparent"
                  stroke={selectedNodeId === node.id ? '#FFF' : 'transparent'}
                  strokeWidth={selectedNodeId === node.id ? 3 : 0}
                />
                <Circle
                  r={node.size / 2}
                  fill={`url(#gradient-${colorIndex})`}
                  opacity={getNodeOpacity(node)}
                  stroke={selectedNodeId === node.id ? '#FFF' : node.color}
                  strokeWidth={selectedNodeId === node.id ? 2 : 0}
                />
                
                <SvgText
                  y={node.size / 2 + 16}
                  fontSize={12}
                  fill="#333"
                  textAnchor="middle"
                  fontWeight={selectedNodeId === node.id ? 'bold' : 'normal'}
                  opacity={getNodeOpacity(node)}
                >
                  {node.label}
                </SvgText>
                
                <SvgText
                  y={node.size / 2 + 30}
                  fontSize={10}
                  fill="#666"
                  textAnchor="middle"
                  opacity={getNodeOpacity(node)}
                >
                  {node.memoCount} 条MEMO
                </SvgText>
              </G>
            );
          })}
        </G>
      </Svg>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FAFAFA',
    borderRadius: 16,
    overflow: 'hidden',
  },
});
