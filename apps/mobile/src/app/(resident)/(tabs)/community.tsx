import { useTranslation } from 'react-i18next';
// @ts-nocheck
import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, FlatList, TouchableOpacity, ActivityIndicator, TextInput } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Heart, MessageCircle, Send, Megaphone, BarChart3 } from 'lucide-react-native';
import { colors, spacing, typography, borderRadius } from '@societyos/ui-tokens';
import { useRouter } from 'expo-router';
import { apiClient } from '../../../lib/api-client';
import { useQuery } from '@tanstack/react-query';
import { useNotices } from '../../../hooks/useNotices';
import { BackgroundPlants } from '../../../components/ui/BackgroundPlants';

function useCommunityFeed() {
  return useQuery({
    queryKey: ['community-feed'],
    queryFn: async () => {
      const res = await apiClient.get('/community/feed');
      return res.data?.data || [];
    },
  });
}

const PostCard = ({ item, index }: any) => {
  const [liked, setLiked] = useState(false);
  const timeAgo = getTimeAgo(item.createdAt);

  return (
    <Animated.View entering={FadeInDown.delay(index * 80).springify()} style={styles.postCard}>
      <View style={styles.postHeader}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{(item.author?.name || 'U')[0]}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.postAuthor}>{item.author?.name || 'Resident'}</Text>
          <Text style={styles.postTime}>{timeAgo}</Text>
        </View>
        <View style={[styles.categoryTag, { backgroundColor: getCategoryColor(item.category) + '20' }]}>
          <Text style={[styles.categoryTagText, { color: getCategoryColor(item.category) }]}>
            {item.category}
          </Text>
        </View>
      </View>
      <Text style={styles.postContent}>{item.content}</Text>
      <View style={styles.postActions}>
        <TouchableOpacity style={styles.actionBtn} onPress={() => setLiked(!liked)}>
          <Heart size={18} color={liked ? '#EF4444' : colors.gray[400]} fill={liked ? '#EF4444' : 'none'} />
          <Text style={[styles.actionText, liked && { color: '#EF4444' }]}>{(item.likesCount || 0) + (liked ? 1 : 0)}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionBtn}>
          <MessageCircle size={18} color={colors.gray[400]} />
          <Text style={styles.actionText}>{item.comments?.length || 0}</Text>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
};

function getTimeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

function getCategoryColor(cat: string) {
  switch (cat) {
    case 'recommendation': return '#6366F1';
    case 'marketplace': return '#F59E0B';
    case 'alert': return '#EF4444';
    default: return colors.green[600];
  }
}

export default function CommunityScreen() {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<'feed' | 'notices' | 'polls'>('feed');
  const { data: feed, isLoading: feedLoading } = useCommunityFeed();
  const { data: notices, isLoading: noticesLoading } = useNotices();
  const router = useRouter();

  const tabs = [
    { key: 'feed', label: 'Feed', icon: MessageCircle },
    { key: 'notices', label: 'Notices', icon: Megaphone },
    { key: 'polls', label: 'Polls', icon: BarChart3 },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <BackgroundPlants />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{t('community')}</Text>
      </View>

      <View style={styles.tabBar}>
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              style={[styles.tab, isActive && styles.tabActive]}
              onPress={() => setActiveTab(tab.key as any)}
            >
              <Icon size={16} color={isActive ? colors.green[700] : colors.gray[500]} />
              <Text style={[styles.tabText, isActive && styles.tabTextActive]}>{tab.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {activeTab === 'feed' && (
        feedLoading ? (
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <ActivityIndicator size="large" color={colors.green[700]} />
          </View>
        ) : (
          <FlatList
            data={feed || []}
            keyExtractor={(item) => item.id}
            renderItem={({ item, index }) => <PostCard item={item} index={index} />}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <Text style={styles.emptyText}>{t('no_posts_yet_be_the_first_to_s')}</Text>
            }
          />
        )
      )}

      {activeTab === 'notices' && (
        noticesLoading ? (
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <ActivityIndicator size="large" color={colors.green[700]} />
          </View>
        ) : (
          <FlatList
            data={notices || []}
            keyExtractor={(item) => item.id}
            renderItem={({ item, index }) => (
              <Animated.View entering={FadeInDown.delay(index * 80).springify()}>
                <TouchableOpacity style={styles.noticeCard} onPress={() => router.push(`/notices/${item.id}` as any)}>
                  <View style={[styles.noticeBorder, { backgroundColor: item.category === 'urgent' ? '#EF4444' : item.category === 'event' ? '#6366F1' : colors.green[500] }]} />
                  <View style={{ flex: 1, padding: spacing.md }}>
                    <Text style={styles.noticeCategory}>{item.category?.toUpperCase()}</Text>
                    <Text style={styles.noticeTitle}>{item.title}</Text>
                    <Text style={styles.noticeDate}>{new Date(item.createdAt).toLocaleDateString()}</Text>
                  </View>
                </TouchableOpacity>
              </Animated.View>
            )}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <Text style={styles.emptyText}>{t('no_notices_yet')}</Text>
            }
          />
        )
      )}

      {activeTab === 'polls' && (
        <View style={styles.pollContainer}>
          <PollCard
            question="Should we upgrade the Gym Equipment this quarter?"
            options={['Yes, definitely!', "No, it's fine"]}
            results={[76, 24]}
          />
          <PollCard
            question="Preferred timing for the Annual Day event?"
            options={['Evening (6-9 PM)', 'Afternoon (2-5 PM)', 'Morning (10 AM-1 PM)']}
            results={[52, 31, 17]}
          />
        </View>
      )}
    </SafeAreaView>
  );
}

const PollCard = ({ question, options, results }: { question: string; options: string[]; results: number[] }) => {
  const { t } = useTranslation();
  const [voted, setVoted] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);

  return (
    <Animated.View entering={FadeInDown.springify()} style={styles.pollCard}>
      <Text style={styles.pollQuestion}>{question}</Text>
      {options.map((opt, i) => (
        <TouchableOpacity
          key={i}
          style={[styles.pollOption, voted && { backgroundColor: colors.gray[50] }]}
          onPress={() => { setVoted(true); setSelectedIndex(i); }}
          disabled={voted}
        >
          {voted ? (
            <View style={styles.pollResultRow}>
              <Text style={styles.pollOptionText}>{opt} ({results[i]}%)</Text>
              <View style={styles.pollBarBg}>
                <View style={[styles.pollBarFill, { width: `${results[i]}%`, backgroundColor: i === selectedIndex ? colors.green[500] : colors.gray[300] }]} />
              </View>
            </View>
          ) : (
            <Text style={styles.pollOptionText}>{opt}</Text>
          )}
        </TouchableOpacity>
      ))}
      {voted && <Text style={styles.pollThanks}>{t('thanks_for_voting')}</Text>}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.gray[50] },
  header: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    paddingBottom: spacing.md,
    backgroundColor: colors.white,
  },
  headerTitle: { ...typography.display, color: colors.gray[900] },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray[200],
    paddingHorizontal: spacing.xl,
    gap: spacing.xs,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    marginBottom: -1,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: { borderBottomColor: colors.green[700] },
  tabText: { ...typography.caption, fontWeight: '600', color: colors.gray[500] },
  tabTextActive: { color: colors.green[700] },
  listContent: { padding: spacing.xl, paddingBottom: 100 },
  emptyText: { textAlign: 'center', color: colors.gray[500], marginTop: 40 },
  postCard: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.gray[100],
  },
  postHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.md },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.green[100],
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.sm,
  },
  avatarText: { ...typography.h3, color: colors.green[700] },
  postAuthor: { ...typography.body, fontWeight: '600', color: colors.gray[900] },
  postTime: { ...typography.caption, color: colors.gray[400] },
  categoryTag: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  categoryTagText: { ...typography.caption, fontWeight: '700', fontSize: 10 },
  postContent: { ...typography.body, color: colors.gray[800], lineHeight: 22, marginBottom: spacing.md },
  postActions: { flexDirection: 'row', gap: spacing.lg, borderTopWidth: 1, borderTopColor: colors.gray[100], paddingTop: spacing.sm },
  actionBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  actionText: { ...typography.caption, color: colors.gray[500] },
  noticeCard: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.gray[100],
  },
  noticeBorder: { width: 4 },
  noticeCategory: { ...typography.caption, fontWeight: '700', color: colors.gray[500], marginBottom: 4 },
  noticeTitle: { ...typography.h3, color: colors.gray[900], marginBottom: 4 },
  noticeDate: { ...typography.caption, color: colors.gray[400] },
  pollContainer: { padding: spacing.xl },
  pollCard: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.gray[100],
  },
  pollQuestion: { ...typography.h3, color: colors.gray[900], marginBottom: spacing.md },
  pollOption: {
    padding: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.gray[200],
    marginBottom: spacing.sm,
  },
  pollOptionText: { ...typography.body, color: colors.gray[700] },
  pollResultRow: { gap: 6 },
  pollBarBg: { height: 6, backgroundColor: colors.gray[100], borderRadius: 3, marginTop: 4 },
  pollBarFill: { height: 6, borderRadius: 3 },
  pollThanks: { ...typography.caption, color: colors.green[600], marginTop: spacing.sm, textAlign: 'center' },
});
