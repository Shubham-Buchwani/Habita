import { useTranslation } from 'react-i18next';
// @ts-nocheck
import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { ChevronLeft, Phone, Calendar as CalendarIcon } from 'lucide-react-native';
import { colors, spacing, typography, borderRadius } from '@societyos/ui-tokens';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useStaffDetail, useMonthlyAttendance } from '../../../../hooks/useStaff';
import Animated, { FadeInDown } from 'react-native-reanimated';

export default function StaffDetailScreen() {
  const { t } = useTranslation();
  const { id } = useLocalSearchParams();
  const router = useRouter();
  
  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());

  const { data: staff, isLoading: staffLoading } = useStaffDetail(id as string);
  const { data: attendance, isLoading: attLoading } = useMonthlyAttendance(id as string, selectedYear, selectedMonth);

  const getDaysInMonth = (year: number, month: number) => new Date(year, month, 0).getDate();
  const daysInMonth = getDaysInMonth(selectedYear, selectedMonth);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ChevronLeft size={24} color={colors.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('staff_profile')}</Text>
        <View style={{ width: 40 }} />
      </View>

      {staffLoading ? (
        <ActivityIndicator size="large" color={colors.green[700]} style={{ marginTop: 40 }} />
      ) : (
        <ScrollView style={styles.content}>
          <View style={styles.profileHeader}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{staff?.name?.charAt(0)}</Text>
            </View>
            <Text style={styles.name}>{staff?.name}</Text>
            <Text style={styles.role}>{staff?.role?.replace('_', ' ').toUpperCase()}</Text>
            
            <View style={styles.actionRow}>
              <TouchableOpacity style={styles.actionBtn}>
                <Phone size={18} color={colors.green[700]} />
                <Text style={styles.actionText}>{t('call')}</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.attendanceSection}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>{t('attendance')}</Text>
              <View style={styles.monthSelector}>
                <CalendarIcon size={16} color={colors.gray[500]} />
                <Text style={styles.monthText}>
                  {new Date(selectedYear, selectedMonth - 1).toLocaleString('default', { month: 'long', year: 'numeric' })}
                </Text>
              </View>
            </View>

            <View style={styles.summaryRow}>
              <View style={styles.summaryBox}>
                <Text style={styles.summaryValue}>{attendance?.summary?.present || 0}</Text>
                <Text style={styles.summaryLabel}>{t('present')}</Text>
              </View>
              <View style={styles.summaryBox}>
                <Text style={styles.summaryValue}>{attendance?.summary?.absent || 0}</Text>
                <Text style={styles.summaryLabel}>{t('absent')}</Text>
              </View>
              <View style={styles.summaryBox}>
                <Text style={styles.summaryValue}>{attendance?.summary?.halfDay || 0}</Text>
                <Text style={styles.summaryLabel}>{t('half_day')}</Text>
              </View>
            </View>

            {attLoading ? (
              <ActivityIndicator size="small" color={colors.green[700]} />
            ) : (
              <View style={styles.calendarGrid}>
                {Array.from({ length: daysInMonth }).map((_, i) => {
                  const day = i + 1;
                  const dateStr = `${selectedYear}-${String(selectedMonth).padStart(2, '0')}-${String(day).padStart(2, '0')}T00:00:00.000Z`;
                  
                  // Find record for this day
                  const record = attendance?.records?.find((r: any) => r.date === dateStr);
                  
                  let bgColor = colors.gray[100];
                  if (record?.status === 'present') bgColor = colors.success.light;
                  if (record?.status === 'absent') bgColor = colors.error.light;
                  if (record?.status === 'half_day') bgColor = colors.warning.light;

                  // Future dates should be greyed out
                  const isFuture = new Date(dateStr).getTime() > new Date().getTime();

                  return (
                    <View key={day} style={[styles.dayCell, { backgroundColor: isFuture ? colors.gray[50] : bgColor }]}>
                      <Text style={[styles.dayText, isFuture && { color: colors.gray[300] }]}>{day}</Text>
                    </View>
                  );
                })}
              </View>
            )}

            <View style={styles.legendRow}>
              <View style={styles.legendItem}><View style={[styles.legendDot, { backgroundColor: colors.success.light }]} /><Text style={styles.legendText}>{t('present')}</Text></View>
              <View style={styles.legendItem}><View style={[styles.legendDot, { backgroundColor: colors.error.light }]} /><Text style={styles.legendText}>{t('absent')}</Text></View>
              <View style={styles.legendItem}><View style={[styles.legendDot, { backgroundColor: colors.warning.light }]} /><Text style={styles.legendText}>{t('half_day')}</Text></View>
            </View>
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.green[700] },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: spacing.md },
  backButton: { padding: spacing.sm },
  headerTitle: { ...typography.h3, color: colors.white },
  content: { flex: 1, backgroundColor: colors.gray[50], borderTopLeftRadius: 32, borderTopRightRadius: 32, marginTop: spacing.lg },
  profileHeader: { alignItems: 'center', padding: spacing.xl, paddingBottom: spacing.lg, borderBottomWidth: 1, borderBottomColor: colors.gray[200] },
  avatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: colors.green[100], justifyContent: 'center', alignItems: 'center', marginBottom: spacing.md, marginTop: -50, borderWidth: 4, borderColor: colors.gray[50] },
  avatarText: { ...typography.display, color: colors.green[700] },
  name: { ...typography.h2, color: colors.gray[900], marginBottom: 4 },
  role: { ...typography.caption, fontWeight: '700', color: colors.gray[500], marginBottom: spacing.lg },
  actionRow: { flexDirection: 'row', gap: spacing.md },
  actionBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.green[50], paddingHorizontal: spacing.xl, paddingVertical: spacing.md, borderRadius: borderRadius.full },
  actionText: { ...typography.body, fontWeight: '600', color: colors.green[700] },
  attendanceSection: { padding: spacing.xl },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.lg },
  sectionTitle: { ...typography.h3, color: colors.gray[900] },
  monthSelector: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.white, paddingHorizontal: 12, paddingVertical: 6, borderRadius: borderRadius.full, borderWidth: 1, borderColor: colors.gray[200] },
  monthText: { ...typography.caption, fontWeight: '600', color: colors.gray[700] },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.xl },
  summaryBox: { flex: 1, backgroundColor: colors.white, padding: spacing.md, borderRadius: borderRadius.lg, alignItems: 'center', marginHorizontal: 4, borderWidth: 1, borderColor: colors.gray[200] },
  summaryValue: { ...typography.h2, color: colors.gray[900], marginBottom: 2 },
  summaryLabel: { ...typography.caption, color: colors.gray[500] },
  calendarGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'flex-start', backgroundColor: colors.white, padding: spacing.lg, borderRadius: borderRadius.lg, borderWidth: 1, borderColor: colors.gray[200] },
  dayCell: { width: '12%', aspectRatio: 1, justifyContent: 'center', alignItems: 'center', borderRadius: borderRadius.sm },
  dayText: { ...typography.caption, fontWeight: '600', color: colors.gray[800] },
  legendRow: { flexDirection: 'row', justifyContent: 'center', gap: spacing.lg, marginTop: spacing.lg },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendText: { ...typography.caption, color: colors.gray[600] },
});
