import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Deduction } from '../../types';

interface DeductionCardProps {
  deduction: Deduction;
  index: number;
}

export const DeductionCard: React.FC<DeductionCardProps> = ({
  deduction,
  index,
}) => {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>推演 #{index + 1}</Text>
        </View>
        <View style={[styles.confidenceBadge, getConfidenceStyle(deduction.confidence)]}>
          <Text style={[styles.confidenceText, getConfidenceTextStyle(deduction.confidence)]}>
            置信度 {Math.round(deduction.confidence * 100)}%
          </Text>
        </View>
      </View>

      <View style={styles.flowContainer}>
        {/* 前提 */}
        <View style={styles.flowItem}>
          <View style={[styles.dot, { backgroundColor: '#3498DB' }]} />
          <View style={styles.flowContent}>
            <Text style={styles.flowLabel}>已知前提</Text>
            <Text style={styles.flowText}>{deduction.premise}</Text>
          </View>
        </View>

        {/* 连接线 */}
        <View style={styles.connector}>
          <View style={styles.connectorLine} />
          <View style={styles.connectorIcon}>
            <Text style={styles.connectorIconText}>↓</Text>
          </View>
        </View>

        {/* 假设 */}
        <View style={styles.flowItem}>
          <View style={[styles.dot, { backgroundColor: '#F39C12' }]} />
          <View style={styles.flowContent}>
            <Text style={styles.flowLabel}>假设推演</Text>
            <Text style={[styles.flowText, styles.hypothesisText]}>
              如果 {deduction.hypothesis}
            </Text>
          </View>
        </View>

        {/* 连接线 */}
        <View style={styles.connector}>
          <View style={styles.connectorLine} />
          <View style={styles.connectorIcon}>
            <Text style={styles.connectorIconText}>↓</Text>
          </View>
        </View>

        {/* 结论 */}
        <View style={styles.flowItem}>
          <View style={[styles.dot, { backgroundColor: '#27AE60' }]} />
          <View style={styles.flowContent}>
            <Text style={styles.flowLabel}>可能结论</Text>
            <Text style={[styles.flowText, styles.conclusionText]}>
              那么 {deduction.conclusion}
            </Text>
          </View>
        </View>
      </View>

      {/* 行动建议 */}
      <View style={styles.actionBox}>
        <View style={styles.actionHeader}>
          <Text style={styles.actionIcon}>🎯</Text>
          <Text style={styles.actionTitle}>行动建议</Text>
        </View>
        <Text style={styles.actionText}>{deduction.actionSuggestion}</Text>
      </View>
    </View>
  );
};

const getConfidenceStyle = (confidence: number) => {
  if (confidence >= 0.8) return { backgroundColor: '#E8F5E9' };
  if (confidence >= 0.6) return { backgroundColor: '#FFF3E0' };
  return { backgroundColor: '#FFEBEE' };
};

const getConfidenceTextStyle = (confidence: number) => {
  if (confidence >= 0.8) return { color: '#27AE60' };
  if (confidence >= 0.6) return { color: '#F39C12' };
  return { color: '#E74C3C' };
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
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  badge: {
    backgroundColor: '#6C5CE7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  badgeText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '600',
  },
  confidenceBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  confidenceText: {
    fontSize: 12,
    fontWeight: '600',
  },
  flowContainer: {
    marginBottom: 16,
  },
  flowItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginTop: 4,
    marginRight: 12,
  },
  flowContent: {
    flex: 1,
  },
  flowLabel: {
    fontSize: 11,
    color: '#999',
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  flowText: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
  hypothesisText: {
    color: '#F39C12',
    fontWeight: '500',
  },
  conclusionText: {
    color: '#27AE60',
    fontWeight: '500',
  },
  connector: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 5,
    height: 32,
  },
  connectorLine: {
    width: 2,
    height: 24,
    backgroundColor: '#E0E0E0',
    marginLeft: 0,
  },
  connectorIcon: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  connectorIconText: {
    fontSize: 10,
    color: '#999',
  },
  actionBox: {
    backgroundColor: '#F3E5F5',
    borderRadius: 12,
    padding: 14,
    borderLeftWidth: 3,
    borderLeftColor: '#9C27B0',
  },
  actionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  actionIcon: {
    fontSize: 16,
    marginRight: 6,
  },
  actionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#7B1FA2',
  },
  actionText: {
    fontSize: 14,
    color: '#4A148C',
    lineHeight: 22,
  },
});
