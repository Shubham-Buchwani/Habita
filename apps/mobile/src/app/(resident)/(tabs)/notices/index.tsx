import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import Animated, { FadeInDown, FadeInRight, FadeOutLeft } from 'react-native-reanimated';
import { Megaphone, Calendar, FileText, ChevronRight } from 'lucide-react-native';
import { colors, spacing, typography, borderRadius, shadows } from '@societyos/ui-tokens';
import { useNotices } from '../../../../hooks/useNotices';

export default function NoticesScreen() {
  const [activeTab, setActiveTab] = useState<'All' | 'urgent' | 'event'>('All');
  const { data: notices, isLoading } = useNotices();

  const filteredNotices = (notices || []).filter((n: any) => activeTab === 'All' || n.category === activeTab);

  const getCategoryColor = (category: string) => {
    switch(category.toLowerCase()) {
      case 'urgent': return colors.error.main;
      case 'event': return colors.info.main;
      default: return colors.green[700];
    }
  };

  const getCategoryIcon = (category: string, color: string) => {
    switch(category.toLowerCase()) {
      case 'urgent': return <Megaphone size={16} color={color} />;
      case 'event': return <Calendar size={16} color={color} />;
      default: return <FileText size={16} color={color} />;
    }
  };

  const renderItem = ({ item, index }: any) => {
    const catColor = getCategoryColor(item.category);
    
    return (
      <Animated.View entering={FadeInDown.delay(index * 100).springify()}>
        <TouchableOpacity style={styles.card} activeOpacity={0.7}>
          <View style={[styles.cardBorder, { backgroundColor: catColor }]} />
          
          <View style={styles.cardContent}>
            <View style={styles.cardHeader}>
              <View style={styles.categoryBadge}>
                {getCategoryIcon(item.category, catColor)}
                <Text style={[styles.categoryText, { color: catColor }]}>{item.category.toUpperCase()}</Text>
              </View>
              <Text style={styles.dateText}>{new Date(item.createdAt).toLocaleDateString()}</Text>
            </View>

            <View style={styles.titleRow}>
              <Text style={styles.title}>{item.title}</Text>
              {!item.isRead && <View style={styles.unreadDot} />}
            </View>
            
            <Text style={styles.desc} numberOfLines={2}>{item.content}</Text>
          </View>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Notices</Text>
      </View>

      <View style={styles.filterContainer}>
        {['All', 'urgent', 'event'].map((tab) => (
          <TouchableOpacity 
            key={tab}
            style={[styles.filterChip, activeTab === tab && styles.filterChipActive]}
            onPress={() => setActiveTab(tab as any)}
          >
            <Text style={[styles.filterText, activeTab === tab && styles.filterTextActive]}>
              {tab === 'All' ? 'All' : tab.charAt(0).toUpperCase() + tab.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {isLoading ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={colors.green[700]} />
        </View>
      ) : (
        <FlatList
          key={activeTab}
          data={filteredNotices}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <Text style={{ textAlign: 'center', color: colors.gray[500], marginTop: 40 }}>
              No notices found.
            </Text>
          }
        />
      )}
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
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.md,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray[200],
    gap: spacing.sm,
  },
  filterChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: colors.gray[200],
    backgroundColor: colors.white,
  },
  filterChipActive: {
    backgroundColor: colors.gray[900],
    borderColor: colors.gray[900],
  },
  filterText: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.gray[600],
  },
  filterTextActive: {
    color: colors.white,
  },
  listContent: {
    padding: spacing.xl,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.md,
    overflow: 'hidden',
    ...shadows.sm,
    borderWidth: 1,
    borderColor: colors.gray[200],
  },
  cardBorder: {
    width: 4,
  },
  cardContent: {
    flex: 1,
    padding: spacing.lg,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  categoryText: {
    ...typography.caption,
    fontWeight: '700',
  },
  dateText: {
    ...typography.caption,
    color: colors.gray[400],
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.xs,
  },
  title: {
    ...typography.h3,
    color: colors.gray[900],
    flexShrink: 1,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.error.main,
  },
  desc: {
    ...typography.body,
    color: colors.gray[600],
    lineHeight: 20,
  },
});
