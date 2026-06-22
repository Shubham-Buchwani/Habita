import { useTranslation } from 'react-i18next';
// @ts-nocheck
import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, ScrollView, Alert, ActivityIndicator, Platform, Switch } from 'react-native';
import { ChevronLeft, Calendar as CalendarIcon, Clock } from 'lucide-react-native';
import { colors, spacing, typography, borderRadius } from '@societyos/ui-tokens';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useAmenitySlots, useBookAmenity } from '../../../../hooks/useAmenities';

export default function AmenityBookingScreen() {
  const { t } = useTranslation();
  const { id } = useLocalSearchParams();
  const router = useRouter();
  
  // Default to tomorrow
  const [selectedDate, setSelectedDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  });
  
  const [selectedSlot, setSelectedSlot] = useState<any>(null);
  const [addToDues, setAddToDues] = useState(false);
  
  const { data, isLoading } = useAmenitySlots(id as string, selectedDate);
  const bookSlot = useBookAmenity();

  const handleBook = async () => {
    if (!selectedSlot) return;
    try {
      await bookSlot.mutateAsync({
        amenityId: id as string,
        slotStart: selectedSlot.start,
        slotEnd: selectedSlot.end,
        addToDues,
      });
      if (Platform.OS === 'web') {
        window.alert('Slot booked successfully!');
        router.replace('/amenities/bookings');
      } else {
        Alert.alert('Success', 'Slot booked successfully!', [
          { text: 'OK', onPress: () => router.replace('/amenities/bookings') }
        ]);
      }
    } catch (e: any) {
      if (Platform.OS === 'web') {
        window.alert(e.response?.data?.message || e.message);
      } else {
        Alert.alert('Error', e.response?.data?.message || e.message);
      }
    }
  };

  const hasFee = data?.amenity?.feePerSlot && Number(data.amenity.feePerSlot) > 0;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ChevronLeft size={24} color={colors.gray[900]} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{data?.amenity?.name || 'Booking'}</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.dateSelector}>
          <Text style={styles.sectionTitle}>{t('select_date')}</Text>
          <View style={styles.dateRow}>
            {[0, 1, 2, 3, 4].map((offset) => {
              const d = new Date();
              d.setDate(d.getDate() + offset);
              const dateStr = d.toISOString().split('T')[0];
              const isSelected = selectedDate === dateStr;
              
              return (
                <TouchableOpacity
                  key={dateStr}
                  style={[styles.dateCard, isSelected && styles.dateCardActive]}
                  onPress={() => { setSelectedDate(dateStr); setSelectedSlot(null); }}
                >
                  <Text style={[styles.dayText, isSelected && styles.textActive]}>
                    {d.toLocaleDateString('en-US', { weekday: 'short' })}
                  </Text>
                  <Text style={[styles.dateNumText, isSelected && styles.textActive]}>
                    {d.getDate()}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={styles.slotsContainer}>
          <Text style={styles.sectionTitle}>{t('available_slots')}</Text>
          
          {isLoading ? (
            <ActivityIndicator size="large" color={colors.green[700]} style={{ marginTop: 20 }} />
          ) : (
            <View style={styles.slotsGrid}>
              {data?.slots?.map((slot: any, idx: number) => {
                const isSelected = selectedSlot?.start === slot.start;
                return (
                  <TouchableOpacity
                    key={idx}
                    disabled={slot.isBooked}
                    style={[
                      styles.slotBtn,
                      slot.isBooked && styles.slotBooked,
                      isSelected && styles.slotActive
                    ]}
                    onPress={() => setSelectedSlot(slot)}
                  >
                    <Text style={[
                      styles.slotText,
                      slot.isBooked && styles.slotTextBooked,
                      isSelected && styles.slotTextActive
                    ]}>
                      {slot.startTime}
                    </Text>
                    {slot.isBooked && (
                      <Text style={{ fontSize: 10, color: colors.gray[400], marginTop: 4 }}>{t('full')}</Text>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
        </View>

        {hasFee && selectedSlot && (
          <View style={styles.paymentSection}>
            <Text style={styles.sectionTitle}>{t('payment_options')}</Text>
            <View style={styles.toggleRow}>
              <View>
                <Text style={styles.toggleLabel}>{t('add_to_monthly_dues')}</Text>
                <Text style={styles.toggleSub}>{t('pay_later_with_your_maintenanc')}</Text>
              </View>
              <Switch
                value={addToDues}
                onValueChange={setAddToDues}
                trackColor={{ false: colors.gray[300], true: colors.green[200] }}
                thumbColor={addToDues ? colors.green[700] : colors.white}
              />
            </View>
          </View>
        )}
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.priceInfo}>
          <Text style={styles.priceLabel}>{t('total_amount')}</Text>
          <Text style={styles.priceValue}>
            ₹{data?.amenity?.feePerSlot || 0}
          </Text>
        </View>
        <TouchableOpacity 
          style={[styles.bookBtn, (!selectedSlot || bookSlot.isPending) && { opacity: 0.5 }]}
          disabled={!selectedSlot || bookSlot.isPending}
          onPress={handleBook}
        >
          <Text style={styles.bookBtnText}>
            {bookSlot.isPending ? 'Booking...' : (hasFee && !addToDues ? 'Pay & Book' : 'Confirm')}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.white },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.gray[100] },
  backButton: { padding: spacing.sm },
  headerTitle: { ...typography.h3, color: colors.gray[900] },
  content: { flex: 1 },
  dateSelector: { padding: spacing.xl, borderBottomWidth: 1, borderBottomColor: colors.gray[100], backgroundColor: colors.gray[50] },
  sectionTitle: { ...typography.h3, color: colors.gray[900], marginBottom: spacing.md },
  dateRow: { flexDirection: 'row', justifyContent: 'space-between' },
  dateCard: { padding: spacing.md, alignItems: 'center', borderRadius: borderRadius.lg, borderWidth: 1, borderColor: colors.gray[200], backgroundColor: colors.white, width: '18%' },
  dateCardActive: { backgroundColor: colors.green[700], borderColor: colors.green[700] },
  dayText: { ...typography.caption, color: colors.gray[500], marginBottom: 4 },
  dateNumText: { ...typography.h3, color: colors.gray[900] },
  textActive: { color: colors.white },
  slotsContainer: { padding: spacing.xl },
  slotsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  slotBtn: { width: '30%', paddingVertical: spacing.md, alignItems: 'center', borderRadius: borderRadius.md, borderWidth: 1, borderColor: colors.gray[200] },
  slotBooked: { backgroundColor: colors.gray[100], borderColor: colors.gray[100] },
  slotActive: { backgroundColor: colors.green[50], borderColor: colors.green[500] },
  slotText: { ...typography.body, color: colors.gray[700] },
  slotTextBooked: { color: colors.gray[400] },
  slotTextActive: { color: colors.green[700], fontWeight: '600' },
  paymentSection: { padding: spacing.xl, borderTopWidth: 1, borderTopColor: colors.gray[100] },
  toggleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: spacing.md, backgroundColor: colors.gray[50], borderRadius: borderRadius.md, borderWidth: 1, borderColor: colors.gray[200] },
  toggleLabel: { ...typography.body, fontWeight: '600', color: colors.gray[900] },
  toggleSub: { ...typography.caption, color: colors.gray[500], marginTop: 2 },
  footer: { flexDirection: 'row', alignItems: 'center', padding: spacing.xl, borderTopWidth: 1, borderTopColor: colors.gray[200], backgroundColor: colors.white },
  priceInfo: { flex: 1 },
  priceLabel: { ...typography.caption, color: colors.gray[500] },
  priceValue: { ...typography.h2, color: colors.gray[900] },
  bookBtn: { backgroundColor: colors.green[700], paddingHorizontal: 32, paddingVertical: 14, borderRadius: borderRadius.lg },
  bookBtnText: { ...typography.body, color: colors.white, fontWeight: '700' },
});
