import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, SafeAreaView, Dimensions, ActivityIndicator } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { colors, spacing, typography, borderRadius } from '@societyos/ui-tokens';
import { ArrowLeft, Image as ImageIcon } from 'lucide-react-native';
import { apiClient } from '../../lib/api-client';

const { width } = Dimensions.get('window');

export default function PhotosScreen() {
  const router = useRouter();
  const [albums, setAlbums] = useState<any[]>([]);
  const [activeAlbum, setActiveAlbum] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAlbums();
  }, []);

  const fetchAlbums = async () => {
    setLoading(true);
    try {
      const { data } = await apiClient.get('/gallery');
      if (data.success) {
        setAlbums(data.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const fetchAlbumDetails = async (id: string) => {
    setLoading(true);
    try {
      const { data } = await apiClient.get(`/gallery/${id}`);
      if (data.success) {
        setActiveAlbum(data.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={() => activeAlbum ? setActiveAlbum(null) : router.back()} style={styles.backBtn}>
          <ArrowLeft size={24} color={colors.gray[900]} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{activeAlbum ? activeAlbum.title : 'Photos & Events'}</Text>
        <View style={{ width: 40 }} />
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.green[600]} />
        </View>
      ) : activeAlbum ? (
        <FlatList
          data={activeAlbum.photos}
          keyExtractor={(item) => item.id}
          numColumns={2}
          contentContainerStyle={styles.photoList}
          renderItem={({ item }) => (
            <View style={styles.photoCard}>
              <Image source={{ uri: item.url }} style={styles.photo} />
            </View>
          )}
          ListEmptyComponent={<Text style={styles.emptyText}>No photos in this album.</Text>}
        />
      ) : (
        <FlatList
          data={albums}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.albumCard} onPress={() => fetchAlbumDetails(item.id)}>
              <View style={styles.albumCoverBg}>
                {item.coverUrl ? (
                  <Image source={{ uri: item.coverUrl }} style={styles.albumCover} />
                ) : (
                  <ImageIcon size={32} color={colors.gray[400]} />
                )}
              </View>
              <View style={styles.albumInfo}>
                <Text style={styles.albumTitle}>{item.title}</Text>
                <Text style={styles.albumCount}>{item._count?.photos || 0} photos</Text>
              </View>
            </TouchableOpacity>
          )}
          ListEmptyComponent={<Text style={styles.emptyText}>No albums shared yet.</Text>}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.gray[50] },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.xl, paddingVertical: spacing.md, backgroundColor: colors.white, borderBottomWidth: 1, borderBottomColor: colors.gray[200] },
  backBtn: { padding: 8, marginLeft: -8 },
  headerTitle: { ...typography.h3, color: colors.gray[900] },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  list: { padding: spacing.xl, gap: spacing.md },
  albumCard: { backgroundColor: colors.white, borderRadius: borderRadius.lg, overflow: 'hidden', borderWidth: 1, borderColor: colors.gray[200] },
  albumCoverBg: { height: 160, backgroundColor: colors.gray[100], justifyContent: 'center', alignItems: 'center' },
  albumCover: { width: '100%', height: '100%', resizeMode: 'cover' },
  albumInfo: { padding: spacing.md },
  albumTitle: { ...typography.body, fontWeight: '700', color: colors.gray[900], marginBottom: 4 },
  albumCount: { ...typography.caption, color: colors.gray[500] },
  emptyText: { textAlign: 'center', color: colors.gray[500], marginTop: spacing.xl },
  photoList: { padding: spacing.md },
  photoCard: { width: (width - spacing.md * 2) / 2 - 8, aspectRatio: 1, margin: 4, borderRadius: borderRadius.md, overflow: 'hidden', backgroundColor: colors.gray[200] },
  photo: { width: '100%', height: '100%', resizeMode: 'cover' },
});
