import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { colors, spacing, borderRadius, typography } from '@societyos/ui-tokens';

export type BadgeStatus = 
  | 'submitted' | 'assigned' | 'in_progress' | 'resolved' | 'closed'
  | 'paid' | 'pending' | 'overdue' | 'critical' | 'default';

export interface BadgeProps {
  label: string;
  status?: BadgeStatus;
  style?: ViewStyle;
}

export const Badge: React.FC<BadgeProps> = ({ label, status = 'default', style }) => {
  const getColors = () => {
    switch (status) {
      case 'submitted': return { bg: colors.status.submitted.bg, text: colors.status.submitted.text };
      case 'assigned': return { bg: colors.status.assigned.bg, text: colors.status.assigned.text };
      case 'in_progress': return { bg: colors.status.in_progress.bg, text: colors.status.in_progress.text };
      case 'resolved': return { bg: colors.status.resolved.bg, text: colors.status.resolved.text };
      case 'closed': return { bg: colors.status.closed.bg, text: colors.status.closed.text };
      case 'paid': return { bg: colors.status.paid.bg, text: colors.status.paid.text };
      case 'pending': return { bg: colors.status.pending.bg, text: colors.status.pending.text };
      case 'overdue': return { bg: colors.status.overdue.bg, text: colors.status.overdue.text };
      case 'critical': return { bg: colors.status.critical.bg, text: colors.status.critical.text };
      default: return { bg: colors.gray[100], text: colors.gray[700] };
    }
  };

  const { bg, text } = getColors();

  return (
    <View style={[styles.container, { backgroundColor: bg }, style]}>
      <Text style={[styles.label, { color: text }]}>{label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: borderRadius.full,
    alignSelf: 'flex-start',
  },
  label: {
    ...typography.caption,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
});
