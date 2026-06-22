// @ts-nocheck
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, ScrollView, Alert, ActivityIndicator, Platform } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Building2, Settings, HelpCircle, LogOut, ChevronRight, Edit3 } from 'lucide-react-native';
import { colors, spacing, typography, borderRadius } from '@societyos/ui-tokens';
import { useResidentStore } from '../../../store/resident-store';
import { useRouter } from 'expo-router';
import { apiClient } from '../../../lib/api-client';
import { useTranslation } from 'react-i18next';
import { BackgroundPlants } from '../../../components/ui/BackgroundPlants';

export default function ProfileScreen() {
  const { activeFlatId, availableFlats, clearSession } = useResidentStore();
  const router = useRouter();
  const { t } = useTranslation();
  const [user, setUser] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadUser() {
      try {
        const { data } = await apiClient.get('/users/me');
        if (data.success) {
          setUser(data.data);
        }
      } catch (e) {} finally {
        setIsLoading(false);
      }
    }
    loadUser();
  }, []);

  const activeFlat = user?.flats?.find((f: any) => f.flatId === activeFlatId) || user?.flats?.[0];

  const handleLogout = () => {
    if (Platform.OS === 'web') {
      if (window.confirm('Are you sure you want to log out?')) {
        clearSession();
        router.replace('/(auth)/phone-entry');
      }
    } else {
      Alert.alert('Log Out', 'Are you sure you want to log out?', [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Log Out', 
          style: 'destructive', 
          onPress: () => {
            clearSession();
            router.replace('/(auth)/phone-entry');
          } 
        },
      ]);
    }
  };

  const [isSwitcherOpen, setIsSwitcherOpen] = useState(false);

  const handleSettings = () => {
    router.push('/(resident)/settings');
  };

  const handleSupport = () => {
    if (Platform.OS === 'web') {
      window.alert('Please email support@societyos.com for assistance.');
    } else {
      Alert.alert('Contact Support', 'Please email support@societyos.com for assistance.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <BackgroundPlants />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        
        {/* Profile Header */}
        <Animated.View entering={FadeInDown.springify()} style={styles.headerCard}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{(user?.name || 'U')[0]}</Text>
            </View>
            <TouchableOpacity style={styles.editBtn}>
              <Edit3 size={14} color={colors.white} />
            </TouchableOpacity>
          </View>
          <Text style={styles.nameText}>{user?.name || 'Resident'}</Text>
          <Text style={styles.phoneText}>{user?.phoneNumber}</Text>
        </Animated.View>

        {/* Current Flat Info */}
        <Animated.View entering={FadeInDown.delay(100).springify()} style={styles.section}>
          <Text style={styles.sectionTitle}>{t('current_flat')}</Text>
          <View style={styles.flatCard}>
            <View style={styles.flatIcon}>
              <Building2 size={24} color={colors.green[700]} />
            </View>
            <View style={styles.flatDetails}>
              <Text style={styles.flatName}>{activeFlat?.societyName || 'Loading...'}</Text>
              <Text style={styles.flatAddress}>{activeFlat?.blockName} • {activeFlat?.flatNumber}</Text>
              <Text style={styles.flatRole}>{activeFlat?.role?.toUpperCase()}</Text>
            </View>
          </View>
        </Animated.View>

        {/* Menu Options */}
        <Animated.View entering={FadeInDown.delay(200).springify()} style={styles.section}>
          <Text style={styles.sectionTitle}>{t('settings')}</Text>
          <View style={styles.menuCard}>
            
            <TouchableOpacity style={styles.menuItem} onPress={() => setIsSwitcherOpen(true)}>
              <View style={[styles.menuIcon, { backgroundColor: colors.info.light + '40' }]}>
                <Building2 size={20} color={colors.info.main} />
              </View>
              <Text style={styles.menuText}>{t('switch_flat')}</Text>
              <ChevronRight size={20} color={colors.gray[400]} />
            </TouchableOpacity>

            <View style={styles.divider} />

            <TouchableOpacity style={styles.menuItem} onPress={handleSettings}>
              <View style={[styles.menuIcon, { backgroundColor: colors.gray[100] }]}>
                <Settings size={20} color={colors.gray[700]} />
              </View>
              <Text style={styles.menuText}>{t('settings')}</Text>
              <ChevronRight size={20} color={colors.gray[400]} />
            </TouchableOpacity>

            <View style={styles.divider} />

            <TouchableOpacity style={styles.menuItem} onPress={handleSupport}>
              <View style={[styles.menuIcon, { backgroundColor: colors.warning.light + '40' }]}>
                <HelpCircle size={20} color={colors.warning.main} />
              </View>
              <Text style={styles.menuText}>{t('help_support')}</Text>
              <ChevronRight size={20} color={colors.gray[400]} />
            </TouchableOpacity>

          </View>
        </Animated.View>

        {/* Logout */}
        <Animated.View entering={FadeInDown.delay(300).springify()} style={{ marginTop: spacing.xl }}>
          <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
            <LogOut size={20} color={colors.error.main} />
            <Text style={styles.logoutText}>{t('logout')}</Text>
          </TouchableOpacity>
        </Animated.View>

      </ScrollView>

      {isSwitcherOpen && (
        <View style={styles.switcherOverlay}>
          <TouchableOpacity style={styles.switcherBackdrop} onPress={() => setIsSwitcherOpen(false)} />
          <Animated.View entering={FadeInDown.springify()} style={styles.switcherModal}>
            <Text style={styles.switcherTitle}>{t('switch_flat_society')}</Text>
            {user?.flats?.map((flat: any, idx: number) => (
              <TouchableOpacity 
                key={idx} 
                style={[styles.switcherItem, activeFlatId === flat.flatId && styles.switcherItemActive]}
                onPress={() => {
                  useResidentStore.getState().setActiveFlat(flat.flatId, flat.societyId);
                  setIsSwitcherOpen(false);
                }}
              >
                <View style={styles.switcherIcon}>
                  <Text style={styles.switcherIconText}>{flat.societyName.charAt(0)}</Text>
                </View>
                <View>
                  <Text style={[styles.switcherItemTitle, activeFlatId === flat.flatId && { color: colors.green[700] }]}>
                    {flat.flatNumber}
                  </Text>
                  <Text style={styles.switcherItemSubtitle}>{flat.societyName}</Text>
                </View>
              </TouchableOpacity>
            ))}
            
            <TouchableOpacity 
              style={[styles.switcherItem, { borderStyle: 'dashed', backgroundColor: colors.white }]}
              onPress={() => {
                setIsSwitcherOpen(false);
                router.push('/(auth)/society-select');
              }}
            >
              <View style={[styles.switcherIcon, { backgroundColor: colors.gray[100] }]}>
                <Text style={[styles.switcherIconText, { color: colors.gray[500], fontSize: 24 }]}>{t('_153')}</Text>
              </View>
              <View>
                <Text style={styles.switcherItemTitle}>{t('add_new_property')}</Text>
                <Text style={styles.switcherItemSubtitle}>{t('join_another_flat_or_society')}</Text>
              </View>
            </TouchableOpacity>

          </Animated.View>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.gray[50] },
  content: { padding: spacing.xl, paddingBottom: 100 },
  headerCard: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
    marginBottom: spacing.lg,
  },
  avatarContainer: { position: 'relative', marginBottom: spacing.md },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.green[100],
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: { ...typography.display, color: colors.green[700] },
  editBtn: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: colors.gray[900],
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.gray[50],
  },
  nameText: { ...typography.h2, color: colors.gray[900], marginBottom: 4 },
  phoneText: { ...typography.body, color: colors.gray[500] },
  section: { marginBottom: spacing.xl },
  sectionTitle: { ...typography.h3, color: colors.gray[900], marginBottom: spacing.md },
  flatCard: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.green[200],
    alignItems: 'center',
  },
  flatIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.green[50],
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  flatDetails: { flex: 1 },
  flatName: { ...typography.h3, color: colors.gray[900], marginBottom: 2 },
  flatAddress: { ...typography.body, color: colors.gray[600], marginBottom: 4 },
  flatRole: { ...typography.caption, color: colors.green[700], fontWeight: '700' },
  menuCard: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.gray[200],
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
  },
  menuIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  menuText: { ...typography.body, fontWeight: '500', color: colors.gray[800], flex: 1 },
  divider: { height: 1, backgroundColor: colors.gray[100], marginLeft: 60 },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.md,
    backgroundColor: colors.error.light + '20',
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.error.light,
    gap: spacing.sm,
  },
  logoutText: { ...typography.body, fontWeight: '600', color: colors.error.main },
  switcherOverlay: { ...StyleSheet.absoluteFillObject, zIndex: 100, justifyContent: 'flex-end' },
  switcherBackdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.5)' },
  switcherModal: { backgroundColor: colors.white, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: spacing.xl, paddingBottom: 40 },
  switcherTitle: { ...typography.h3, color: colors.gray[900], marginBottom: spacing.lg },
  switcherItem: { flexDirection: 'row', alignItems: 'center', padding: spacing.md, borderRadius: borderRadius.lg, marginBottom: spacing.sm, backgroundColor: colors.gray[50], borderWidth: 1, borderColor: colors.gray[200] },
  switcherItemActive: { backgroundColor: colors.green[50], borderColor: colors.green[200] },
  switcherIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.green[100], justifyContent: 'center', alignItems: 'center', marginRight: spacing.md },
  switcherIconText: { ...typography.h3, color: colors.green[700] },
  switcherItemTitle: { ...typography.body, fontWeight: '700', color: colors.gray[900] },
  switcherItemSubtitle: { ...typography.caption, color: colors.gray[500] },
});
