import { useTranslation } from 'react-i18next';
// @ts-nocheck
import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, FlatList, ActivityIndicator } from 'react-native';
import { ChevronLeft, XCircle } from 'lucide-react-native';
import { colors, spacing, typography, borderRadius } from '@societyos/ui-tokens';
import { useRouter } from 'expo-router';
import { useMyBookings, useCancelBooking } from '../../../../hooks/useAmenities';

export default function MyBookingsScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { data: bookings, isLoading } = useMyBookings();
  const cancelBooking = useCancelBooking();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ChevronLeft size={24} color={colors.gray[900]} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('my_bookings')}</Text>
        <View style={{ width: 40 }} />
      </View>

      {isLoading ? (
        <View style={{ flex: 1, justifyContent: 'center' }}><ActivityIndicator size="large" color={colors.green[700]} /></View>
      ) : (
        <FlatList
          data={bookings || []}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <Text style={{ textAlign: 'center', color: colors.gray[500], marginTop: 40 }}>{t('no_bookings_found')}</Text>
          }
          renderItem={({ item }) => {
            const isPast = new Date(item.slotEnd).getTime() < Date.now();
            const isActive = item.status === 'confirmed' && !isPast;
            const isCancelled = item.status === 'cancelled';

            return (
              <View style={styles.card}>
                <View style={styles.cardHeader}>
                  <Text style={styles.amenityName}>{item.amenity?.name}</Text>
                  <View style={[styles.badge, { backgroundColor: isCancelled ? colors.error.light + '40' : isActive ? colors.success.light + '40' : colors.gray[100] }]}>
                    <Text style={[styles.badgeText, { color: isCancelled ? colors.error.main : isActive ? colors.success.main : colors.gray[600] }]}>
                      {item.status.replace('_', ' ').toUpperCase()}
                    </Text>
                  </View>
                </View>
                
                <Text style={styles.dateText}>
                  {new Date(item.slotStart).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
                </Text>
                <Text style={styles.timeText}>
                  {new Date(item.slotStart).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {new Date(item.slotEnd).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </Text>

                {isActive && (
                  <TouchableOpacity 
                    style={styles.cancelBtn} 
                    onPress={() => cancelBooking.mutate(item.id)}
                  >
                    <XCircle size={16} color={colors.error.main} />
                    <Text style={styles.cancelText}>{t('cancel_booking')}</Text>
                  </TouchableOpacity>
                )}
              </View>
            );
          }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.gray[50] },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: spacing.md, backgroundColor: colors.white, borderBottomWidth: 1, borderBottomColor: colors.gray[200] },
  backButton: { padding: spacing.sm },
  headerTitle: { ...typography.h3, color: colors.gray[900] },
  content: { padding: spacing.xl, paddingBottom: 100 },
  card: { backgroundColor: colors.white, padding: spacing.lg, borderRadius: borderRadius.lg, marginBottom: spacing.md, borderWidth: 1, borderColor: colors.gray[200] },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.sm },
  amenityName: { ...typography.h3, color: colors.gray[900] },
  badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
  badgeText: { ...typography.caption, fontWeight: '700', fontSize: 10 },
  dateText: { ...typography.body, color: colors.gray[800], fontWeight: '500', marginBottom: 2 },
  timeText: { ...typography.caption, color: colors.gray[500] },
  cancelBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: spacing.md, paddingTop: spacing.md, borderTopWidth: 1, borderTopColor: colors.gray[100] },
  cancelText: { ...typography.caption, fontWeight: '600', color: colors.error.main },
});
