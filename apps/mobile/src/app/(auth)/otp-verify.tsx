import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, KeyboardAvoidingView, Platform, TouchableOpacity } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { colors, spacing, typography, layout } from '@societyos/ui-tokens';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { apiClient } from '../../lib/api-client';
import { useResidentStore } from '../../store/resident-store';
import { useTranslation } from 'react-i18next';
import { BackgroundPlants } from '../../components/ui/BackgroundPlants';

export default function OtpVerifyScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const params = useLocalSearchParams<{ phone: string }>();
  const [otp, setOtp] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [timer, setTimer] = useState(30);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (timer > 0) {
      interval = setInterval(() => setTimer((t) => t - 1), 1000);
    }
    return () => clearInterval(interval);
  }, [timer]);

  const handleVerify = async () => {
    if (otp.length < 6) return;
    
    setIsLoading(true);
    try {
      const response = await apiClient.post('/auth/verify-otp', {
        phoneNumber: params.phone,
        otp: otp
      });
      
      const { user, token, refreshToken } = response.data?.data || response.data;
      // Save tokens
      if (Platform.OS !== 'web') {
        const SecureStore = require('expo-secure-store');
        await SecureStore.setItemAsync('auth_token', token);
        if (refreshToken) await SecureStore.setItemAsync('refresh_token', refreshToken);
      } else {
        localStorage.setItem('auth_token', token);
        if (refreshToken) localStorage.setItem('refresh_token', refreshToken);
      }
      
      // Set header for future requests
      apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`;

      // Set global state
      const primaryFlat = user.flats?.[0];
      useResidentStore.getState().setSession({
        userId: user.id,
        activeSocietyId: primaryFlat?.societyId || null,
        activeFlatId: primaryFlat?.flatId || null,
        role: primaryFlat?.role || null,
        availableFlats: user.flats || [],
      });

      // Route based on user state
      if (!user.name) {
        router.replace('/(auth)/profile-setup');
      } else if (primaryFlat) {
        router.replace('/(resident)/(tabs)/home');
      } else {
        router.replace('/(auth)/society-select');
      }
    } catch (error) {
      console.error('Failed to verify OTP:', error);
      alert('Invalid OTP. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <BackgroundPlants />
      <KeyboardAvoidingView 
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Text style={styles.backText}>{t('back')}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.content}>
          <Text style={styles.title}>{t('verify_otp', { defaultValue: 'Verify OTP' })}</Text>
          <Text style={styles.subtitle}>
            {t('enter_code_sent_to', { defaultValue: 'Enter the 6-digit code sent to' })} {params.phone}
          </Text>
          
          <Input
            value={otp}
            onChangeText={setOtp}
            placeholder={t('_778')}
            keyboardType="number-pad"
            maxLength={6}
            style={styles.otpInput}
            autoFocus
          />
          
          <View style={styles.resendContainer}>
            <Text style={styles.resendText}>{t('didnt_receive_code', { defaultValue: "Didn't receive code?" })} </Text>
            {timer > 0 ? (
              <Text style={styles.timerText}>{t('resend_in', { defaultValue: 'Resend in' })} {timer}s</Text>
            ) : (
              <TouchableOpacity onPress={() => setTimer(30)} disabled={isLoading}>
                <Text style={styles.resendLink}>{t('resend_otp', { defaultValue: 'Resend OTP' })}</Text>
              </TouchableOpacity>
            )}
          </View>
          
          <Button 
            label={t('verify_and_continue', { defaultValue: 'Verify & Continue' })} 
            onPress={handleVerify}
            isLoading={isLoading}
            disabled={otp.length < 6}
            style={styles.button}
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
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
  },
  backButton: {
    paddingVertical: spacing.sm,
  },
  backText: {
    ...typography.bodyLarge,
    color: colors.green[700],
    fontWeight: '600',
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
  },
  title: {
    ...typography.display,
    marginBottom: spacing.xs,
  },
  subtitle: {
    ...typography.bodyLarge,
    color: colors.gray[600],
    marginBottom: spacing['3xl'],
  },
  otpInput: {
    ...typography.mono,
    fontSize: 24,
    letterSpacing: 8,
    textAlign: 'center',
    height: layout.inputHeight * 1.5,
  },
  resendContainer: {
    flexDirection: 'row',
    marginTop: spacing.lg,
    justifyContent: 'center',
  },
  resendText: {
    ...typography.body,
    color: colors.gray[600],
  },
  timerText: {
    ...typography.body,
    color: colors.gray[400],
  },
  resendLink: {
    ...typography.body,
    color: colors.green[700],
    fontWeight: '600',
  },
  button: {
    marginTop: 'auto',
    marginBottom: spacing.lg,
  },
});
