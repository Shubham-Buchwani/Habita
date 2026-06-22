import { useTranslation } from 'react-i18next';
import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { colors, spacing, typography, borderRadius } from '@societyos/ui-tokens';
import { ChevronLeft, Clock, CheckCircle2, Wrench, MessageSquare } from 'lucide-react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Button } from '../../../../components/ui/Button';
import { useComplaint } from '../../../../hooks/useComplaints';

export default function ComplaintDetailScreen() {
  const { t } = useTranslation();
  const { id } = useLocalSearchParams();
  const router = useRouter();
  
  const { data: complaint, isLoading } = useComplaint(id as string);

  if (isLoading || !complaint) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <ChevronLeft size={24} color={colors.gray[900]} />
          </TouchableOpacity>
        </View>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={colors.green[700]} />
        </View>
      </SafeAreaView>
    );
  }

  const upperStatus = complaint.status.toUpperCase();
  const isResolved = upperStatus === 'RESOLVED' || upperStatus === 'CLOSED';
  const isInProgress = upperStatus === 'IN_PROGRESS' || upperStatus === 'ASSIGNED';
  const dateStr = new Date(complaint.createdAt).toLocaleDateString();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ChevronLeft size={24} color={colors.gray[900]} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Request #{id}</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Animated.View entering={FadeInDown.delay(100).springify()}>
          <View style={styles.titleSection}>
            <Text style={styles.title}>{complaint.description}</Text>
            <View style={styles.badgeRow}>
              <View style={[styles.badge, { backgroundColor: isResolved ? colors.success.light : isInProgress ? colors.warning.light : colors.info.light }]}>
                {isResolved ? <CheckCircle2 size={14} color={colors.success.main} /> : isInProgress ? <Wrench size={14} color={colors.warning.main} /> : <Clock size={14} color={colors.info.main} />}
                <Text style={[styles.badgeText, { color: isResolved ? colors.success.main : isInProgress ? colors.warning.main : colors.info.main }]}>
                  {upperStatus.replace('_', ' ')}
                </Text>
              </View>
              <Text style={styles.dateText}>{dateStr}</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <Text style={styles.sectionTitle}>{t('description')}</Text>
          <Text style={styles.descText}>{complaint.description}</Text>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(200).springify()} style={styles.timelineSection}>
          <Text style={styles.sectionTitle}>{t('status_timeline')}</Text>
          
          {(complaint.updates || []).map((update: any, index: number) => {
             const isLast = index === complaint.updates.length - 1;
             return (
              <View style={styles.timelineItem} key={index}>
                {!isLast && <View style={styles.timelineLine} />}
                <View style={[styles.timelineDot, { backgroundColor: colors.success.main }]} />
                <View style={styles.timelineContent}>
                  <Text style={styles.timelineTitle}>{update.status.toUpperCase().replace('_', ' ')}</Text>
                  {update.note && <Text style={styles.timelineDesc}>{update.note}</Text>}
                  <Text style={styles.timelineDate}>{new Date(update.createdAt).toLocaleString()}</Text>
                </View>
              </View>
             );
          })}
        </Animated.View>

        {isResolved && (
          <Animated.View entering={FadeInDown.delay(300).springify()} style={styles.ratingSection}>
            <Text style={styles.ratingTitle}>{t('how_was_the_service')}</Text>
            <View style={styles.starsRow}>
              {[1, 2, 3, 4, 5].map(star => (
                <TouchableOpacity key={star} style={styles.star}>
                  <Text style={{ fontSize: 32 }}>{t('_826')}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </Animated.View>
        )}
      </ScrollView>

      {(!isResolved) && (
        <View style={styles.footer}>
          <Button label="Add Comment" variant="ghost" style={{ marginBottom: spacing.md }} />
          <Button label="Mark as Resolved" variant="primary" />
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray[100],
  },
  backButton: {
    padding: spacing.sm,
  },
  headerTitle: {
    ...typography.h3,
    color: colors.gray[900],
  },
  content: {
    padding: spacing.xl,
    paddingBottom: spacing['3xl'],
  },
  titleSection: {
    marginBottom: spacing.lg,
  },
  title: {
    ...typography.display,
    color: colors.gray[900],
    marginBottom: spacing.sm,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: borderRadius.full,
    gap: 4,
  },
  badgeText: {
    ...typography.caption,
    fontWeight: '700',
  },
  dateText: {
    ...typography.caption,
    color: colors.gray[500],
  },
  divider: {
    height: 1,
    backgroundColor: colors.gray[100],
    marginVertical: spacing.lg,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.gray[900],
    marginBottom: spacing.md,
  },
  descText: {
    ...typography.body,
    color: colors.gray[600],
    lineHeight: 24,
  },
  timelineSection: {
    marginTop: spacing.xl,
  },
  timelineItem: {
    flexDirection: 'row',
    marginBottom: spacing.lg,
  },
  timelineLine: {
    position: 'absolute',
    left: 7,
    top: 20,
    bottom: -20,
    width: 2,
    backgroundColor: colors.success.main,
  },
  timelineLineInactive: {
    backgroundColor: colors.gray[200],
  },
  timelineDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.success.main,
    marginTop: 4,
    marginRight: spacing.md,
    zIndex: 1,
  },
  timelineDotInactive: {
    backgroundColor: colors.gray[300],
  },
  timelineContent: {
    flex: 1,
  },
  timelineTitle: {
    ...typography.body,
    fontWeight: '600',
    color: colors.gray[900],
    marginBottom: 2,
  },
  timelineDesc: {
    ...typography.caption,
    color: colors.gray[600],
    marginBottom: 4,
  },
  timelineDate: {
    ...typography.caption,
    color: colors.gray[400],
  },
  contactCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.gray[50],
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    marginTop: spacing.xl,
    borderWidth: 1,
    borderColor: colors.gray[200],
  },
  vendorInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  vendorAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.green[100],
    justifyContent: 'center',
    alignItems: 'center',
  },
  vendorInitials: {
    ...typography.body,
    fontWeight: '700',
    color: colors.green[700],
  },
  vendorName: {
    ...typography.body,
    fontWeight: '600',
    color: colors.gray[900],
  },
  vendorRole: {
    ...typography.caption,
    color: colors.gray[500],
  },
  callButton: {
    backgroundColor: colors.white,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: colors.gray[200],
  },
  callButtonText: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.gray[900],
  },
  ratingSection: {
    marginTop: spacing.xl,
    alignItems: 'center',
    backgroundColor: colors.gray[50],
    padding: spacing.xl,
    borderRadius: borderRadius.lg,
  },
  ratingTitle: {
    ...typography.h3,
    color: colors.gray[900],
    marginBottom: spacing.md,
  },
  starsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  star: {
    padding: 4,
  },
  footer: {
    padding: spacing.xl,
    borderTopWidth: 1,
    borderTopColor: colors.gray[100],
    backgroundColor: colors.white,
  },
});
