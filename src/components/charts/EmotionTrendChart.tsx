import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Svg, { Path, Circle, Line, Text as SvgText, Defs, LinearGradient, Stop, Rect } from 'react-native-svg';
import { EmotionTrendPoint, EmotionType } from '../../types';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CHART_WIDTH = SCREEN_WIDTH - 64;
const CHART_HEIGHT = 180;
const PADDING = { top: 20, right: 30, bottom: 40, left: 40 };

interface EmotionTrendChartProps {
  data: EmotionTrendPoint[];
  width?: number;
  height?: number;
}

const emotionColors: Record<EmotionType, string> = {
  joy: '#FFD93D',
  calm: '#6BCB77',
  anxiety: '#FF6B6B',
  sad: '#4D96FF',
  angry: '#FF6B6B',
  neutral: '#95A5A6',
  excited: '#FF9F43',
};

const emotionLabels: Record<EmotionType, string> = {
  joy: '愉悦',
  calm: '平静',
  anxiety: '焦虑',
  sad: '悲伤',
  angry: '愤怒',
  neutral: '中性',
  excited: '兴奋',
};

export const EmotionTrendChart: React.FC<EmotionTrendChartProps> = ({
  data,
  width = CHART_WIDTH,
  height = CHART_HEIGHT,
}) => {
  if (data.length === 0) return null;

  const chartWidth = width - PADDING.left - PADDING.right;
  const chartHeight = height - PADDING.top - PADDING.bottom;

  // 计算坐标
  const getX = (index: number) =>
    PADDING.left + (index / (Math.max(data.length - 1, 1))) * chartWidth;
  const getY = (value: number) =>
    PADDING.top + ((1 - value) / 2) * chartHeight; // value: -1 to 1

  // 生成平滑曲线路径
  const generatePath = () => {
    if (data.length === 1) {
      const x = getX(0);
      const y = getY(data[0].value);
      return `M ${x} ${y}`;
    }

    let path = `M ${getX(0)} ${getY(data[0].value)}`;
    
    for (let i = 0; i < data.length - 1; i++) {
      const x0 = getX(i);
      const y0 = getY(data[i].value);
      const x1 = getX(i + 1);
      const y1 = getY(data[i + 1].value);
      
      const cp1x = x0 + (x1 - x0) * 0.3;
      const cp1y = y0;
      const cp2x = x1 - (x1 - x0) * 0.3;
      const cp2y = y1;
      
      path += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${x1} ${y1}`;
    }
    
    return path;
  };

  // 生成填充区域路径
  const generateAreaPath = () => {
    const linePath = generatePath();
    const lastX = getX(data.length - 1);
    const firstX = getX(0);
    const bottomY = PADDING.top + chartHeight;
    
    return `${linePath} L ${lastX} ${bottomY} L ${firstX} ${bottomY} Z`;
  };

  return (
    <View style={styles.container}>
      <Svg width={width} height={height}>
        <Defs>
          <LinearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor="#6C5CE7" stopOpacity="0.3" />
            <Stop offset="100%" stopColor="#6C5CE7" stopOpacity="0.05" />
          </LinearGradient>
        </Defs>

        {/* Y轴网格线和标签 */}
        {[-1, -0.5, 0, 0.5, 1].map((value, index) => {
          const y = getY(value);
          const labels: Record<number, string> = {
            '-1': '负面',
            '-0.5': '',
            '0': '中性',
            '0.5': '',
            '1': '正面',
          };
          
          return (
            <React.Fragment key={value}>
              <Line
                x1={PADDING.left}
                y1={y}
                x2={width - PADDING.right}
                y2={y}
                stroke="#E8E8E8"
                strokeWidth={1}
                strokeDasharray={value === 0 ? undefined : "4,4"}
              />
              <SvgText
                x={PADDING.left - 8}
                y={y + 4}
                fontSize="10"
                fill="#999"
                textAnchor="end"
              >
                {labels[value]}
              </SvgText>
            </React.Fragment>
          );
        })}

        {/* X轴标签 */}
        {data.map((point, index) => {
          if (index % Math.ceil(data.length / 5) !== 0 && index !== data.length - 1) return null;
          
          const date = new Date(point.date);
          const label = `${date.getMonth() + 1}/${date.getDate()}`;
          
          return (
            <SvgText
              key={point.date}
              x={getX(index)}
              y={height - 10}
              fontSize="10"
              fill="#999"
              textAnchor="middle"
            >
              {label}
            </SvgText>
          );
        })}

        {/* 填充区域 */}
        <Path
          d={generateAreaPath()}
          fill="url(#areaGradient)"
        />

        {/* 主线条 */}
        <Path
          d={generatePath()}
          fill="none"
          stroke="#6C5CE7"
          strokeWidth={3}
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* 数据点 */}
        {data.map((point, index) => (
          <Circle
            key={point.date}
            cx={getX(index)}
            cy={getY(point.value)}
            r={point.count > 1 ? 6 : 4}
            fill={emotionColors[point.emotion]}
            stroke="#FFF"
            strokeWidth={2}
          />
        ))}
      </Svg>

      {/* 图例 */}
      <View style={styles.legend}>
        {Object.entries(emotionLabels).slice(0, 4).map(([emotion, label]) => (
          <View key={emotion} style={styles.legendItem}>
            <View
              style={[
                styles.legendDot,
                { backgroundColor: emotionColors[emotion as EmotionType] },
              ]}
            />
            <View style={styles.legendTextContainer}>
              <SvgText style={styles.legendText}>{label}</SvgText>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 12,
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    marginTop: 8,
    gap: 16,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 4,
  },
  legendTextContainer: {},
  legendText: {
    fontSize: 11,
    color: '#666',
  },
});
