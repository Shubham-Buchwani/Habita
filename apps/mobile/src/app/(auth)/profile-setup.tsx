import { useTranslation } from 'react-i18next';
import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, KeyboardAvoidingView, Platform, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { colors, spacing, typography, borderRadius } from '@societyos/ui-tokens';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';

export default function ProfileSetupScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const [name, setName] = useState('');
  const [emergencyContact, setEmergencyContact] = useState('');
  const [vehicle, setVehicle] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleFinish = async () => {
    if (!name) return;
    
    setIsLoading(true);
    try {
      const { apiClient } = require('../../lib/api-client');
      await apiClient.patch('/users/me', { name });
      
      const { useResidentStore } = require('../../store/resident-store');
      const primaryFlat = useResidentStore.getState().availableFlats?.[0];
      if (primaryFlat) {
        router.replace('/(resident)/(tabs)/home');
      } else {
        router.replace('/(auth)/society-select');
      }
    } catch (error) {
      console.error('Failed to save profile', error);
      alert('Could not save profile. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView 
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.header}>
          <Text style={styles.title}>{t('complete_profile')}</Text>
          <Text style={styles.subtitle}>{t('help_your_community_know_you_b')}</Text>
        </View>

        <ScrollView style={styles.content}>
          <View style={styles.photoUploadContainer}>
            <TouchableOpacity style={styles.photoUploadBtn}>
              <Text style={styles.photoUploadText}>{t('add_photo')}</Text>
            </TouchableOpacity>
          </View>

          <Input
            label="Full Name *"
            value={name}
            onChangeText={setName}
            placeholder={t('e_g_rahul_sharma')}
            autoCapitalize="words"
          />

          <Input
            label="Emergency Contact Number"
            value={emergencyContact}
            onChangeText={setEmergencyContact}
            placeholder={t('10_digit_number')}
            keyboardType="number-pad"
            maxLength={10}
          />

          <Input
            label="Vehicle Registration (Optional)"
            value={vehicle}
            onChangeText={setVehicle}
            placeholder={t('e_g_mh_12_ab_1234')}
            autoCapitalize="characters"
          />
        </ScrollView>

        <View style={styles.footer}>
          <Button
            label="Finish Setup"
            onPress={handleFinish}
            isLoading={isLoading}
            disabled={!name}
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  keyboardView: {
    flex: 1,
  },
  header: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    paddingBottom: spacing.lg,
  },
  title: {
    ...typography.h1,
    marginBottom: spacing.xs,
  },
  subtitle: {
    ...typography.body,
    color: colors.gray[600],
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.xl,
  },
  photoUploadContainer: {
    alignItems: 'center',
    marginBottom: spacing['2xl'],
    marginTop: spacing.md,
  },
  photoUploadBtn: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: colors.gray[100],
    borderWidth: 2,
    borderColor: colors.gray[300],
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
  },
  photoUploadText: {
    ...typography.caption,
    color: colors.gray[500],
    marginTop: spacing.xs,
  },
  footer: {
    padding: spacing.xl,
    borderTopWidth: 1,
    borderTopColor: colors.gray[200],
  },
});
