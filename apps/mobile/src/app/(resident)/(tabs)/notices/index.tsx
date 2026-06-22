import { useTranslation } from 'react-i18next';
// @ts-nocheck
import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { ChevronLeft } from 'lucide-react-native';
import { colors, spacing, typography, borderRadius } from '@societyos/ui-tokens';
import { useRouter } from 'expo-router';
import { useNotices } from '../../../../hooks/useNotices';

export default function NoticesListScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { data: notices, isLoading } = useNotices();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ChevronLeft size={24} color={colors.gray[900]} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('notices')}</Text>
        <View style={{ width: 40 }} />
      </View>

      {isLoading ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={colors.green[700]} />
        </View>
      ) : (
        <FlatList
          data={notices || []}
          keyExtractor={(item) => item.id}
          renderItem={({ item, index }) => (
            <Animated.View entering={FadeInDown.delay(index * 80).springify()}>
              <TouchableOpacity style={styles.noticeCard} onPress={() => router.push(`/notices/${item.id}` as any)}>
                <View style={[styles.noticeBorder, { backgroundColor: item.category === 'urgent' ? '#EF4444' : item.category === 'event' ? '#6366F1' : colors.green[500] }]} />
                <View style={{ flex: 1, padding: spacing.md }}>
                  <Text style={styles.noticeCategory}>{item.category?.toUpperCase()}</Text>
                  <Text style={styles.noticeTitle}>{item.title}</Text>
                  <Text style={styles.noticeDate}>{new Date(item.createdAt).toLocaleDateString()}</Text>
                </View>
              </TouchableOpacity>
            </Animated.View>
          )}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <Text style={styles.emptyText}>{t('no_notices_yet')}</Text>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.gray[50] },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: spacing.md, backgroundColor: colors.white },
  backButton: { padding: spacing.sm },
  headerTitle: { ...typography.h3, color: colors.gray[900] },
  listContent: { padding: spacing.xl, paddingBottom: 100 },
  emptyText: { textAlign: 'center', color: colors.gray[500], marginTop: 40 },
  noticeCard: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.gray[100],
  },
  noticeBorder: { width: 4 },
  noticeCategory: { ...typography.caption, fontWeight: '700', color: colors.gray[500], marginBottom: 4 },
  noticeTitle: { ...typography.h3, color: colors.gray[900], marginBottom: 4 },
  noticeDate: { ...typography.caption, color: colors.gray[400] },
});
