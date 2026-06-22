import { useTranslation } from 'react-i18next';
// @ts-nocheck
import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, Alert } from 'react-native';
import { ChevronLeft, ShieldAlert, Phone, Ambulance, Flame } from 'lucide-react-native';
import { colors, spacing, typography, borderRadius } from '@societyos/ui-tokens';
import { useRouter } from 'expo-router';
import Animated, { FadeIn, FadeInDown, useAnimatedStyle, withRepeat, withSequence, withTiming } from 'react-native-reanimated';

export default function SecurityScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const [sosSent, setSosSent] = useState(false);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [
      {
        scale: withRepeat(
          withSequence(withTiming(1.1, { duration: 1000 }), withTiming(1, { duration: 1000 })),
          -1,
          true
        ),
      },
    ],
  }));

  const handleSOS = () => {
    Alert.alert(
      'EMERGENCY SOS',
      'This will alert security guards, committee members, and your emergency contacts immediately. Proceed?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'SEND SOS', 
          style: 'destructive',
          onPress: () => {
            setSosSent(true);
            setTimeout(() => {
              Alert.alert('SOS Alert Sent', 'Security is on the way to your flat.');
              setSosSent(false);
            }, 2000);
          }
        }
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ChevronLeft size={24} color={colors.gray[900]} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('emergency_security')}</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.content}>
        <Animated.View entering={FadeInDown.springify()} style={styles.sosContainer}>
          <Text style={styles.sosPrompt}>{t('tap_in_case_of_emergency')}</Text>
          <Animated.View style={[styles.sosButtonContainer, pulseStyle]}>
            <TouchableOpacity 
              style={[styles.sosButton, sosSent && styles.sosButtonActive]}
              onPress={handleSOS}
              activeOpacity={0.8}
              disabled={sosSent}
            >
              <ShieldAlert size={64} color={colors.white} />
              <Text style={styles.sosText}>{sosSent ? 'SENDING...' : 'SOS'}</Text>
            </TouchableOpacity>
          </Animated.View>
          <Text style={styles.sosWarning}>{t('alerts_security_committee')}</Text>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(200).springify()} style={styles.contactsSection}>
          <Text style={styles.sectionTitle}>{t('quick_contacts')}</Text>
          
          <TouchableOpacity style={styles.contactCard}>
            <View style={[styles.iconBox, { backgroundColor: colors.info.light + '40' }]}>
              <Phone size={24} color={colors.info.main} />
            </View>
            <View style={styles.contactInfo}>
              <Text style={styles.contactTitle}>{t('main_gate_security')}</Text>
              <Text style={styles.contactNumber}>{t('91_99999_00000')}</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.contactCard}>
            <View style={[styles.iconBox, { backgroundColor: colors.error.light + '40' }]}>
              <Ambulance size={24} color={colors.error.main} />
            </View>
            <View style={styles.contactInfo}>
              <Text style={styles.contactTitle}>{t('nearest_hospital')}</Text>
              <Text style={styles.contactNumber}>{t('102')}</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.contactCard}>
            <View style={[styles.iconBox, { backgroundColor: colors.warning.light + '40' }]}>
              <Flame size={24} color={colors.warning.main} />
            </View>
            <View style={styles.contactInfo}>
              <Text style={styles.contactTitle}>{t('fire_department')}</Text>
              <Text style={styles.contactNumber}>{t('101')}</Text>
            </View>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.gray[50] },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: spacing.md, backgroundColor: colors.white },
  backButton: { padding: spacing.sm },
  headerTitle: { ...typography.h3, color: colors.gray[900] },
  content: { flex: 1, padding: spacing.xl },
  sosContainer: { alignItems: 'center', marginVertical: spacing.xxl },
  sosPrompt: { ...typography.body, color: colors.gray[500], marginBottom: spacing.xl },
  sosButtonContainer: {
    width: 200, height: 200, borderRadius: 100, backgroundColor: colors.error.light + '40',
    justifyContent: 'center', alignItems: 'center', marginBottom: spacing.xl,
  },
  sosButton: {
    width: 160, height: 160, borderRadius: 80, backgroundColor: colors.error.main,
    justifyContent: 'center', alignItems: 'center', shadowColor: colors.error.main,
    shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.4, shadowRadius: 16, elevation: 10,
  },
  sosButtonActive: { backgroundColor: colors.gray[800] },
  sosText: { ...typography.h2, color: colors.white, marginTop: 8 },
  sosWarning: { ...typography.caption, fontWeight: '700', color: colors.error.main },
  contactsSection: { marginTop: spacing.xl },
  sectionTitle: { ...typography.h3, color: colors.gray[900], marginBottom: spacing.md },
  contactCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.white, padding: spacing.md, borderRadius: borderRadius.lg, marginBottom: spacing.md, borderWidth: 1, borderColor: colors.gray[200] },
  iconBox: { width: 48, height: 48, borderRadius: 24, justifyContent: 'center', alignItems: 'center', marginRight: spacing.md },
  contactInfo: { flex: 1 },
  contactTitle: { ...typography.body, fontWeight: '600', color: colors.gray[900], marginBottom: 2 },
  contactNumber: { ...typography.caption, color: colors.gray[500] },
});
