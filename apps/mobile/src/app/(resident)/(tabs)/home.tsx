// @ts-nocheck
// Suppress React 19 vs Lucide type mismatch errors
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity, Dimensions, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown, FadeInUp, useSharedValue, useAnimatedStyle, withSpring, withTiming } from 'react-native-reanimated';
import { Bell, CreditCard, Wrench, FileText, Calendar, Sparkles, ChevronRight, Activity, LogOut, Cloud, Wind, CheckCircle2, Star } from 'lucide-react-native';
import { colors, spacing, typography, borderRadius, shadows } from '@societyos/ui-tokens';
import { useRouter } from 'expo-router';
import { apiClient } from '../../../lib/api-client';
import { useResidentStore } from '../../../store/resident-store';

const { width } = Dimensions.get('window');

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

const ActionCard = ({ title, icon: Icon, delay, onPress }: any) => {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }]
  }));

  return (
    <AnimatedTouchable
      entering={FadeInDown.delay(delay).springify()}
      style={[styles.actionCard, animatedStyle]}
      onPressIn={() => { scale.value = withSpring(0.96); }}
      onPressOut={() => { scale.value = withSpring(1); }}
      onPress={onPress}
      activeOpacity={1}
    >
      <View style={styles.iconWrapper}>
        <Icon size={22} color={colors.green[900]} strokeWidth={2.5} />
      </View>
      <Text style={styles.actionTitle}>{title}</Text>
    </AnimatedTouchable>
  );
};

const QuickPoll = () => {
  const [hasVoted, setHasVoted] = useState(false);
  const [votedOption, setVotedOption] = useState<string | null>(null);

  const handleVote = (option: string) => {
    setVotedOption(option);
    setHasVoted(true);
  };

  return (
    <Animated.View entering={FadeInDown.delay(400).springify()} style={styles.pollCard}>
      <Text style={styles.pollTitle}>Quick Poll</Text>
      <Text style={styles.pollQuestion}>Should we upgrade the Gym Equipment this quarter?</Text>
      
      {!hasVoted ? (
        <View style={styles.pollOptions}>
          <TouchableOpacity style={styles.pollButton} onPress={() => handleVote('yes')}>
            <Text style={styles.pollButtonText}>Yes, definitely!</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.pollButton, styles.pollButtonSecondary]} onPress={() => handleVote('no')}>
            <Text style={[styles.pollButtonText, { color: colors.gray[700] }]}>No, it's fine.</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.pollResults}>
          <View style={styles.pollResultRow}>
            <Text style={styles.pollResultText}>Yes (76%)</Text>
            <View style={styles.pollBarBg}>
              <View style={[styles.pollBarFill, { width: '76%', backgroundColor: colors.green[500] }]} />
            </View>
          </View>
          <View style={styles.pollResultRow}>
            <Text style={styles.pollResultText}>No (24%)</Text>
            <View style={styles.pollBarBg}>
              <View style={[styles.pollBarFill, { width: '24%', backgroundColor: colors.gray[300] }]} />
            </View>
          </View>
          <Text style={styles.pollThanks}><CheckCircle2 size={14} color={colors.green[600]} /> Thanks for voting!</Text>
        </View>
      )}
    </Animated.View>
  );
};

const CommunityHighlights = () => {
  const highlights = [
    { id: 1, title: 'Summer Festival', date: 'Aug 15', desc: 'Join us for food & games at the clubhouse.', color: '#064E3B' },
    { id: 2, title: 'Yoga Class', date: 'Every Sat', desc: 'Morning yoga by the pool. All levels welcome.', color: '#047857' },
    { id: 3, title: 'Fire Drill', date: 'Next Mon', desc: 'Mandatory fire safety drill at 10 AM.', color: '#B91C1C' },
  ];

  return (
    <View style={styles.highlightsContainer}>
      <View style={[styles.sectionHeader, { paddingHorizontal: spacing.xl }]}>
        <Text style={styles.sectionTitle}>Community Highlights</Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.highlightsScroll}>
        {highlights.map((item, index) => (
          <AnimatedTouchable
            key={item.id}
            entering={FadeInDown.delay(500 + index * 100).springify()}
            style={[styles.highlightCard, { backgroundColor: item.color }]}
          >
            <Text style={styles.highlightDate}>{item.date}</Text>
            <Text style={styles.highlightTitle}>{item.title}</Text>
            <Text style={styles.highlightDesc}>{item.desc}</Text>
          </AnimatedTouchable>
        ))}
      </ScrollView>
    </View>
  );
}

export default function HomeScreen() {
  const router = useRouter();
  const [userName, setUserName] = useState('Resident');
  const [flatText, setFlatText] = useState('Select Flat');
  const [isPending, setIsPending] = useState(false);
  const [hasFlat, setHasFlat] = useState(false);
  const [isSwitcherOpen, setIsSwitcherOpen] = useState(false);
  const [feed, setFeed] = useState<any[]>([]);
  const session = useResidentStore(state => state);
  const { setActiveFlat } = useResidentStore();

  const handleLogout = async () => {
    if (Platform.OS === 'web') {
      localStorage.removeItem('auth_token');
    } else {
      const SecureStore = require('expo-secure-store');
      await SecureStore.deleteItemAsync('auth_token');
    }
    router.replace('/(auth)/phone-entry');
  };

  useEffect(() => {
    async function loadData() {
      try {
        // Fetch profile
        const { data } = await apiClient.get('/users/me');
        let hasFlat = false;
        if (data.success) {
          setUserName(data.data.name || 'Resident');
          
          if (data.data.flats?.length > 0) {
            // Find current active flat or fallback to first
            const targetFlat = data.data.flats.find((f: any) => f.flatId === session.activeFlatId) || data.data.flats[0];
            setActiveFlat(targetFlat.flatId, targetFlat.societyId);
            hasFlat = true;
            setIsPending(targetFlat.status === 'pending');
            
            setFlatText(`${targetFlat.societyName} • ${targetFlat.flatNumber}`);
          }
        }

        // Fetch feed only if user has an active flat/society AND is not pending
        if (hasFlat && !isPending && session.activeSocietyId) {
          const feedRes = await apiClient.get('/community/feed');
          if (feedRes.data?.success) {
            setFeed(feedRes.data.data);
          }
        } else {
          setFeed([]);
        }
      } catch (err) {
        console.error('Failed to load profile or feed data', err);
      }
    }
    loadData();
  }, [session.activeFlatId]);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Dark Forest Green Header */}
        <LinearGradient
          colors={['#064E3B', '#022C22']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.headerGradient}
        >
          <SafeAreaView>
            <View style={styles.headerTop}>
              <View>
                <Text style={styles.greeting}>Good Morning,</Text>
                <Text style={styles.userName}>{userName}</Text>
                <TouchableOpacity style={styles.flatTag} onPress={() => setIsSwitcherOpen(true)}>
                  <Text style={styles.flatTagText}>{flatText}</Text>
                  <ChevronRight size={14} color={colors.green[100]} style={{ marginLeft: 4, transform: [{ rotate: '90deg' }] }} />
                </TouchableOpacity>
              </View>
              <View style={{ flexDirection: 'row', gap: 12 }}>
                <TouchableOpacity style={styles.bellButton}>
                  <Bell color={colors.white} size={22} strokeWidth={2.5} />
                  <View style={styles.badge} />
                </TouchableOpacity>
                <TouchableOpacity style={styles.bellButton} onPress={handleLogout}>
                  <LogOut color={colors.white} size={22} strokeWidth={2.5} />
                </TouchableOpacity>
              </View>
            </View>

            {/* Smart Cards / Alerts Area (Replaces Weather Widget) */}
            {!isPending && hasFlat && (
              <Animated.View entering={FadeInDown.delay(200).springify()} style={styles.smartCardContainer}>
                <View style={styles.smartCard}>
                  <View style={[styles.smartCardIcon, { backgroundColor: 'rgba(239, 68, 68, 0.2)' }]}>
                    <CreditCard size={20} color="#EF4444" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.smartCardTitle}>Overdue Maintenance</Text>
                    <Text style={styles.smartCardSubtitle}>₹2,500 due for {flatText}</Text>
                  </View>
                  <TouchableOpacity style={styles.smartCardButton} onPress={() => router.push('/payments')}>
                    <Text style={styles.smartCardButtonText}>Pay Now</Text>
                  </TouchableOpacity>
                </View>
              </Animated.View>
            )}
          </SafeAreaView>
        </LinearGradient>



          <View style={styles.innerContent}>
          {isPending ? (
            <View style={{ alignItems: 'center', padding: spacing.xl, marginTop: spacing.xl, backgroundColor: colors.white, borderRadius: 20, borderWidth: 1, borderColor: colors.gray[200] }}>
              <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: colors.green[50], justifyContent: 'center', alignItems: 'center', marginBottom: spacing.md }}>
                <Activity size={32} color={colors.green[600]} />
              </View>
              <Text style={{ fontSize: 20, fontWeight: 'bold', color: colors.gray[900], marginBottom: spacing.xs }}>Pending Approval</Text>
              <Text style={{ textAlign: 'center', color: colors.gray[600], lineHeight: 22 }}>
                Your request to join {flatText} is currently pending approval from the society administrator. You will be notified once approved.
              </Text>
            </View>
          ) : (
            <>
              {/* AI Assistant Card - Glowing/Premium */}
              <AnimatedTouchable 
            entering={FadeInUp.delay(100).springify()} 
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
                  <Text style={styles.aiTitle}>SocietyOS Assistant</Text>
                  <Text style={styles.aiSubtitle}>Ask a question or raise a request</Text>
                </View>
                <ChevronRight size={20} color="rgba(255,255,255,0.3)" />
              </View>
            </LinearGradient>
          </AnimatedTouchable>

          {/* Quick Actions Bar (Horizontal) */}
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false} 
            contentContainerStyle={styles.quickActionBar}
          >
            <TouchableOpacity style={styles.quickActionItem} onPress={() => router.push('/payments')}>
              <View style={styles.quickActionIconBg}>
                <CreditCard size={20} color={colors.green[700]} />
              </View>
              <Text style={styles.quickActionLabel}>Pay Dues</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.quickActionItem} onPress={() => router.push('/complaints')}>
              <View style={styles.quickActionIconBg}>
                <Wrench size={20} color={colors.green[700]} />
              </View>
              <Text style={styles.quickActionLabel}>Complaints</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.quickActionItem} onPress={() => router.push('/notices')}>
              <View style={styles.quickActionIconBg}>
                <FileText size={20} color={colors.green[700]} />
              </View>
              <Text style={styles.quickActionLabel}>Notices</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.quickActionItem} onPress={() => router.push('/(resident)/amenities' as any)}>
              <View style={styles.quickActionIconBg}>
                <Calendar size={20} color={colors.green[700]} />
              </View>
              <Text style={styles.quickActionLabel}>Amenities</Text>
            </TouchableOpacity>
          </ScrollView>

          {/* Community Feed */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Community Feed</Text>
          </View>
          
          {feed.length === 0 && (
            <Text style={styles.emptyFeedText}>No posts yet. Start the conversation!</Text>
          )}

          {feed.map((item, index) => (
            <Animated.View key={item.id} entering={FadeInUp.delay(150 + index * 50).springify()} style={styles.feedCard}>
              <View style={styles.feedHeader}>
                {item.type === 'notice' ? (
                  <View style={[styles.avatar, { backgroundColor: colors.red[100] }]}>
                    <FileText size={20} color={colors.red[600]} />
                  </View>
                ) : (
                  <View style={[styles.avatar, { backgroundColor: colors.green[100] }]}>
                    <Text style={styles.avatarText}>{item.author?.name?.charAt(0) || 'U'}</Text>
                  </View>
                )}
                <View style={{ flex: 1 }}>
                  <View style={styles.feedHeaderRow}>
                    <Text style={styles.feedAuthorName}>
                      {item.type === 'notice' ? 'Society Management' : item.author?.name}
                    </Text>
                    {item.type === 'notice' && (
                      <View style={styles.officialBadge}>
                        <CheckCircle2 size={10} color={colors.white} />
                        <Text style={styles.officialBadgeText}>Official</Text>
                      </View>
                    )}
                  </View>
                  <Text style={styles.feedTimestamp}>
                    {new Date(item.createdAt).toLocaleDateString()}
                  </Text>
                </View>
              </View>
              
              <Text style={styles.feedContent}>
                {item.type === 'notice' ? item.title : item.content}
              </Text>
              
              {item.type === 'post' && item.category && (
                <View style={styles.categoryBadge}>
                  <Text style={styles.categoryBadgeText}>{item.category.toUpperCase()}</Text>
                </View>
              )}

              {item.type === 'post' && (
                <View style={styles.feedActions}>
                  <TouchableOpacity style={styles.feedActionButton}>
                    <Star size={18} color={colors.gray[500]} />
                    <Text style={styles.feedActionText}>Like</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.feedActionButton}>
                    <Activity size={18} color={colors.gray[500]} />
                    <Text style={styles.feedActionText}>{item._count?.comments || 0} Comments</Text>
                  </TouchableOpacity>
                </View>
              )}
            </Animated.View>
          ))}
          
            </>
          )}

        </View>
      </ScrollView>

      {/* Floating Action Button (FAB) for New Post */}
      {!isPending && (
        <AnimatedTouchable 
          entering={FadeInUp.delay(500).springify()}
          style={styles.fab}
          onPress={() => alert('New Community Post UI coming soon!')}
        >
          <Text style={styles.fabIcon}>+</Text>
        </AnimatedTouchable>
      )}

      {/* Flat Switcher Modal (Overlay) */}
      {isSwitcherOpen && (
        <View style={styles.switcherOverlay}>
          <TouchableOpacity style={styles.switcherBackdrop} onPress={() => setIsSwitcherOpen(false)} />
          <Animated.View entering={FadeInDown.springify()} style={styles.switcherModal}>
            <Text style={styles.switcherTitle}>Switch Flat/Society</Text>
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
          </Animated.View>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF', // Bright white background
  },
  headerGradient: {
    paddingBottom: 60, // Extra space for overlapping card
    paddingHorizontal: spacing.xl,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginTop: spacing.xl,
  },
  greeting: {
    ...typography.caption,
    color: 'rgba(255,255,255,0.7)',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 4,
  },
  userName: {
    ...typography.display,
    fontSize: 28,
    color: colors.white,
    marginBottom: spacing.xs,
  },
  flatTag: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  flatTagText: {
    ...typography.caption,
    color: 'rgba(255,255,255,0.95)',
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  bellButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  badge: {
    position: 'absolute',
    top: 10,
    right: 12,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#10B981',
  },
  weatherWidget: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    alignSelf: 'flex-start',
    marginTop: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)'
  },
  weatherItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6
  },
  weatherText: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 13,
    fontWeight: '500'
  },
  weatherDivider: {
    width: 1,
    height: 12,
    backgroundColor: 'rgba(255,255,255,0.2)',
    marginHorizontal: 10
  },
  scrollContent: {
    paddingBottom: 100,
  },
  innerContent: {
    paddingHorizontal: spacing.xl,
  },
  aiCardContainer: {
    marginTop: -40,
    marginBottom: spacing.xl,
    zIndex: 2,
    shadowColor: '#064E3B',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 5,
  },
  aiCard: {
    borderRadius: 20,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: 'rgba(74,222,128,0.3)',
  },
  aiContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  aiIconBg: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(74,222,128,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  aiTextContainer: {
    flex: 1,
  },
  aiTitle: {
    ...typography.h3,
    color: colors.white,
    marginBottom: 2,
  },
  aiSubtitle: {
    ...typography.caption,
    color: 'rgba(255,255,255,0.7)',
  },
  sectionHeader: {
    marginBottom: spacing.md,
    marginTop: spacing.sm,
  },
  sectionTitle: {
    ...typography.body,
    fontWeight: '700',
    color: colors.gray[900],
    letterSpacing: -0.5,
  },
  actionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    justifyContent: 'space-between',
    marginBottom: spacing.xl,
  },
  actionCard: {
    width: (width - spacing.xl * 2 - spacing.md) / 2,
    backgroundColor: colors.white,
    padding: spacing.lg,
    borderRadius: 20,
    shadowColor: colors.gray[400],
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 2,
    borderWidth: 1,
    borderColor: colors.gray[100]
  },
  iconWrapper: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#ECFDF5', // Light green bg
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  actionTitle: {
    ...typography.body,
    fontWeight: '600',
    color: colors.gray[900],
  },
  pollCard: {
    backgroundColor: colors.white,
    padding: spacing.lg,
    borderRadius: 20,
    shadowColor: colors.gray[400],
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 2,
    borderWidth: 1,
    borderColor: colors.gray[100],
    marginBottom: spacing.xl
  },
  pollTitle: {
    ...typography.caption,
    color: colors.green[700],
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 4
  },
  pollQuestion: {
    ...typography.h3,
    color: colors.gray[900],
    marginBottom: 16
  },
  pollOptions: {
    flexDirection: 'row',
    gap: 12
  },
  pollButton: {
    flex: 1,
    backgroundColor: colors.green[600],
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center'
  },
  pollButtonSecondary: {
    backgroundColor: colors.gray[100],
  },
  pollButtonText: {
    color: colors.white,
    fontWeight: '600',
    fontSize: 15
  },
  pollResults: {
    gap: 12
  },
  pollResultRow: {
    gap: 6
  },
  pollResultText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.gray[700]
  },
  pollBarBg: {
    height: 8,
    backgroundColor: colors.gray[100],
    borderRadius: 4,
    overflow: 'hidden'
  },
  pollBarFill: {
    height: '100%',
    borderRadius: 4
  },
  pollThanks: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    color: colors.green[700],
    fontWeight: '600',
    fontSize: 13,
    marginTop: 8
  },
  highlightsContainer: {
    marginTop: spacing.md,
    marginBottom: spacing.sm
  },
  highlightsScroll: {
    paddingHorizontal: spacing.xl,
    gap: 16,
    paddingBottom: 20
  },
  highlightCard: {
    width: width * 0.7,
    padding: spacing.lg,
    borderRadius: 20,
    shadowColor: colors.gray[900],
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 4,
  },
  highlightDate: {
    color: 'rgba(255,255,255,0.8)',
    fontWeight: '600',
    fontSize: 13,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5
  },
  highlightTitle: {
    color: colors.white,
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 4
  },
  highlightDesc: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 14,
    lineHeight: 20
  },
  updateCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    padding: spacing.md,
    borderRadius: 20,
    shadowColor: colors.gray[400],
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 2,
    borderWidth: 1,
    borderColor: colors.gray[100]
  },
  updateIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#ECFDF5',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  updateContent: {
    flex: 1,
  },
  updateTitle: {
    ...typography.body,
    fontWeight: '700',
    color: colors.gray[900],
    marginBottom: 2,
  },
  updateDesc: {
    ...typography.caption,
    color: colors.gray[500],
  },
  // --- Quick Action Bar ---
  quickActionBar: {
    paddingHorizontal: spacing.sm,
    marginBottom: spacing.xl,
    gap: spacing.lg,
  },
  quickActionItem: {
    alignItems: 'center',
    width: 70,
  },
  quickActionIconBg: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.green[50],
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    borderWidth: 1,
    borderColor: colors.green[100],
  },
  quickActionLabel: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.gray[800],
    textAlign: 'center',
  },
  // --- Feed ---
  emptyFeedText: {
    ...typography.body,
    color: colors.gray[500],
    textAlign: 'center',
    marginTop: spacing.xl,
    marginBottom: spacing.xl,
  },
  feedCard: {
    backgroundColor: colors.white,
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.md,
    ...shadows.sm,
    borderWidth: 1,
    borderColor: colors.gray[100],
  },
  feedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  avatarText: {
    color: colors.green[700],
    fontWeight: 'bold',
    fontSize: 16,
  },
  feedHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  feedAuthorName: {
    ...typography.body,
    fontWeight: 'bold',
    color: colors.gray[900],
  },
  officialBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.green[800],
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    gap: 4,
  },
  officialBadgeText: {
    color: colors.white,
    fontSize: 10,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  feedTimestamp: {
    ...typography.caption,
    color: colors.gray[500],
  },
  feedContent: {
    ...typography.body,
    color: colors.gray[800],
    lineHeight: 22,
    marginBottom: spacing.md,
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.gray[100],
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginBottom: spacing.md,
  },
  categoryBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.gray[700],
  },
  feedActions: {
    flexDirection: 'row',
    gap: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.gray[100],
    paddingTop: spacing.sm,
  },
  feedActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 4,
  },
  feedActionText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.gray[600],
  },
  // --- FAB ---
  fab: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 100 : 80,
    right: spacing.xl,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.green[700],
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.lg,
    elevation: 6,
  },
  fabIcon: {
    color: colors.white,
    fontSize: 32,
    fontWeight: '300',
    marginTop: -4,
  },
  // --- Smart Card ---
  smartCardContainer: {
    marginTop: spacing.xl,
    paddingHorizontal: 0,
  },
  smartCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 16,
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  smartCardIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  smartCardTitle: {
    ...typography.body,
    fontWeight: '700',
    color: colors.white,
  },
  smartCardSubtitle: {
    ...typography.caption,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  smartCardButton: {
    backgroundColor: colors.white,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    borderRadius: 20,
  },
  smartCardButtonText: {
    ...typography.caption,
    fontWeight: '700',
    color: colors.green[800],
  },
  // --- Switcher Modal ---
  switcherOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'flex-end',
    zIndex: 100,
  },
  switcherBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  switcherModal: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: spacing.xl,
    paddingBottom: Platform.OS === 'ios' ? 40 : spacing.xl,
  },
  switcherTitle: {
    ...typography.h3,
    color: colors.gray[900],
    marginBottom: spacing.xl,
  },
  switcherItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: 16,
    marginBottom: spacing.sm,
    backgroundColor: colors.gray[50],
  },
  switcherItemActive: {
    backgroundColor: colors.green[50],
    borderWidth: 1,
    borderColor: colors.green[200],
  },
  switcherIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.white,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
    ...shadows.sm,
  },
  switcherIconText: {
    ...typography.h3,
    color: colors.green[700],
  },
  switcherItemTitle: {
    ...typography.body,
    fontWeight: '700',
    color: colors.gray[900],
    marginBottom: 2,
  },
  switcherItemSubtitle: {
    ...typography.caption,
    color: colors.gray[500],
  },
});
