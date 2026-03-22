import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Association } from '../../types';

interface AssociationCardProps {
  association: Association;
  index: number;
}

export const AssociationCard: React.FC<AssociationCardProps> = ({
  association,
  index,
}) => {
  const getStrengthLabel = (strength: number) => {
    if (strength >= 0.8) return { label: '强关联', color: '#E74C3C' };
    if (strength >= 0.5) return { label: '中等关联', color: '#F39C12' };
    return { label: '弱关联', color: '#3498DB' };
  };

  const strengthInfo = getStrengthLabel(association.strength);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.index}>发现 #{index + 1}</Text>
        <View style={[styles.strengthBadge, { backgroundColor: `${strengthInfo.color}20` }]}>
          <Text style={[styles.strengthText, { color: strengthInfo.color }]}>
            {strengthInfo.label}
          </Text>
        </View>
      </View>

      <View style={styles.themesRow}>
        <View style={styles.themeTag}>
          <Text style={styles.themeText}>{association.themeA}</Text>
        </View>
        <View style={styles.connection}>
          <View style={styles.connectionLine} />
          <View style={styles.connectionIcon}>
            <Text style={styles.connectionIconText}>🔗</Text>
          </View>
          <View style={[styles.strengthIndicator, { width: association.strength * 60 }]} />
        </View>
        <View style={styles.themeTag}>
          <Text style={styles.themeText}>{association.themeB}</Text>
        </View>
      </View>

      <View style={styles.descriptionBox}>
        <Text style={styles.descriptionLabel}>💡 发现说明</Text>
        <Text style={styles.descriptionText}>{association.description}</Text>
      </View>

      <View style={styles.strengthBarContainer}>
        <View style={styles.strengthBarBackground}>
          <View
            style={[
              styles.strengthBarFill,
              {
                width: `${association.strength * 100}%`,
                backgroundColor: strengthInfo.color,
              },
            ]}
          />
        </View>
        <Text style={styles.strengthPercentage}>
          {Math.round(association.strength * 100)}%
        </Text>
      </View>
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
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  index: {
    fontSize: 13,
    color: '#999',
    fontWeight: '500',
  },
  strengthBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  strengthText: {
    fontSize: 12,
    fontWeight: '600',
  },
  themesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  themeTag: {
    backgroundColor: '#6C5CE7',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    minWidth: 80,
    alignItems: 'center',
  },
  themeText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
  },
  connection: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 8,
    position: 'relative',
    height: 30,
  },
  connectionLine: {
    position: 'absolute',
    height: 2,
    backgroundColor: '#E0E0E0',
    left: 0,
    right: 0,
  },
  connectionIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
    zIndex: 1,
  },
  connectionIconText: {
    fontSize: 12,
  },
  strengthIndicator: {
    position: 'absolute',
    height: 3,
    backgroundColor: '#6C5CE7',
    borderRadius: 1.5,
    left: 0,
  },
  descriptionBox: {
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  descriptionLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 6,
  },
  descriptionText: {
    fontSize: 14,
    color: '#333',
    lineHeight: 22,
  },
  strengthBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  strengthBarBackground: {
    flex: 1,
    height: 6,
    backgroundColor: '#F0F0F0',
    borderRadius: 3,
    marginRight: 10,
    overflow: 'hidden',
  },
  strengthBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  strengthPercentage: {
    fontSize: 12,
    color: '#666',
    fontWeight: '600',
    minWidth: 35,
    textAlign: 'right',
  },
});
