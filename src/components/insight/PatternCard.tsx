import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Pattern } from '../../types';

interface PatternCardProps {
  pattern: Pattern;
  index: number;
}

const typeIcons: Record<Pattern['type'], string> = {
  repeated_theme: '🔄',
  unfinished_flag: '🚩',
  thinking_pattern: '🧠',
};

const typeTitles: Record<Pattern['type'], string> = {
  repeated_theme: '重复主题',
  unfinished_flag: '待办提醒',
  thinking_pattern: '思维模式',
};

export const PatternCard: React.FC<PatternCardProps> = ({
  pattern,
  index,
}) => {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.iconContainer}>
          <Text style={styles.icon}>{typeIcons[pattern.type]}</Text>
        </View>
        <View style={styles.headerText}>
          <Text style={styles.typeTitle}>{typeTitles[pattern.type]}</Text>
          <Text style={styles.index}>发现 #{index + 1}</Text>
        </View>
      </View>

      <Text style={styles.description}>{pattern.description}</Text>

      <View style={styles.detailsBox}>
        <Text style={styles.detailsLabel}>详细分析</Text>
        <Text style={styles.detailsText}>{pattern.details}</Text>
      </View>

      {pattern.suggestion && (
        <View style={styles.suggestionBox}>
          <Text style={styles.suggestionLabel}>💡 建议</Text>
          <Text style={styles.suggestionText}>{pattern.suggestion}</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#F8F9FA',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  icon: {
    fontSize: 22,
  },
  headerText: {
    flex: 1,
  },
  typeTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1A1A1A',
  },
  index: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  description: {
    fontSize: 15,
    color: '#333',
    lineHeight: 22,
    marginBottom: 12,
  },
  detailsBox: {
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  detailsLabel: {
    fontSize: 12,
    color: '#999',
    marginBottom: 4,
  },
  detailsText: {
    fontSize: 13,
    color: '#666',
    lineHeight: 20,
  },
  suggestionBox: {
    backgroundColor: '#E8F5E9',
    borderRadius: 12,
    padding: 12,
    borderLeftWidth: 3,
    borderLeftColor: '#27AE60',
  },
  suggestionLabel: {
    fontSize: 12,
    color: '#27AE60',
    fontWeight: '600',
    marginBottom: 4,
  },
  suggestionText: {
    fontSize: 13,
    color: '#1B5E20',
    lineHeight: 20,
  },
});
