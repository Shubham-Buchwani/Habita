import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, Platform } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, withRepeat, withSequence, withDelay } from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import { colors, typography, spacing } from '@societyos/ui-tokens';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTranslation } from 'react-i18next';
import { Check } from 'lucide-react-native';
import * as SecureStore from 'expo-secure-store';



const CAROUSEL_IMAGES = [
  'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800&q=80',
  'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&q=80',
  'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800&q=80'
];

export default function OnboardingScreen() {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const [showLanguageModal, setShowLanguageModal] = useState(false);
  const [selectedLang, setSelectedLang] = useState(i18n.language || 'en');
  
  const [activeIndex, setActiveIndex] = useState(0);

  const opacity1 = useSharedValue(1);
  const opacity2 = useSharedValue(0);
  const opacity3 = useSharedValue(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % 3);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    opacity1.value = withTiming(activeIndex === 0 ? 1 : 0, { duration: 1000 });
    opacity2.value = withTiming(activeIndex === 1 ? 1 : 0, { duration: 1000 });
    opacity3.value = withTiming(activeIndex === 2 ? 1 : 0, { duration: 1000 });
  }, [activeIndex]);

  const handleGetStarted = () => {
    setShowLanguageModal(true);
  };

  const handleSelectLanguage = async (lang: string) => {
    setSelectedLang(lang);
    await i18n.changeLanguage(lang);
    await AsyncStorage.setItem('user-language', lang);
  };

  const continueOnboarding = async () => {
    if (Platform.OS === 'web') {
      localStorage.setItem('has_onboarded', 'true');
    } else {
      await SecureStore.setItemAsync('has_onboarded', 'true');
    }
    
    setShowLanguageModal(false);
    router.replace('/(auth)/phone-entry');
  };

  const style1 = useAnimatedStyle(() => ({ opacity: opacity1.value }));
  const style2 = useAnimatedStyle(() => ({ opacity: opacity2.value }));
  const style3 = useAnimatedStyle(() => ({ opacity: opacity3.value }));

  return (
    <View style={styles.container}>
      <Animated.Image source={{ uri: CAROUSEL_IMAGES[0] }} style={[styles.image, style1]} resizeMode="cover" />
      <Animated.Image source={{ uri: CAROUSEL_IMAGES[1] }} style={[styles.image, style2]} resizeMode="cover" />
      <Animated.Image source={{ uri: CAROUSEL_IMAGES[2] }} style={[styles.image, style3]} resizeMode="cover" />
      
      <View style={styles.overlay} />

      <View style={styles.content}>
        <Text style={styles.title}>{t('welcome')}</Text>
        <Text style={styles.subtitle}>{t('smart_living', { defaultValue: 'Smart living for modern communities.' })}</Text>
        
        <TouchableOpacity style={styles.button} onPress={handleGetStarted}>
          <Text style={styles.buttonText}>{t('get_started')}</Text>
        </TouchableOpacity>
      </View>

      <Modal visible={showLanguageModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{t('select_language')}</Text>
            
            <TouchableOpacity 
              style={[styles.langOption, selectedLang === 'en' && styles.langOptionActive]}
              onPress={() => handleSelectLanguage('en')}
            >
              <Text style={styles.langText}>English</Text>
              {selectedLang === 'en' && <Check size={20} color={colors.green[700]} />}
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.langOption, selectedLang === 'hi' && styles.langOptionActive]}
              onPress={() => handleSelectLanguage('hi')}
            >
              <Text style={styles.langText}>हिंदी (Hindi)</Text>
              {selectedLang === 'hi' && <Check size={20} color={colors.green[700]} />}
            </TouchableOpacity>

            <TouchableOpacity style={styles.continueButton} onPress={continueOnboarding}>
              <Text style={styles.buttonText}>{t('continue')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  image: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  content: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: spacing.xl,
    paddingBottom: spacing['4xl'],
  },
  title: {
    ...typography.display,
    color: colors.white,
    marginBottom: spacing.xs,
  },
  subtitle: {
    ...typography.body,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: spacing['2xl'],
  },
  button: {
    backgroundColor: colors.green[500],
    paddingVertical: spacing.lg,
    borderRadius: 12,
    alignItems: 'center',
  },
  buttonText: {
    ...typography.button,
    color: colors.gray[900],
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: spacing.xl,
    paddingBottom: spacing['4xl'],
  },
  modalTitle: {
    ...typography.h3,
    marginBottom: spacing.xl,
    color: colors.gray[900],
  },
  langOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.md,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.gray[200],
    marginBottom: spacing.md,
  },
  langOptionActive: {
    borderColor: colors.green[500],
    backgroundColor: colors.green[50],
  },
  langText: {
    ...typography.body,
    fontWeight: '500',
    color: colors.gray[900],
  },
  continueButton: {
    backgroundColor: colors.green[500],
    paddingVertical: spacing.lg,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: spacing.xl,
  }
});
