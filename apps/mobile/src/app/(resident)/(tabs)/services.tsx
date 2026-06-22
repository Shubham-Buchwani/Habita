import { useTranslation } from 'react-i18next';
// @ts-nocheck
import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity, useWindowDimensions, Platform } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { CreditCard, Wrench, Users, Calendar, Shield, Sparkles, UserCheck, Building2 } from 'lucide-react-native';
import { colors, spacing, typography, borderRadius } from '@societyos/ui-tokens';
import { useRouter } from 'expo-router';

const services = [
  { key: 'complaints', title: 'Complaints', subtitle: 'Raise & track issues', icon: Wrench, color: '#F59E0B', bgColor: '#FEF3C7', route: '/complaints' },
  { key: 'payments', title: 'Payments', subtitle: 'Bills & dues', icon: CreditCard, color: '#10B981', bgColor: '#D1FAE5', route: '/payments' },
  { key: 'visitors', title: 'Visitors', subtitle: 'Manage entries', icon: UserCheck, color: '#6366F1', bgColor: '#E0E7FF', route: '/visitors' },
  { key: 'amenities', title: 'Amenities', subtitle: 'Book facilities', icon: Calendar, color: '#EC4899', bgColor: '#FCE7F3', route: '/amenities' },
  { key: 'staff', title: 'Staff', subtitle: 'Help & attendance', icon: Users, color: '#8B5CF6', bgColor: '#EDE9FE', route: '/staff' },
  { key: 'security', title: 'Security', subtitle: 'SOS & emergency', icon: Shield, color: '#EF4444', bgColor: '#FEE2E2', route: '/security' },
  { key: 'assistant', title: 'AI Assistant', subtitle: 'Ask anything', icon: Sparkles, color: '#059669', bgColor: '#D1FAE5', route: '/(resident)/(tabs)/assistant' },
  { key: 'notices', title: 'Notices', subtitle: 'Announcements', icon: Building2, color: '#0EA5E9', bgColor: '#E0F2FE', route: '/notices' },
];

export default function ServicesScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const containerWidth = Platform.OS === 'web' ? Math.min(width, 600) : width;
  const cardWidth = (containerWidth - spacing.xl * 2 - spacing.md) / 2;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{t('services')}</Text>
        <Text style={styles.headerSubtitle}>{t('everything_you_need_in_one_pla')}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.grid} showsVerticalScrollIndicator={false}>
        {services.map((service, index) => {
          const Icon = service.icon;
          return (
            <Animated.View key={service.key} entering={FadeInDown.delay(index * 80).springify()}>
              <TouchableOpacity
                style={[styles.card, { width: cardWidth }]}
                activeOpacity={0.7}
                onPress={() => router.push(service.route as any)}
              >
                <View style={[styles.iconContainer, { backgroundColor: service.bgColor }]}>
                  <Icon size={24} color={service.color} />
                </View>
                <Text style={styles.cardTitle}>{service.title}</Text>
                <Text style={styles.cardSubtitle}>{service.subtitle}</Text>
              </TouchableOpacity>
            </Animated.View>
          );
        })}
      </ScrollView>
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
    paddingTop: spacing.xl,
    paddingBottom: spacing.lg,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray[200],
  },
  headerTitle: {
    ...typography.display,
    color: colors.gray[900],
  },
  headerSubtitle: {
    ...typography.body,
    color: colors.gray[500],
    marginTop: 4,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: spacing.xl,
    gap: spacing.md,
    paddingBottom: 100,
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.gray[100],
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  cardTitle: {
    ...typography.h3,
    color: colors.gray[900],
    marginBottom: 2,
  },
  cardSubtitle: {
    ...typography.caption,
    color: colors.gray[500],
  },
});
