import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { colors, spacing, typography, borderRadius } from '@societyos/ui-tokens';
import { useTranslation } from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ArrowLeft, Check } from 'lucide-react-native';

export default function SettingsScreen() {
  const router = useRouter();
  const { t, i18n } = useTranslation();

  const changeLanguage = async (lang: string) => {
    await i18n.changeLanguage(lang);
    await AsyncStorage.setItem('user-language', lang);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ArrowLeft size={24} color={colors.gray[900]} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('settings')}</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.content}>
        <Text style={styles.sectionTitle}>{t('change_language')}</Text>
        
        <TouchableOpacity 
          style={[styles.langOption, i18n.language === 'en' && styles.langOptionActive]}
          onPress={() => changeLanguage('en')}
        >
          <Text style={styles.langText}>English</Text>
          {i18n.language === 'en' && <Check size={20} color={colors.green[700]} />}
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.langOption, i18n.language === 'hi' && styles.langOptionActive]}
          onPress={() => changeLanguage('hi')}
        >
          <Text style={styles.langText}>हिंदी (Hindi)</Text>
          {i18n.language === 'hi' && <Check size={20} color={colors.green[700]} />}
        </TouchableOpacity>
      </View>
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
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    paddingBottom: spacing.md,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray[100],
  },
  backButton: {
    padding: spacing.xs,
  },
  headerTitle: {
    ...typography.h3,
    color: colors.gray[900],
  },
  content: {
    padding: spacing.xl,
  },
  sectionTitle: {
    ...typography.h4,
    color: colors.gray[900],
    marginBottom: spacing.lg,
  },
  langOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.xl,
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.gray[200],
    marginBottom: spacing.md,
  },
  langOptionActive: {
    borderColor: colors.green[500],
    backgroundColor: colors.green[50],
  },
  langText: {
    ...typography.bodyLarge,
    color: colors.gray[900],
    fontWeight: '500',
  }
});
