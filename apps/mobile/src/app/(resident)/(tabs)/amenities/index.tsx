import { useTranslation } from 'react-i18next';
// @ts-nocheck
import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronLeft, Info, Calendar } from 'lucide-react-native';
import { colors, spacing, typography, borderRadius } from '@societyos/ui-tokens';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useAmenities } from '../../../../hooks/useAmenities';

export default function AmenitiesScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { data: amenities, isLoading } = useAmenities();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ChevronLeft size={24} color={colors.gray[900]} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('amenities')}</Text>
        <TouchableOpacity onPress={() => router.push('/amenities/bookings')} style={styles.myBookingsBtn}>
          <Calendar size={20} color={colors.green[700]} />
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <View style={{ flex: 1, justifyContent: 'center' }}><ActivityIndicator size="large" color={colors.green[700]} /></View>
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.infoBox}>
            <Info size={20} color={colors.info.main} style={{ marginRight: 8 }} />
            <Text style={styles.infoText}>{t('tap_on_an_amenity_to_book_a_sl_599')}</Text>
          </View>

          {amenities?.map((amenity: any, index: number) => (
            <Animated.View key={amenity.id} entering={FadeInDown.delay(index * 80).springify()}>
              <TouchableOpacity style={styles.card} onPress={() => router.push(`/amenities/${amenity.id}` as any)}>
                <View style={styles.cardHeader}>
                  <Text style={styles.cardTitle}>{amenity.name}</Text>
                  {amenity.feePerSlot > 0 && (
                    <View style={styles.feeBadge}>
                      <Text style={styles.feeText}>₹{amenity.feePerSlot}</Text>
                    </View>
                  )}
                </View>
                <View style={styles.cardDetails}>
                  <Text style={styles.detailText}>⏱️ {amenity.availableFrom} - {amenity.availableUntil}</Text>
                  <Text style={styles.detailText}>👥 Max {amenity.capacity}</Text>
                </View>
              </TouchableOpacity>
            </Animated.View>
          ))}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.gray[50] },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: spacing.md, paddingVertical: spacing.md, backgroundColor: colors.white, borderBottomWidth: 1, borderBottomColor: colors.gray[200] },
  backButton: { padding: spacing.sm },
  myBookingsBtn: { padding: spacing.sm, backgroundColor: colors.green[50], borderRadius: 8 },
  headerTitle: { ...typography.h3, color: colors.gray[900] },
  content: { padding: spacing.xl },
  infoBox: { flexDirection: 'row', backgroundColor: colors.info.light + '20', padding: spacing.md, borderRadius: borderRadius.md, marginBottom: spacing.xl, alignItems: 'center' },
  infoText: { ...typography.caption, color: colors.info.dark, flex: 1 },
  card: { backgroundColor: colors.white, padding: spacing.lg, borderRadius: borderRadius.lg, marginBottom: spacing.md, borderWidth: 1, borderColor: colors.gray[200] },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.md },
  cardTitle: { ...typography.h3, color: colors.gray[900] },
  feeBadge: { backgroundColor: colors.warning.light + '40', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
  feeText: { ...typography.caption, fontWeight: '700', color: colors.warning.main },
  cardDetails: { flexDirection: 'row', justifyContent: 'space-between' },
  detailText: { ...typography.caption, color: colors.gray[600] },
});
