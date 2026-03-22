import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';

interface NebulaControlsProps {
  viewMode: 'tag' | 'theme';
  onViewModeChange: (mode: 'tag' | 'theme') => void;
  onReset: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
}

export const NebulaControls: React.FC<NebulaControlsProps> = ({
  viewMode,
  onViewModeChange,
  onReset,
  onZoomIn,
  onZoomOut,
}) => {
  return (
    <View style={styles.container}>
      {/* 视图模式切换 */}
      <View style={styles.viewModeContainer}>
        <TouchableOpacity
          style={[
            styles.viewModeButton,
            viewMode === 'tag' && styles.viewModeButtonActive,
          ]}
          onPress={() => onViewModeChange('tag')}
        >
          <Text
            style={[
              styles.viewModeText,
              viewMode === 'tag' && styles.viewModeTextActive,
            ]}
          >
            🏷️ 标签视图
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.viewModeButton,
            viewMode === 'theme' && styles.viewModeButtonActive,
          ]}
          onPress={() => onViewModeChange('theme')}
        >
          <Text
            style={[
              styles.viewModeText,
              viewMode === 'theme' && styles.viewModeTextActive,
            ]}
          >
            🎯 主题视图
          </Text>
        </TouchableOpacity>
      </View>

      {/* 缩放控制 */}
      <View style={styles.zoomContainer}>
        <TouchableOpacity style={styles.zoomButton} onPress={onZoomOut}>
          <Text style={styles.zoomIcon}>−</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.zoomButton} onPress={onReset}>
          <Text style={styles.resetText}>⟲</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.zoomButton} onPress={onZoomIn}>
          <Text style={styles.zoomIcon}>+</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 20,
    left: 16,
    right: 16,
  },
  viewModeContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 4,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  viewModeButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 12,
  },
  viewModeButtonActive: {
    backgroundColor: '#6C5CE7',
  },
  viewModeText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  viewModeTextActive: {
    color: '#FFF',
    fontWeight: '600',
  },
  zoomContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  zoomButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  zoomIcon: {
    fontSize: 24,
    fontWeight: '300',
    color: '#333',
  },
  resetText: {
    fontSize: 20,
    color: '#333',
  },
});
