// @ts-nocheck
import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronLeft, Info } from 'lucide-react-native';
import { colors, spacing, typography, borderRadius } from '@societyos/ui-tokens';

const AMENITIES = [
  { id: 1, name: 'Swimming Pool', status: 'Open', timing: '6:00 AM - 10:00 PM', capacity: '12 / 20' },
  { id: 2, name: 'Gymnasium', status: 'Open', timing: '5:00 AM - 11:00 PM', capacity: '5 / 15' },
  { id: 3, name: 'Clubhouse', status: 'Booked', timing: 'Available Tomorrow', capacity: 'Max 50' },
  { id: 4, name: 'Badminton Court', status: 'Maintenance', timing: 'Closed today', capacity: 'N/A' },
];

export default function AmenitiesScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ChevronLeft size={24} color={colors.gray[900]} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Amenities</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.infoBox}>
          <Info size={20} color={colors.info.main} style={{ marginRight: 8 }} />
          <Text style={styles.infoText}>Tap on an amenity to book a slot. Timings are subject to change.</Text>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>My Bookings</Text>
          <TouchableOpacity>
            <Text style={styles.viewAllText}>View History</Text>
          </TouchableOpacity>
        </View>

        <View style={[styles.card, { borderColor: colors.green[200], backgroundColor: colors.green[50] }]}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Clubhouse</Text>
            <View style={[styles.statusBadge, { backgroundColor: colors.green[100] }]}>
              <Text style={[styles.statusText, { color: colors.green[700] }]}>Confirmed</Text>
            </View>
          </View>
          <View style={styles.cardDetails}>
            <Text style={styles.detailText}>⏱️ Tomorrow, 6:00 PM - 8:00 PM</Text>
            <Text style={styles.detailText}>🎫 Booking #BK-9021</Text>
          </View>
        </View>

        <Text style={[styles.sectionTitle, { marginTop: spacing.md, marginBottom: spacing.md }]}>All Amenities</Text>

        {AMENITIES.map((amenity) => (
          <TouchableOpacity key={amenity.id} style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>{amenity.name}</Text>
              <View style={[
                styles.statusBadge, 
                { backgroundColor: amenity.status === 'Open' ? colors.success.light + '40' : amenity.status === 'Booked' ? colors.warning.light + '40' : colors.error.light + '40' }
              ]}>
                <Text style={[
                  styles.statusText,
                  { color: amenity.status === 'Open' ? colors.success.main : amenity.status === 'Booked' ? colors.warning.main : colors.error.main }
                ]}>{amenity.status}</Text>
              </View>
            </View>
            <View style={styles.cardDetails}>
              <Text style={styles.detailText}>⏱️ {amenity.timing}</Text>
              <Text style={styles.detailText}>👥 {amenity.capacity}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.gray[50],
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray[200],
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
  },
  infoBox: {
    flexDirection: 'row',
    backgroundColor: colors.info.light + '20',
    padding: spacing.md,
    borderRadius: borderRadius.md,
    marginBottom: spacing.xl,
    alignItems: 'center',
  },
  infoText: {
    ...typography.caption,
    color: colors.info.dark,
    flex: 1,
  },
  card: {
    backgroundColor: colors.white,
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.gray[200],
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  cardTitle: {
    ...typography.h3,
    color: colors.gray[900],
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    ...typography.caption,
    fontWeight: '700',
  },
  cardDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  detailText: {
    ...typography.caption,
    color: colors.gray[600],
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.gray[900],
  },
  viewAllText: {
    ...typography.caption,
    color: colors.green[700],
    fontWeight: '600',
  },
});
