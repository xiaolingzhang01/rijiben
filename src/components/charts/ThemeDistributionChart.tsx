import React from 'react';
import { View, StyleSheet, Text } from 'react-native';
import Svg, { Path, G, Text as SvgText } from 'react-native-svg';
import { ThemeStats } from '../../types';

interface ThemeDistributionChartProps {
  data: ThemeStats[];
  size?: number;
}

export const ThemeDistributionChart: React.FC<ThemeDistributionChartProps> = ({
  data,
  size = 200,
}) => {
  if (data.length === 0) return null;

  const centerX = size / 2;
  const centerY = size / 2;
  const radius = size * 0.35;
  const innerRadius = size * 0.2;

  // 计算每个扇形的角度
  const total = data.reduce((sum, item) => sum + item.percentage, 0);
  let currentAngle = -Math.PI / 2; // 从顶部开始

  const slices = data.map((item) => {
    const angle = (item.percentage / total) * Math.PI * 2;
    const startAngle = currentAngle;
    const endAngle = currentAngle + angle;
    currentAngle = endAngle;

    // 计算扇形路径
    const x1 = centerX + Math.cos(startAngle) * radius;
    const y1 = centerY + Math.sin(startAngle) * radius;
    const x2 = centerX + Math.cos(endAngle) * radius;
    const y2 = centerY + Math.sin(endAngle) * radius;
    const x3 = centerX + Math.cos(endAngle) * innerRadius;
    const y3 = centerY + Math.sin(endAngle) * innerRadius;
    const x4 = centerX + Math.cos(startAngle) * innerRadius;
    const y4 = centerY + Math.sin(startAngle) * innerRadius;

    const largeArcFlag = angle > Math.PI ? 1 : 0;

    const path = [
      `M ${x1} ${y1}`,
      `A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2}`,
      `L ${x3} ${y3}`,
      `A ${innerRadius} ${innerRadius} 0 ${largeArcFlag} 0 ${x4} ${y4}`,
      'Z',
    ].join(' ');

    // 计算标签位置
    const midAngle = (startAngle + endAngle) / 2;
    const labelRadius = radius + 20;
    const labelX = centerX + Math.cos(midAngle) * labelRadius;
    const labelY = centerY + Math.sin(midAngle) * labelRadius;

    return {
      ...item,
      path,
      labelX,
      labelY,
      midAngle,
    };
  });

  return (
    <View style={styles.container}>
      <Svg width={size} height={size}>
        {slices.map((slice, index) => (
          <G key={slice.name}>
            <Path d={slice.path} fill={slice.color} stroke="#FFF" strokeWidth={2} />
            {slice.percentage >= 10 && (
              <SvgText
                x={slice.labelX}
                y={slice.labelY}
                fontSize="11"
                fill="#333"
                textAnchor={slice.midAngle > Math.PI / 2 && slice.midAngle < 3 * Math.PI / 2 ? 'end' : 'start'}
                alignmentBaseline="middle"
              >
                {slice.name}
              </SvgText>
            )}
          </G>
        ))}

        {/* 中心文字 */}
        <SvgText
          x={centerX}
          y={centerY - 6}
          fontSize="12"
          fill="#666"
          textAnchor="middle"
          alignmentBaseline="middle"
        >
          总计
        </SvgText>
        <SvgText
          x={centerX}
          y={centerY + 10}
          fontSize="16"
          fontWeight="bold"
          fill="#333"
          textAnchor="middle"
          alignmentBaseline="middle"
        >
          {data.reduce((sum, item) => sum + item.count, 0)}
        </SvgText>
      </Svg>

      {/* 图例 */}
      <View style={styles.legend}>
        {data.slice(0, 5).map((item) => (
          <View key={item.name} style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: item.color }]} />
            <Text style={styles.legendText}>
              {item.name} ({item.count})
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 12,
  },
  legend: {
    flex: 1,
    marginLeft: 8,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 4,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 8,
  },
  legendText: {
    fontSize: 12,
    color: '#333',
  },
});
