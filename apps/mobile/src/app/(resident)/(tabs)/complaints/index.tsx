import { useTranslation } from 'react-i18next';
import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, Dimensions, FlatList, ActivityIndicator } from 'react-native';
import Animated, { FadeInDown, FadeInRight, FadeOutLeft } from 'react-native-reanimated';
import { Plus, Clock, CheckCircle2, Wrench, ChevronRight } from 'lucide-react-native';
import { colors, spacing, typography, borderRadius, shadows } from '@societyos/ui-tokens';
import { useRouter } from 'expo-router';
import { useComplaints } from '../../../../hooks/useComplaints';

const { width } = Dimensions.get('window');

const StatusBadge = ({ status }: { status: string }) => {
  let bgColor = colors.gray[100];
  let textColor: string = colors.gray[800];
  let Icon = Clock;

  const upperStatus = status.toUpperCase();

  if (upperStatus === 'IN_PROGRESS' || upperStatus === 'ASSIGNED') {
    bgColor = colors.warning.light + '40';
    textColor = colors.warning.main;
    Icon = Wrench;
  } else if (upperStatus === 'RESOLVED' || upperStatus === 'CLOSED') {
    bgColor = colors.success.light + '40';
    textColor = colors.success.main;
    Icon = CheckCircle2;
  } else if (upperStatus === 'SUBMITTED') {
    bgColor = colors.info.light + '40';
    textColor = colors.info.main;
  }

  return (
    <View style={[styles.badge, { backgroundColor: bgColor }]}>
      <Icon size={12} color={textColor} style={{ marginRight: 4 }} />
      <Text style={[styles.badgeText, { color: textColor }]}>
        {status.replace('_', ' ').toUpperCase()}
      </Text>
    </View>
  );
};

export default function ComplaintsListScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'my' | 'society'>('my');
  const { data: complaints, isLoading } = useComplaints();

  const renderItem = ({ item, index }: any) => {
    // Format date string to simple time-ago or date
    const dateStr = new Date(item.createdAt).toLocaleDateString();

    return (
      <Animated.View 
        entering={FadeInDown.delay(index * 100).springify()}
        style={styles.cardContainer}
      >
        <TouchableOpacity 
          style={styles.card}
          activeOpacity={0.7}
          onPress={() => router.push(`/(resident)/(tabs)/complaints/${item.id}` as any)}
        >
          <View style={styles.cardHeader}>
            <View style={styles.categoryContainer}>
              <View style={styles.categoryDot} />
              <Text style={styles.categoryText}>{item.category.toUpperCase()}</Text>
            </View>
            <StatusBadge status={item.status} />
          </View>

          <Text style={styles.cardTitle}>{item.description}</Text>
          <Text style={styles.cardDesc} numberOfLines={1}>Ticket: {item.ticketNumber}</Text>

          <View style={styles.cardFooter}>
            <Text style={styles.dateText}>{dateStr}</Text>
            <ChevronRight size={16} color={colors.gray[400]} />
          </View>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{t('complaints')}</Text>
      </View>

      {/* Tabs */}
      <View style={styles.tabsContainer}>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'my' && styles.activeTab]}
          onPress={() => setActiveTab('my')}
        >
          <Text style={[styles.tabText, activeTab === 'my' && styles.activeTabText]}>{t('my_complaints')}</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'society' && styles.activeTab]}
          onPress={() => setActiveTab('society')}
        >
          <Text style={[styles.tabText, activeTab === 'society' && styles.activeTabText]}>{t('society')}</Text>
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={colors.green[700]} />
        </View>
      ) : (
        <FlatList
          key={activeTab} // Force re-render animation when tab changes
          data={complaints || []}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <Text style={{ textAlign: 'center', color: colors.gray[500], marginTop: 40 }}>{t('no_complaints_found')}</Text>
          }
        />
      )}

      {/* Floating Action Button */}
      <Animated.View entering={FadeInDown.delay(500).springify()} style={styles.fabContainer}>
        <TouchableOpacity 
          style={styles.fab}
          activeOpacity={0.8}
          onPress={() => router.push('/(resident)/(tabs)/complaints/new')}
        >
          <Plus size={24} color={colors.white} />
        </TouchableOpacity>
      </Animated.View>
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
    paddingBottom: spacing.md,
    backgroundColor: colors.white,
  },
  headerTitle: {
    ...typography.display,
    color: colors.gray[900],
  },
  tabsContainer: {
    flexDirection: 'row',
    paddingHorizontal: spacing.xl,
    backgroundColor: colors.white,
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray[200],
  },
  tab: {
    marginRight: spacing.xl,
    paddingVertical: spacing.sm,
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: colors.green[700],
  },
  tabText: {
    ...typography.body,
    color: colors.gray[500],
    fontWeight: '500',
  },
  activeTabText: {
    color: colors.green[700],
    fontWeight: '600',
  },
  listContent: {
    padding: spacing.xl,
    paddingBottom: 100, // Space for FAB
  },
  cardContainer: {
    marginBottom: spacing.md,
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    ...shadows.sm,
    borderWidth: 1,
    borderColor: colors.gray[100],
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  categoryContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.info.main,
    marginRight: 6,
  },
  categoryText: {
    ...typography.caption,
    color: colors.gray[600],
    fontWeight: '500',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: borderRadius.full,
  },
  badgeText: {
    ...typography.caption,
    fontSize: 10,
    fontWeight: '700',
  },
  cardTitle: {
    ...typography.h3,
    color: colors.gray[900],
    marginBottom: 4,
  },
  cardDesc: {
    ...typography.body,
    color: colors.gray[500],
    marginBottom: spacing.md,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: colors.gray[100],
    paddingTop: spacing.sm,
  },
  dateText: {
    ...typography.caption,
    color: colors.gray[400],
  },
  fabContainer: {
    position: 'absolute',
    bottom: spacing.xl,
    right: spacing.xl,
    ...shadows.lg,
  },
  fab: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.green[700],
    justifyContent: 'center',
    alignItems: 'center',
  },
});
