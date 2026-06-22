import { useTranslation } from 'react-i18next';
// @ts-nocheck
import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { ChevronLeft, Info, CheckCircle2 } from 'lucide-react-native';
import { colors, spacing, typography, borderRadius } from '@societyos/ui-tokens';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../../../../lib/api-client';

export default function NoticeDetailScreen() {
  const { t } = useTranslation();
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data: notice, isLoading } = useQuery({
    queryKey: ['notice', id],
    queryFn: async () => {
      const res = await apiClient.get(`/notices/${id}`);
      return res.data?.data;
    },
    enabled: !!id,
  });

  const ackMutation = useMutation({
    mutationFn: async () => {
      await apiClient.post(`/notices/${id}/acknowledge`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notice', id] });
    }
  });

  if (isLoading) return <SafeAreaView style={styles.container}><ActivityIndicator size="large" color={colors.green[700]} style={{ marginTop: 40 }}/></SafeAreaView>;

  const hasAck = notice?.deliveryLogs?.some((l: any) => l.status === 'read');

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ChevronLeft size={24} color={colors.gray[900]} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('notice')}</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.titleCard}>
          <View style={[styles.categoryBadge, { backgroundColor: notice?.category === 'urgent' ? colors.error.light + '20' : colors.info.light + '20' }]}>
            <Text style={[styles.categoryText, { color: notice?.category === 'urgent' ? colors.error.main : colors.info.main }]}>
              {notice?.category?.toUpperCase()}
            </Text>
          </View>
          <Text style={styles.title}>{notice?.title}</Text>
          <Text style={styles.date}>{new Date(notice?.createdAt).toLocaleString()}</Text>
        </View>

        <View style={styles.bodyCard}>
          <Text style={styles.bodyText}>{notice?.content}</Text>
        </View>
      </ScrollView>

      {notice?.requiresAck && (
        <View style={styles.footer}>
          {hasAck ? (
            <View style={styles.ackBox}>
              <CheckCircle2 size={20} color={colors.success.main} />
              <Text style={styles.ackText}>{t('you_acknowledged_this_notice')}</Text>
            </View>
          ) : (
            <TouchableOpacity 
              style={styles.ackBtn} 
              onPress={() => ackMutation.mutate()}
              disabled={ackMutation.isPending}
            >
              <Text style={styles.ackBtnText}>{ackMutation.isPending ? 'Processing...' : 'Acknowledge'}</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.gray[50] },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: spacing.md, backgroundColor: colors.white, borderBottomWidth: 1, borderBottomColor: colors.gray[200] },
  backButton: { padding: spacing.sm },
  headerTitle: { ...typography.h3, color: colors.gray[900] },
  content: { flex: 1, padding: spacing.xl },
  titleCard: { backgroundColor: colors.white, padding: spacing.xl, borderRadius: borderRadius.lg, marginBottom: spacing.md, borderWidth: 1, borderColor: colors.gray[200] },
  categoryBadge: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, marginBottom: spacing.sm },
  categoryText: { ...typography.caption, fontWeight: '700' },
  title: { ...typography.h2, color: colors.gray[900], marginBottom: spacing.sm },
  date: { ...typography.caption, color: colors.gray[500] },
  bodyCard: { backgroundColor: colors.white, padding: spacing.xl, borderRadius: borderRadius.lg, borderWidth: 1, borderColor: colors.gray[200] },
  bodyText: { ...typography.body, color: colors.gray[800], lineHeight: 24 },
  footer: { padding: spacing.xl, backgroundColor: colors.white, borderTopWidth: 1, borderTopColor: colors.gray[200] },
  ackBtn: { backgroundColor: colors.green[700], padding: spacing.md, borderRadius: borderRadius.lg, alignItems: 'center' },
  ackBtnText: { ...typography.body, color: colors.white, fontWeight: '700' },
  ackBox: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, padding: spacing.md, backgroundColor: colors.success.light + '20', borderRadius: borderRadius.lg },
  ackText: { ...typography.body, color: colors.success.main, fontWeight: '600' },
});
