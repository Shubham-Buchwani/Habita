import { useTranslation } from 'react-i18next';
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, FlatList, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { colors, spacing, typography, borderRadius } from '@societyos/ui-tokens';
import { Input } from '../../components/ui/Input';
import { Card } from '../../components/ui/Card';

export default function SocietySelectScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [societies, setSocieties] = useState<any[]>([]);

  useEffect(() => {
    const fetchSocieties = async () => {
      try {
        const { apiClient } = require('../../lib/api-client');
        const res = await apiClient.get(`/societies/search?q=${search}`);
        setSocieties(res.data?.data || res.data || []);
      } catch (err) {
        console.error('Failed to search societies', err);
      }
    };
    
    // Debounce search slightly
    const timeout = setTimeout(fetchSocieties, 300);
    return () => clearTimeout(timeout);
  }, [search]);

  const handleSelect = (id: string) => {
    router.push({ pathname: '/(auth)/flat-selection', params: { societyId: id } });
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{t('find_your_society')}</Text>
        <Text style={styles.subtitle}>{t('search_by_name_or_city')}</Text>
        
        <Input
          value={search}
          onChangeText={setSearch}
          placeholder={t('e_g_green_valley')}
          containerStyle={styles.searchContainer}
          // leftIcon={<SearchIcon />} // Add icon later
        />
      </View>

      <FlatList
        data={societies}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        renderItem={({ item }) => (
          <TouchableOpacity onPress={() => handleSelect(item.id)} activeOpacity={0.7}>
            <Card variant="outlined" style={styles.societyCard}>
              <View style={styles.societyIcon}>
                <Text style={styles.societyIconText}>{item.name.charAt(0)}</Text>
              </View>
              <View style={styles.societyInfo}>
                <Text style={styles.societyName}>{item.name}</Text>
                <Text style={styles.societyCity}>{item.city}</Text>
              </View>
            </Card>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>{t('no_societies_found')}</Text>
          </View>
        }
      />
      
      {/* Optionally a button to scan QR code here */}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.gray[50],
  },
  header: {
    padding: spacing.xl,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray[200],
  },
  title: {
    ...typography.h1,
    marginBottom: spacing.xs,
  },
  subtitle: {
    ...typography.body,
    color: colors.gray[600],
    marginBottom: spacing.lg,
  },
  searchContainer: {
    marginBottom: 0,
  },
  listContainer: {
    padding: spacing.xl,
  },
  societyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
  },
  societyIcon: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.md,
    backgroundColor: colors.green[100],
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  societyIconText: {
    ...typography.h2,
    color: colors.green[700],
  },
  societyInfo: {
    flex: 1,
  },
  societyName: {
    ...typography.h3,
    marginBottom: spacing.xs,
  },
  societyCity: {
    ...typography.caption,
    color: colors.gray[600],
  },
  emptyContainer: {
    padding: spacing.xl,
    alignItems: 'center',
  },
  emptyText: {
    ...typography.body,
    color: colors.gray[500],
  },
});
