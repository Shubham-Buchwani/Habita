import React from 'react';
import { View, Text, StyleSheet, Image, ViewStyle } from 'react-native';
import { colors, typography, borderRadius } from '@societyos/ui-tokens';

export interface AvatarProps {
  url?: string | null;
  name?: string | null;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  style?: ViewStyle | any;
}

export const Avatar: React.FC<AvatarProps> = ({ url, name, size = 'md', style }) => {
  const getDimensions = () => {
    switch (size) {
      case 'sm': return { width: 32, height: 32, borderRadius: 16 };
      case 'md': return { width: 48, height: 48, borderRadius: 24 };
      case 'lg': return { width: 64, height: 64, borderRadius: 32 };
      case 'xl': return { width: 96, height: 96, borderRadius: 48 };
    }
  };

  const dimensions = getDimensions();
  
  // Deterministic color based on name length or character code
  const getInitials = () => {
    if (!name) return '?';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  const getBackgroundColor = () => {
    if (!name) return colors.gray[200];
    const charCode = name.charCodeAt(0);
    const colorKeys = ['green', 'info', 'warning', 'error', 'gold'];
    const key = colorKeys[charCode % colorKeys.length] as keyof typeof colors;
    // @ts-ignore
    return colors[key]?.light || colors.green[100];
  };

  if (url) {
    return (
      <Image
        source={{ uri: url }}
        style={[styles.container, dimensions, style]}
      />
    );
  }

  return (
    <View style={[styles.container, dimensions, { backgroundColor: getBackgroundColor() }, style]}>
      <Text style={[
        styles.initials,
        size === 'sm' && { fontSize: 12 },
        size === 'md' && { fontSize: 16 },
        size === 'lg' && { fontSize: 24 },
        size === 'xl' && { fontSize: 32 },
      ]}>
        {getInitials()}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  initials: {
    ...typography.h3,
    color: colors.gray[800],
  },
});
