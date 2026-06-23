import { useTranslation } from 'react-i18next';
// @ts-nocheck
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity, Dimensions, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { Bell, CreditCard, Wrench, FileText, Calendar, Sparkles, ChevronRight, LogOut, CheckCircle2, Shield, UserCheck, Megaphone, Camera } from 'lucide-react-native';
import { colors, spacing, typography, borderRadius, shadows } from '@societyos/ui-tokens';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { apiClient } from '../../../lib/api-client';
import { useResidentStore } from '../../../store/resident-store';
import { BackgroundPlants } from '../../../components/ui/BackgroundPlants';

const { width } = Dimensions.get('window');
const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

export default function HomeScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [userName, setUserName] = useState('Resident');
  const [flatText, setFlatText] = useState('Select Flat');
  const [isPending, setIsPending] = useState(false);
  const [hasFlat, setHasFlat] = useState(false);
  const [isSwitcherOpen, setIsSwitcherOpen] = useState(false);
  
  // Smart Card data
  const [invoices, setInvoices] = useState<any[]>([]);
  const [activePasses, setActivePasses] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [aiGreeting, setAiGreeting] = useState('');

  const session = useResidentStore(state => state);
  const { setActiveFlat, clearSession } = useResidentStore();

  const handleLogout = async () => {
    clearSession();
    router.replace('/(auth)/phone-entry');
  };

  useEffect(() => {
    async function loadData() {
      try {
        const { data } = await apiClient.get('/users/me');
        let hasFlat = false;
        if (data.success) {
          setUserName(data.data.name || 'Resident');
          
          if (data.data.flats?.length > 0) {
            const targetFlat = data.data.flats.find((f: any) => f.flatId === session.activeFlatId) || data.data.flats[0];
            setActiveFlat(targetFlat.flatId, targetFlat.societyId);
            useResidentStore.getState().setSession({
              ...useResidentStore.getState(),
              availableFlats: data.data.flats,
            } as any);
            hasFlat = true;
            setIsPending(targetFlat.status === 'pending');
            setFlatText(`${targetFlat.societyName} • ${targetFlat.flatNumber}`);
          }
        }

        if (hasFlat && !isPending && session.activeSocietyId) {
          // Fetch smart card data
          apiClient.get('/billing/invoices/pending').then(res => setInvoices(res.data?.data || []));
          apiClient.get('/visitors/passes/active').then(res => setActivePasses(res.data?.data || []));
          apiClient.get('/amenities/bookings/mine').then(res => setBookings(res.data?.data || []));
          
          // Fetch AI Dashboard Greeting
          apiClient.post('/ai/dashboard-greeting', { userName: data.data.name || 'Resident' })
            .then(res => {
              if (res.data?.success) {
                setAiGreeting(res.data.data);
              }
            });
        }
      } catch (err) {
        console.error('Failed to load profile data', err);
      }
    }
    loadData();
  }, [session.activeFlatId]);

  const overdueInvoices = invoices.filter(i => i.status === 'overdue' || i.status === 'pending');
  const upcomingBooking = bookings.find(b => b.status === 'confirmed' && new Date(b.slotEnd).getTime() > Date.now());

  return (
    <SafeAreaView style={styles.container}>
      <BackgroundPlants />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <LinearGradient
          colors={['#064E3B', '#022C22']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.headerGradient, { paddingTop: Math.max(insets.top, 20) }]}
        >
          <SafeAreaView>
            <View style={styles.headerTop}>
              <View>
                <Text style={styles.greeting}>{t('good_morning')}</Text>
                <Text style={styles.userName}>{userName}</Text>
                <TouchableOpacity style={styles.flatTag} onPress={() => setIsSwitcherOpen(true)}>
                  <Text style={styles.flatTagText}>{flatText}</Text>
                  <ChevronRight size={14} color={colors.green[100]} style={{ marginLeft: 4, transform: [{ rotate: '90deg' }] }} />
                </TouchableOpacity>
              </View>
              <View style={{ flexDirection: 'row', gap: 12 }}>
                <TouchableOpacity style={styles.bellButton} onPress={() => router.push('/(resident)/notices')}>
                  <Bell color={colors.white} size={22} strokeWidth={2.5} />
                  <View style={styles.badge} />
                </TouchableOpacity>
              </View>
            </View>
          </SafeAreaView>
        </LinearGradient>

        <View style={styles.innerContent}>
          {isPending ? (
            <View style={styles.pendingCard}>
              <Text style={styles.pendingTitle}>{t('pending_approval')}</Text>
              <Text style={styles.pendingDesc}>
                Your request to join {flatText} is currently pending approval.
              </Text>
            </View>
          ) : (
            <>
              {/* Dynamic Smart Cards */}
              <View style={styles.smartCardsArea}>
                {overdueInvoices.length > 0 && (
                  <Animated.View entering={FadeInDown.delay(100).springify()} style={styles.smartCard}>
                    <View style={[styles.smartCardIcon, { backgroundColor: colors.error.light + '20' }]}>
                      <CreditCard size={20} color={colors.error.main} />
                    </View>
                    <View style={styles.smartCardText}>
                      <Text style={styles.smartCardTitle}>{t('dues_pending')}</Text>
                      <Text style={styles.smartCardSub}>₹{overdueInvoices[0].totalDue} due</Text>
                    </View>
                    <TouchableOpacity style={styles.smartCardBtn} onPress={() => router.push('/payments')}>
                      <Text style={styles.smartCardBtnText}>{t('pay')}</Text>
                    </TouchableOpacity>
                  </Animated.View>
                )}

                {activePasses.length > 0 && (
                  <Animated.View entering={FadeInDown.delay(150).springify()} style={styles.smartCard}>
                    <View style={[styles.smartCardIcon, { backgroundColor: colors.info.light + '20' }]}>
                      <UserCheck size={20} color={colors.info.main} />
                    </View>
                    <View style={styles.smartCardText}>
                      <Text style={styles.smartCardTitle}>{t('active_visitor')}</Text>
                      <Text style={styles.smartCardSub}>{activePasses[0].visitorName}</Text>
                    </View>
                    <View style={[styles.smartCardBtn, { backgroundColor: colors.info.main }]}>
                      <Text style={styles.smartCardBtnText}>{activePasses[0].entryCode}</Text>
                    </View>
                  </Animated.View>
                )}

                {upcomingBooking && (
                  <Animated.View entering={FadeInDown.delay(200).springify()} style={styles.smartCard}>
                    <View style={[styles.smartCardIcon, { backgroundColor: colors.green[50] }]}>
                      <Calendar size={20} color={colors.green[700]} />
                    </View>
                    <View style={styles.smartCardText}>
                      <Text style={styles.smartCardTitle}>{upcomingBooking.amenity?.name}</Text>
                      <Text style={styles.smartCardSub}>{new Date(upcomingBooking.slotStart).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text>
                    </View>
                  </Animated.View>
                )}
              </View>

              {/* AI Assistant Card */}
              <AnimatedTouchable 
                entering={FadeInUp.delay(300).springify()} 
                style={styles.aiCardContainer}
                activeOpacity={0.9}
                onPress={() => router.push('/(resident)/(tabs)/assistant' as any)}
              >
                <LinearGradient
                  colors={['#065F46', '#064E3B']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.aiCard}
                >
                  <View style={styles.aiContent}>
                    <View style={styles.aiIconBg}>
                      <Sparkles size={20} color="#4ADE80" strokeWidth={2.5} />
                    </View>
                    <View style={styles.aiTextContainer}>
                      <Text style={styles.aiTitle}>{t('habita_assistant', { defaultValue: 'Habita Assistant' })}</Text>
                      {aiGreeting ? (
                        <Text style={styles.aiSubtitle} numberOfLines={3}>{aiGreeting}</Text>
                      ) : (
                        <Text style={styles.aiSubtitle}>{t('ask_a_question_or_raise_a_requ')}</Text>
                      )}
                    </View>
                    <ChevronRight size={20} color="rgba(255,255,255,0.3)" />
                  </View>
                </LinearGradient>
              </AnimatedTouchable>

              <Text style={styles.sectionTitle}>{t('quick_actions')}</Text>
              <View style={styles.quickActionBar}>
                <TouchableOpacity style={styles.quickActionItem} onPress={() => router.push('/complaints')}>
                  <View style={styles.quickActionIconBg}>
                    <Wrench size={20} color={colors.green[700]} />
                  </View>
                  <Text style={styles.quickActionLabel}>{t('helpdesk')}</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.quickActionItem} onPress={() => router.push('/visitors')}>
                  <View style={styles.quickActionIconBg}>
                    <UserCheck size={20} color={colors.green[700]} />
                  </View>
                  <Text style={styles.quickActionLabel}>{t('visitors')}</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.quickActionItem} onPress={() => router.push('/amenities')}>
                  <View style={styles.quickActionIconBg}>
                    <Calendar size={20} color={colors.green[700]} />
                  </View>
                  <Text style={styles.quickActionLabel}>{t('amenities')}</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.quickActionItem} onPress={() => router.push('/security')}>
                  <View style={[styles.quickActionIconBg, { backgroundColor: colors.error.light + '20', borderColor: colors.error.light }]}>
                    <Shield size={20} color={colors.error.main} />
                  </View>
                  <Text style={styles.quickActionLabel}>{t('sos')}</Text>
                </TouchableOpacity>

              </View>

              <View style={styles.recentActivityHeader}>
                <Text style={styles.sectionTitle}>{t('highlights', { defaultValue: 'Highlights' })}</Text>
                <TouchableOpacity onPress={() => router.push('/(resident)/photos')}>
                  <Text style={styles.viewAllText}>{t('view_gallery', { defaultValue: 'View Gallery' })}</Text>
                </TouchableOpacity>
              </View>

              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: spacing.xl, marginHorizontal: -spacing.xl, paddingHorizontal: spacing.xl }}>
                <TouchableOpacity onPress={() => router.push('/(resident)/photos')} style={{ width: 140, height: 180, borderRadius: borderRadius.lg, backgroundColor: colors.gray[200], overflow: 'hidden', marginRight: spacing.md }}>
                  <LinearGradient colors={['transparent', 'rgba(0,0,0,0.8)']} style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '50%', justifyContent: 'flex-end', padding: spacing.sm }}>
                    <Text style={{ color: 'white', fontWeight: 'bold' }}>Diwali 2026</Text>
                    <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 12 }}>12 photos</Text>
                  </LinearGradient>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => router.push('/(resident)/photos')} style={{ width: 140, height: 180, borderRadius: borderRadius.lg, backgroundColor: colors.gray[200], overflow: 'hidden', marginRight: spacing.md }}>
                  <LinearGradient colors={['transparent', 'rgba(0,0,0,0.8)']} style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '50%', justifyContent: 'flex-end', padding: spacing.sm }}>
                    <Text style={{ color: 'white', fontWeight: 'bold' }}>Holi Celebration</Text>
                    <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 12 }}>8 photos</Text>
                  </LinearGradient>
                </TouchableOpacity>
                <View style={{ width: spacing.xl }} />
              </ScrollView>

              <View style={styles.recentActivityHeader}>
                <Text style={styles.sectionTitle}>{t('notice_board')}</Text>
                <TouchableOpacity onPress={() => router.push('/(resident)/notices')}>
                  <Text style={styles.viewAllText}>{t('view_all')}</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.noticeCard}>
                <View style={styles.noticeIconBg}>
                  <Megaphone size={20} color={colors.info.main} />
                </View>
                <View style={styles.noticeContent}>
                  <Text style={styles.noticeTitle}>{t('annual_general_meeting')}</Text>
                  <Text style={styles.noticeDate}>{t('tomorrow_10_00_am')}</Text>
                </View>
              </View>

              <View style={styles.noticeCard}>
                <View style={[styles.noticeIconBg, { backgroundColor: colors.warning.light + '40' }]}>
                  <Wrench size={20} color={colors.warning.main} />
                </View>
                <View style={styles.noticeContent}>
                  <Text style={styles.noticeTitle}>{t('water_supply_maintenance')}</Text>
                  <Text style={styles.noticeDate}>{t('today_2_00_pm_5_00_pm')}</Text>
                </View>
              </View>
            </>
          )}
        </View>
      </ScrollView>

      {isSwitcherOpen && (
        <View style={styles.switcherOverlay}>
          <TouchableOpacity style={styles.switcherBackdrop} onPress={() => setIsSwitcherOpen(false)} />
          <Animated.View entering={FadeInDown.springify()} style={styles.switcherModal}>
            <Text style={styles.switcherTitle}>{t('switch_flat_society')}</Text>
            {session.availableFlats.map((flat, idx) => (
              <TouchableOpacity 
                key={idx} 
                style={[styles.switcherItem, session.activeFlatId === flat.flatId && styles.switcherItemActive]}
                onPress={() => {
                  setActiveFlat(flat.flatId, flat.societyId);
                  setIsSwitcherOpen(false);
                }}
              >
                <View style={styles.switcherIcon}>
                  <Text style={styles.switcherIconText}>{flat.societyName.charAt(0)}</Text>
                </View>
                <View>
                  <Text style={[styles.switcherItemTitle, session.activeFlatId === flat.flatId && { color: colors.green[700] }]}>
                    {flat.flatNumber}
                  </Text>
                  <Text style={styles.switcherItemSubtitle}>{flat.societyName}</Text>
                </View>
                {session.activeFlatId === flat.flatId && (
                  <CheckCircle2 size={20} color={colors.green[600]} style={{ marginLeft: 'auto' }} />
                )}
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
  container: { flex: 1, backgroundColor: colors.white },
  headerGradient: { paddingBottom: 60, paddingHorizontal: spacing.xl },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginTop: spacing.xl },
  greeting: { ...typography.caption, color: 'rgba(255,255,255,0.7)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 },
  userName: { ...typography.display, fontSize: 28, color: colors.white, marginBottom: spacing.xs },
  flatTag: { backgroundColor: 'rgba(255,255,255,0.15)', paddingHorizontal: spacing.sm, paddingVertical: 4, borderRadius: 6, alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center' },
  flatTagText: { ...typography.caption, color: 'rgba(255,255,255,0.95)', fontWeight: '600' },
  bellButton: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.1)', justifyContent: 'center', alignItems: 'center' },
  badge: { position: 'absolute', top: 10, right: 12, width: 8, height: 8, borderRadius: 4, backgroundColor: '#10B981' },
  scrollContent: { paddingBottom: 100 },
  innerContent: { paddingHorizontal: spacing.xl },
  smartCardsArea: { marginTop: -40, marginBottom: spacing.xl, zIndex: 2, gap: spacing.md },
  smartCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.white, padding: spacing.md, borderRadius: borderRadius.lg, ...shadows.md, borderWidth: 1, borderColor: colors.gray[100] },
  smartCardIcon: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginRight: spacing.md },
  smartCardText: { flex: 1 },
  smartCardTitle: { ...typography.body, fontWeight: '700', color: colors.gray[900] },
  smartCardSub: { ...typography.caption, color: colors.gray[500] },
  smartCardBtn: { backgroundColor: colors.green[700], paddingHorizontal: 16, paddingVertical: 8, borderRadius: borderRadius.md },
  smartCardBtnText: { ...typography.caption, color: colors.white, fontWeight: '700' },
  aiCardContainer: { marginBottom: spacing.xl, shadowColor: '#064E3B', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.2, shadowRadius: 20, elevation: 5 },
  aiCard: { borderRadius: 20, padding: spacing.lg, borderWidth: 1, borderColor: 'rgba(74,222,128,0.3)' },
  aiContent: { flexDirection: 'row', alignItems: 'center' },
  aiIconBg: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(74,222,128,0.15)', justifyContent: 'center', alignItems: 'center', marginRight: spacing.md },
  aiTextContainer: { flex: 1 },
  aiTitle: { ...typography.h3, color: colors.white, marginBottom: 2 },
  aiSubtitle: { ...typography.caption, color: 'rgba(255,255,255,0.7)' },
  sectionTitle: { ...typography.h3, color: colors.gray[900], marginBottom: spacing.lg },
  quickActionBar: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'flex-start', marginBottom: spacing.xl },
  quickActionItem: { alignItems: 'center', width: '22%', marginBottom: spacing.sm },
  quickActionIconBg: { width: 56, height: 56, borderRadius: 28, backgroundColor: colors.green[50], justifyContent: 'center', alignItems: 'center', marginBottom: 8, borderWidth: 1, borderColor: colors.green[100] },
  quickActionLabel: { ...typography.caption, fontWeight: '600', color: colors.gray[800], textAlign: 'center' },
  pendingCard: { alignItems: 'center', padding: spacing.xl, marginTop: spacing.xl, backgroundColor: colors.white, borderRadius: 20, borderWidth: 1, borderColor: colors.gray[200] },
  pendingTitle: { fontSize: 20, fontWeight: 'bold', color: colors.gray[900], marginBottom: spacing.xs },
  pendingDesc: { textAlign: 'center', color: colors.gray[600], lineHeight: 22 },
  switcherOverlay: { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, zIndex: 100, justifyContent: 'flex-end' },
  switcherBackdrop: { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, backgroundColor: 'rgba(0,0,0,0.5)' },
  switcherModal: { backgroundColor: colors.white, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: spacing.xl, paddingBottom: 40 },
  switcherTitle: { ...typography.h3, color: colors.gray[900], marginBottom: spacing.lg },
  switcherItem: { flexDirection: 'row', alignItems: 'center', padding: spacing.md, borderRadius: borderRadius.lg, marginBottom: spacing.sm, backgroundColor: colors.gray[50], borderWidth: 1, borderColor: colors.gray[200] },
  switcherItemActive: { backgroundColor: colors.green[50], borderColor: colors.green[200] },
  switcherIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.green[100], justifyContent: 'center', alignItems: 'center', marginRight: spacing.md },
  switcherIconText: { ...typography.h3, color: colors.green[700] },
  switcherItemTitle: { ...typography.body, fontWeight: '700', color: colors.gray[900] },
  switcherItemSubtitle: { ...typography.caption, color: colors.gray[500] },
  recentActivityHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.md },
  viewAllText: { ...typography.caption, color: colors.green[700], fontWeight: '600' },
  noticeCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.white, padding: spacing.md, borderRadius: borderRadius.lg, marginBottom: spacing.md, borderWidth: 1, borderColor: colors.gray[200] },
  noticeIconBg: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.info.light + '40', justifyContent: 'center', alignItems: 'center', marginRight: spacing.md },
  noticeContent: { flex: 1 },
  noticeTitle: { ...typography.body, fontWeight: '600', color: colors.gray[900], marginBottom: 2 },
  noticeDate: { ...typography.caption, color: colors.gray[500] },
});
