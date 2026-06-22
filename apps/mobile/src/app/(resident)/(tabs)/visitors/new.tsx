import { useTranslation } from 'react-i18next';
// @ts-nocheck
import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, TextInput, Alert } from 'react-native';
import { X, ChevronRight } from 'lucide-react-native';
import { colors, spacing, typography, borderRadius } from '@societyos/ui-tokens';
import { useRouter } from 'expo-router';
import { useCreateVisitorPass } from '../../../../hooks/useVisitors';

export default function NewVisitorScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const createPass = useCreateVisitorPass();
  
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [purpose, setPurpose] = useState('guest'); // guest | delivery | service | cab
  const [durationHours, setDurationHours] = useState(4);

  const handleSubmit = async () => {
    if (!name) return Alert.alert('Error', 'Please enter visitor name');
    
    try {
      const now = new Date();
      const validFrom = now.toISOString();
      const validUntil = new Date(now.getTime() + durationHours * 60 * 60 * 1000).toISOString();

      await createPass.mutateAsync({
        visitorName: name,
        visitorPhone: phone,
        purpose,
        validFrom,
        validUntil,
      });

      router.back();
    } catch (e: any) {
      Alert.alert('Error', e.message);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn}>
          <X size={24} color={colors.gray[900]} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('new_pass')}</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.content}>
        <View style={styles.formGroup}>
          <Text style={styles.label}>{t('visitor_name')}</Text>
          <TextInput
            style={styles.input}
            placeholder={t('e_g_amazon_delivery')}
            value={name}
            onChangeText={setName}
            autoFocus
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>{t('phone_number_optional')}</Text>
          <TextInput
            style={styles.input}
            placeholder={t('91')}
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>{t('purpose')}</Text>
          <View style={styles.purposeRow}>
            {['guest', 'delivery', 'service', 'cab'].map((p) => (
              <TouchableOpacity
                key={p}
                style={[styles.purposeBtn, purpose === p && styles.purposeBtnActive]}
                onPress={() => setPurpose(p)}
              >
                <Text style={[styles.purposeText, purpose === p && styles.purposeTextActive]}>
                  {p.charAt(0).toUpperCase() + p.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>{t('validity')}</Text>
          <View style={styles.purposeRow}>
            {[2, 4, 12, 24].map((h) => (
              <TouchableOpacity
                key={h}
                style={[styles.purposeBtn, durationHours === h && styles.purposeBtnActive]}
                onPress={() => setDurationHours(h)}
              >
                <Text style={[styles.purposeText, durationHours === h && styles.purposeTextActive]}>
                  {h} Hours
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>

      <View style={styles.footer}>
        <TouchableOpacity 
          style={[styles.submitBtn, createPass.isPending && { opacity: 0.7 }]} 
          onPress={handleSubmit}
          disabled={createPass.isPending}
        >
          <Text style={styles.submitText}>
            {createPass.isPending ? 'Creating...' : 'Create Pass'}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.white },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.gray[100] },
  closeBtn: { padding: spacing.sm },
  headerTitle: { ...typography.h3, color: colors.gray[900] },
  content: { flex: 1, padding: spacing.xl },
  formGroup: { marginBottom: spacing.xl },
  label: { ...typography.caption, fontWeight: '700', color: colors.gray[500], marginBottom: spacing.sm, letterSpacing: 0.5 },
  input: {
    borderWidth: 1, borderColor: colors.gray[200], borderRadius: borderRadius.md,
    padding: spacing.md, ...typography.body, color: colors.gray[900],
    backgroundColor: colors.gray[50],
  },
  purposeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  purposeBtn: {
    paddingHorizontal: spacing.md, paddingVertical: spacing.sm,
    borderRadius: borderRadius.full, borderWidth: 1, borderColor: colors.gray[200],
    backgroundColor: colors.white,
  },
  purposeBtnActive: { backgroundColor: colors.gray[900], borderColor: colors.gray[900] },
  purposeText: { ...typography.body, color: colors.gray[600] },
  purposeTextActive: { color: colors.white, fontWeight: '600' },
  footer: { padding: spacing.xl, borderTopWidth: 1, borderTopColor: colors.gray[100] },
  submitBtn: { backgroundColor: colors.green[700], padding: spacing.md, borderRadius: borderRadius.lg, alignItems: 'center' },
  submitText: { ...typography.body, color: colors.white, fontWeight: '600' },
});
