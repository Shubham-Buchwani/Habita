import { useTranslation } from 'react-i18next';
// @ts-nocheck
import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, FlatList, TouchableOpacity, ActivityIndicator, TextInput } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { ChevronLeft, Search, UserCheck, Star } from 'lucide-react-native';
import { colors, spacing, typography, borderRadius } from '@societyos/ui-tokens';
import { useRouter } from 'expo-router';
import { useStaffList } from '../../../../hooks/useStaff';

export default function StaffListScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { data: staff, isLoading } = useStaffList();
  const [search, setSearch] = useState('');

  const filteredStaff = staff?.filter((s: any) => 
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.role.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ChevronLeft size={24} color={colors.gray[900]} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('staff_help')}</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.searchContainer}>
        <Search size={20} color={colors.gray[400]} style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder={t('search_by_name_or_role')}
          value={search}
          onChangeText={setSearch}
        />
      </View>

      {isLoading ? (
        <View style={{ flex: 1, justifyContent: 'center' }}><ActivityIndicator size="large" color={colors.green[700]} /></View>
      ) : (
        <FlatList
          data={filteredStaff || []}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          renderItem={({ item, index }) => {
            const isPresent = item.todayStatus === 'present' || item.todayStatus === 'half_day';
            return (
              <Animated.View entering={FadeInDown.delay(index * 50).springify()}>
                <TouchableOpacity 
                  style={styles.card}
                  onPress={() => router.push(`/staff/${item.id}` as any)}
                >
                  <View style={styles.cardLeft}>
                    <View style={styles.avatar}>
                      <Text style={styles.avatarText}>{item.name.charAt(0)}</Text>
                    </View>
                    <View>
                      <Text style={styles.name}>{item.name}</Text>
                      <Text style={styles.role}>{item.role.replace('_', ' ').toUpperCase()}</Text>
                      <View style={styles.ratingRow}>
                        <Star size={12} color="#F59E0B" fill="#F59E0B" />
                        <Text style={styles.ratingText}>{t('4_8')}</Text>
                      </View>
                    </View>
                  </View>
                  
                  <View style={styles.cardRight}>
                    <View style={[styles.statusBadge, { backgroundColor: isPresent ? colors.success.light + '40' : colors.gray[100] }]}>
                      <Text style={[styles.statusText, { color: isPresent ? colors.success.main : colors.gray[600] }]}>
                        {isPresent ? 'IN SOCIETY' : 'OUT'}
                      </Text>
                    </View>
                    {isPresent && <Text style={styles.timeText}>Since {item.todayInTime}</Text>}
                  </View>
                </TouchableOpacity>
              </Animated.View>
            );
          }}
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
  searchContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.white, paddingHorizontal: spacing.xl, paddingBottom: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.gray[200] },
  searchIcon: { position: 'absolute', left: spacing.xl + spacing.sm, zIndex: 1 },
  searchInput: { flex: 1, backgroundColor: colors.gray[100], borderRadius: borderRadius.md, padding: spacing.sm, paddingLeft: 36, ...typography.body, color: colors.gray[900] },
  listContent: { padding: spacing.xl, paddingBottom: 100 },
  card: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: colors.white, padding: spacing.md, borderRadius: borderRadius.lg, marginBottom: spacing.sm, borderWidth: 1, borderColor: colors.gray[200] },
  cardLeft: { flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: colors.green[50], justifyContent: 'center', alignItems: 'center', marginRight: spacing.md },
  avatarText: { ...typography.h2, color: colors.green[700] },
  name: { ...typography.body, fontWeight: '600', color: colors.gray[900], marginBottom: 2 },
  role: { ...typography.caption, fontWeight: '700', color: colors.gray[500], marginBottom: 4 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  ratingText: { ...typography.caption, color: colors.gray[600] },
  cardRight: { alignItems: 'flex-end' },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12, marginBottom: 4 },
  statusText: { ...typography.caption, fontWeight: '700', fontSize: 10 },
  timeText: { ...typography.caption, color: colors.gray[500], fontSize: 10 },
});
