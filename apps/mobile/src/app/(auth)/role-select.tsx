import { useTranslation } from 'react-i18next';
import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { colors, spacing, typography, borderRadius } from '@societyos/ui-tokens';
import { Button } from '../../components/ui/Button';

type Role = 'owner' | 'tenant' | 'family';

export default function RoleSelectScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { societyId, blockId, flatId } = useLocalSearchParams<{ societyId: string, blockId: string, flatId: string }>();
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [loading, setLoading] = useState(false);

  const handleContinue = async () => {
    if (!selectedRole || !societyId || !blockId || !flatId) return;
    
    setLoading(true);
    try {
      const { apiClient } = require('../../lib/api-client');
      await apiClient.post('/societies/link-flat', {
        societyId,
        blockId,
        flatId,
        relationshipType: selectedRole,
      });
      router.push('/(resident)/(tabs)/home');
    } catch (err) {
      console.error('Failed to link flat', err);
      alert('Failed to link your flat. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const RoleCard = ({ type, title, description }: { type: Role; title: string; description: string }) => (
    <TouchableOpacity
      activeOpacity={0.7}
      style={[
        styles.roleCard,
        selectedRole === type && styles.roleCardActive
      ]}
      onPress={() => setSelectedRole(type)}
    >
      <View style={styles.roleIcon}>
        <Text style={styles.roleIconText}>{title.charAt(0)}</Text>
      </View>
      <View style={styles.roleInfo}>
        <Text style={[
          styles.roleTitle,
          selectedRole === type && styles.roleTitleActive
        ]}>
          {title}
        </Text>
        <Text style={styles.roleDescription}>{description}</Text>
      </View>
      <View style={[
        styles.radio,
        selectedRole === type && styles.radioActive
      ]}>
        {selectedRole === type && <View style={styles.radioInner} />}
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backText}>{t('back')}</Text>
        </TouchableOpacity>
        <Text style={styles.title}>{t('who_are_you')}</Text>
        <Text style={styles.subtitle}>{t('select_your_relationship_to_th')}</Text>
      </View>

      <View style={styles.content}>
        <RoleCard
          type="owner"
          title="Owner"
          description="I own and live in this flat"
        />
        <RoleCard
          type="tenant"
          title="Tenant"
          description="I am currently renting this flat"
        />
        <RoleCard
          type="family"
          title="Family Member"
          description="I am a family member of the owner/tenant"
        />
      </View>

      <View style={styles.footer}>
        <Button
          label={loading ? "Saving..." : "Continue"}
          onPress={handleContinue}
          disabled={!selectedRole || loading}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.gray[50],
  },
  header: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: spacing.lg,
    backgroundColor: colors.white,
  },
  backButton: {
    paddingVertical: spacing.sm,
    marginBottom: spacing.md,
  },
  backText: {
    ...typography.bodyLarge,
    color: colors.green[700],
    fontWeight: '600',
  },
  title: {
    ...typography.h1,
    marginBottom: spacing.xs,
  },
  subtitle: {
    ...typography.body,
    color: colors.gray[600],
  },
  content: {
    flex: 1,
    padding: spacing.xl,
    gap: spacing.md,
  },
  roleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.gray[200],
  },
  roleCardActive: {
    borderColor: colors.green[500],
    backgroundColor: colors.green[50],
  },
  roleIcon: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.full,
    backgroundColor: colors.gray[100],
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  roleIconText: {
    ...typography.h2,
    color: colors.gray[700],
  },
  roleInfo: {
    flex: 1,
  },
  roleTitle: {
    ...typography.h3,
    marginBottom: 4,
  },
  roleTitleActive: {
    color: colors.green[700],
  },
  roleDescription: {
    ...typography.caption,
    color: colors.gray[600],
  },
  radio: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.gray[300],
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioActive: {
    borderColor: colors.green[500],
  },
  radioInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.green[500],
  },
  footer: {
    padding: spacing.xl,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.gray[200],
  },
});
