import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, KeyboardAvoidingView, Platform, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { colors, spacing, borderRadius, typography } from '@societyos/ui-tokens';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { apiClient } from '../../lib/api-client';
import { useTranslation } from 'react-i18next';
import { BackgroundPlants } from '../../components/ui/BackgroundPlants';

export default function PhoneEntryScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSendOtp = async () => {
    // Basic validation
    if (phoneNumber.length !== 10) return;
    
    setIsLoading(true);
    try {
      await apiClient.post('/auth/request-otp', { phoneNumber: `+91${phoneNumber}` });
      // Successfully requested OTP
      router.push({
        pathname: '/(auth)/otp-verify',
        params: { phone: `+91${phoneNumber}` }
      });
    } catch (error) {
      console.error('Failed to send OTP:', error);
      alert('Failed to send OTP. Please try again.');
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
        <View style={styles.topSection}>
          <View style={styles.logoPlaceholder}>
            <Text style={styles.logoText}>{t('app_name', { defaultValue: 'Habita' })}</Text>
          </View>
          <Text style={styles.welcomeText}>{t('welcome')}</Text>
        </View>
        
        <View style={styles.bottomSection}>
          <Text style={styles.title}>{t('login_to_continue')}</Text>
          <Text style={styles.subtitle}>{t('enter_phone')}</Text>
          
          <View style={styles.inputWrapper}>
            <Text style={styles.prefix}>{t('91')}</Text>
            <Input
              value={phoneNumber}
              onChangeText={setPhoneNumber}
              placeholder={t('mobile_placeholder', { defaultValue: '10-digit mobile number' })}
              keyboardType="number-pad"
              maxLength={10}
              containerStyle={styles.inputContainer}
              style={styles.input}
            />
          </View>
          
          <Button 
            label={t('send_otp')} 
            onPress={handleSendOtp}
            isLoading={isLoading}
            disabled={phoneNumber.length < 10}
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
    backgroundColor: colors.green[700],
  },
  keyboardView: {
    flex: 1,
  },
  topSection: {
    flex: 0.4,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  logoPlaceholder: {
    width: 80,
    height: 80,
    borderRadius: borderRadius['2xl'],
    backgroundColor: colors.white,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  logoText: {
    ...typography.label,
    color: colors.green[700],
  },
  welcomeText: {
    ...typography.h2,
    color: colors.white,
    opacity: 0.9,
  },
  bottomSection: {
    flex: 0.6,
    backgroundColor: colors.white,
    borderTopLeftRadius: borderRadius['2xl'],
    borderTopRightRadius: borderRadius['2xl'],
    padding: spacing.xl,
  },
  title: {
    ...typography.display,
    marginBottom: spacing.xs,
  },
  subtitle: {
    ...typography.bodyLarge,
    color: colors.gray[600],
    marginBottom: spacing['2xl'],
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  prefix: {
    ...typography.bodyLarge,
    fontWeight: '600',
    color: colors.gray[800],
    marginRight: spacing.sm,
    marginBottom: spacing.md, // align with input which has bottom margin
  },
  inputContainer: {
    flex: 1,
  },
  input: {
    ...typography.mono, // For numbers
    fontSize: 16,
  },
  button: {
    marginTop: 'auto',
    marginBottom: spacing.lg,
  },
});
