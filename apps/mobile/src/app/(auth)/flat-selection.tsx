import { useTranslation } from 'react-i18next';
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { colors, spacing, typography, borderRadius } from '@societyos/ui-tokens';
import { Button } from '../../components/ui/Button';

export default function FlatSelectionScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { societyId } = useLocalSearchParams<{ societyId: string }>();
  const [selectedBlock, setSelectedBlock] = useState<string | null>(null);
  const [selectedFlat, setSelectedFlat] = useState<string | null>(null);
  const [blocks, setBlocks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!societyId) return;
    
    const fetchBlocks = async () => {
      try {
        const { apiClient } = require('../../lib/api-client');
        const res = await apiClient.get(`/societies/${societyId}/blocks`);
        setBlocks(res.data?.data || res.data || []);
      } catch (err) {
        console.error('Failed to load flats', err);
      } finally {
        setLoading(false);
      }
    };
    fetchBlocks();
  }, [societyId]);

  const activeBlock = blocks.find((b: any) => b.id === selectedBlock);
  const availableFlats = activeBlock?.flats || [];

  const handleContinue = () => {
    if (!selectedFlat || !selectedBlock) return;
    router.push({
      pathname: '/(auth)/role-select',
      params: { societyId, blockId: selectedBlock, flatId: selectedFlat }
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backText}>{t('back')}</Text>
        </TouchableOpacity>
        <Text style={styles.title}>{t('select_your_flat')}</Text>
        <Text style={styles.subtitle}>{t('choose_your_block_and_flat_num')}</Text>
      </View>

      <ScrollView style={styles.content}>
        <Text style={styles.sectionTitle}>{t('block_tower')}</Text>
        <View style={styles.grid}>
          {loading ? (
            <ActivityIndicator size="small" color={colors.green[500]} />
          ) : (
            blocks.map((block: any) => (
              <TouchableOpacity
                key={block.id}
                style={[
                  styles.gridItem,
                  selectedBlock === block.id && styles.gridItemActive,
                ]}
                onPress={() => {
                  setSelectedBlock(block.id);
                  setSelectedFlat(null); // Reset flat on block change
                }}
              >
                <Text
                  style={[
                    styles.gridItemText,
                    selectedBlock === block.id && styles.gridItemTextActive,
                  ]}
                >
                  {block.name}
                </Text>
              </TouchableOpacity>
            ))
          )}
        </View>

        {selectedBlock && (
          <>
            <Text style={[styles.sectionTitle, { marginTop: spacing.xl }]}>{t('flat_number')}</Text>
            <View style={styles.grid}>
              {availableFlats.map((flat: any) => (
                <TouchableOpacity
                  key={flat.id}
                  style={[
                    styles.gridItem,
                    selectedFlat === flat.id && styles.gridItemActive,
                  ]}
                  onPress={() => setSelectedFlat(flat.id)}
                >
                  <Text
                    style={[
                      styles.gridItemText,
                      selectedFlat === flat.id && styles.gridItemTextActive,
                    ]}
                  >
                    {flat.flatNumber}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </>
        )}
      </ScrollView>

      <View style={styles.footer}>
        <Button
          label="Continue"
          onPress={handleContinue}
          disabled={!selectedFlat}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  header: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: spacing.lg,
  },
  backButton: {
    paddingVertical: spacing.sm,
    marginBottom: spacing.md,
  },
  backText: {
    ...typography.bodyLarge,
    color: colors.green[700],
    fontWeight: '600',
  },
  title: {
    ...typography.h1,
    marginBottom: spacing.xs,
  },
  subtitle: {
    ...typography.body,
    color: colors.gray[600],
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.xl,
  },
  sectionTitle: {
    ...typography.label,
    color: colors.gray[500],
    marginBottom: spacing.md,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  gridItem: {
    width: '30%',
    aspectRatio: 2,
    borderWidth: 1,
    borderColor: colors.gray[300],
    borderRadius: borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.white,
  },
  gridItemActive: {
    borderColor: colors.green[500],
    backgroundColor: colors.green[50],
    borderWidth: 2,
  },
  gridItemText: {
    ...typography.h3,
    color: colors.gray[700],
  },
  gridItemTextActive: {
    color: colors.green[700],
  },
  footer: {
    padding: spacing.xl,
    borderTopWidth: 1,
    borderTopColor: colors.gray[200],
  },
});
