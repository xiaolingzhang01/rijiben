import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Svg, { Text as SvgText } from 'react-native-svg';

interface WordCloudItem {
  text: string;
  count: number;
  sentiment?: 'positive' | 'negative' | 'neutral';
}

interface WordCloudProps {
  data: WordCloudItem[];
  width?: number;
  height?: number;
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const DEFAULT_WIDTH = SCREEN_WIDTH - 64;
const DEFAULT_HEIGHT = 200;

const sentimentColors = {
  positive: '#27AE60',
  negative: '#E74C3C',
  neutral: '#6C5CE7',
};

export const WordCloud: React.FC<WordCloudProps> = ({
  data,
  width = DEFAULT_WIDTH,
  height = DEFAULT_HEIGHT,
}) => {
  if (data.length === 0) return null;

  // 计算最大和最小计数，用于缩放字体大小
  const maxCount = Math.max(...data.map((item) => item.count));
  const minCount = Math.min(...data.map((item) => item.count));
  
  const minFontSize = 12;
  const maxFontSize = 36;

  // 简单的螺旋布局算法
  const positionedWords = data.map((item, index) => {
    const fontSize =
      minFontSize +
      ((item.count - minCount) / (maxCount - minCount || 1)) *
        (maxFontSize - minFontSize);

    // 使用简单的网格布局
    const cols = 3;
    const row = Math.floor(index / cols);
    const col = index % cols;
    
    const cellWidth = width / cols;
    const cellHeight = height / Math.ceil(data.length / cols);
    
    // 在单元格内添加一些随机偏移
    const x = col * cellWidth + cellWidth / 2 + (Math.random() - 0.5) * 20;
    const y = row * cellHeight + cellHeight / 2 + (Math.random() - 0.5) * 10;

    return {
      ...item,
      fontSize,
      x: Math.max(30, Math.min(width - 30, x)),
      y: Math.max(20, Math.min(height - 20, y)),
    };
  });

  return (
    <View style={[styles.container, { width, height }]}>
      <Svg width={width} height={height}>
        {positionedWords.map((word, index) => (
          <SvgText
            key={`${word.text}-${index}`}
            x={word.x}
            y={word.y}
            fontSize={word.fontSize}
            fontWeight={word.count > (maxCount + minCount) / 2 ? 'bold' : 'normal'}
            fill={word.sentiment ? sentimentColors[word.sentiment] : sentimentColors.neutral}
            textAnchor="middle"
            alignmentBaseline="middle"
            opacity={0.8 + (word.count / maxCount) * 0.2}
          >
            {word.text}
          </SvgText>
        ))}
      </Svg>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#F8F9FA',
    borderRadius: 16,
    overflow: 'hidden',
  },
});
