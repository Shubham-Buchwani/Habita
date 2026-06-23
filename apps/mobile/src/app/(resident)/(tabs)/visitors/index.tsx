import { useTranslation } from 'react-i18next';
// @ts-nocheck
import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { ChevronLeft, Plus, Users, Clock, QrCode, XCircle } from 'lucide-react-native';
import { colors, spacing, typography, borderRadius, shadows } from '@societyos/ui-tokens';
import { useRouter } from 'expo-router';
import { useVisitorPasses, useCancelVisitorPass } from '../../../../hooks/useVisitors';

const PassCard = ({ item, index, onCancel }: any) => {
  const { t } = useTranslation();
  const isExpired = new Date(item.validUntil).getTime() < Date.now();
  const isActive = item.status === 'active' && !isExpired;

  return (
    <Animated.View entering={FadeInDown.delay(index * 80).springify()} style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.nameRow}>
          <View style={[styles.avatar, { backgroundColor: isActive ? colors.info.light + '40' : colors.gray[100] }]}>
            <Users size={20} color={isActive ? colors.info.main : colors.gray[500]} />
          </View>
          <View>
            <Text style={styles.visitorName}>{item.visitorName}</Text>
            <Text style={styles.purpose}>{item.purpose.toUpperCase()}</Text>
          </View>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: isActive ? colors.success.light + '40' : colors.gray[100] }]}>
          <Text style={[styles.statusText, { color: isActive ? colors.success.main : colors.gray[600] }]}>
            {isActive ? 'ACTIVE' : item.status.toUpperCase()}
          </Text>
        </View>
      </View>

      <View style={styles.cardBody}>
        <View style={styles.codeContainer}>
          <Text style={styles.codeLabel}>{t('entry_code')}</Text>
          <Text style={[styles.codeText, !isActive && { color: colors.gray[400], textDecorationLine: 'line-through' }]}>
            {item.entryCode}
          </Text>
        </View>
        {isActive && (
          <View style={styles.qrPlaceholder}>
            <QrCode size={32} color={colors.gray[800]} />
          </View>
        )}
      </View>

      <View style={styles.cardFooter}>
        <View style={styles.timeInfo}>
          <Clock size={14} color={colors.gray[500]} style={{ marginRight: 4 }} />
          <Text style={styles.timeText}>
            Valid till {new Date(item.validUntil).toLocaleDateString()} {new Date(item.validUntil).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </Text>
        </View>
        
        {isActive && (
          <TouchableOpacity onPress={() => onCancel(item.id)} style={styles.cancelBtn}>
            <XCircle size={16} color={colors.error.main} />
            <Text style={styles.cancelText}>{t('cancel')}</Text>
          </TouchableOpacity>
        )}
      </View>
    </Animated.View>
  );
};

export default function VisitorsScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'active' | 'past'>('active');
  const { data: passes, isLoading } = useVisitorPasses();
  const cancelPass = useCancelVisitorPass();

  const handleCancel = (id: string) => {
    cancelPass.mutate(id);
  };

  const filteredPasses = passes?.filter((p: any) => {
    const isExpired = new Date(p.validUntil).getTime() < Date.now();
    const isActive = p.status === 'active' && !isExpired;
    return activeTab === 'active' ? isActive : !isActive;
  });

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ChevronLeft size={24} color={colors.gray[900]} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('visitors')}</Text>
        <TouchableOpacity onPress={() => router.push('/visitors/new')} style={styles.addBtn}>
          <Plus size={20} color={colors.green[700]} />
        </TouchableOpacity>
      </View>

      <View style={styles.tabsContainer}>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'active' && styles.activeTab]}
          onPress={() => setActiveTab('active')}
        >
          <Text style={[styles.tabText, activeTab === 'active' && styles.activeTabText]}>{t('active')}</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'past' && styles.activeTab]}
          onPress={() => setActiveTab('past')}
        >
          <Text style={[styles.tabText, activeTab === 'past' && styles.activeTabText]}>{t('past')}</Text>
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={colors.green[700]} />
        </View>
      ) : (
        <FlatList
          key={activeTab}
          data={filteredPasses || []}
          keyExtractor={(item) => item.id}
          renderItem={({ item, index }) => <PassCard item={item} index={index} onCancel={handleCancel} />}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <Text style={{ textAlign: 'center', color: colors.gray[500], marginTop: 40 }}>
              No {activeTab} passes found.
            </Text>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.gray[50] },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    backgroundColor: colors.white,
  },
  backButton: { padding: spacing.sm },
  headerTitle: { ...typography.h3, color: colors.gray[900] },
  addBtn: {
    width: 36, height: 36,
    borderRadius: 18,
    backgroundColor: colors.green[50],
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabsContainer: {
    flexDirection: 'row',
    paddingHorizontal: spacing.xl,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray[200],
  },
  tab: { marginRight: spacing.xl, paddingVertical: spacing.sm },
  activeTab: { borderBottomWidth: 2, borderBottomColor: colors.green[700] },
  tabText: { ...typography.body, color: colors.gray[500], fontWeight: '500' },
  activeTabText: { color: colors.green[700], fontWeight: '600' },
  listContent: { padding: spacing.xl, paddingBottom: 100 },
  card: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    ...shadows.sm,
    borderWidth: 1,
    borderColor: colors.gray[200],
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: spacing.lg },
  nameRow: { flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginRight: spacing.md },
  visitorName: { ...typography.h3, color: colors.gray[900] },
  purpose: { ...typography.caption, fontWeight: '700', color: colors.gray[500], marginTop: 2 },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
  statusText: { ...typography.caption, fontWeight: '700', fontSize: 10 },
  cardBody: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.lg },
  codeContainer: { flex: 1 },
  codeLabel: { ...typography.caption, color: colors.gray[500], marginBottom: 4, letterSpacing: 1 },
  codeText: { ...typography.display, fontSize: 32, letterSpacing: 4, color: colors.gray[900] },
  qrPlaceholder: { padding: spacing.sm, backgroundColor: colors.gray[50], borderRadius: borderRadius.sm, borderWidth: 1, borderColor: colors.gray[200] },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: spacing.md, borderTopWidth: 1, borderTopColor: colors.gray[100] },
  timeInfo: { flexDirection: 'row', alignItems: 'center' },
  timeText: { ...typography.caption, color: colors.gray[600] },
  cancelBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  cancelText: { ...typography.caption, fontWeight: '600', color: colors.error.main },
});
