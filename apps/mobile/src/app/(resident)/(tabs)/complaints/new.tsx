import { useTranslation } from 'react-i18next';
// @ts-nocheck
import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { colors, spacing, typography, borderRadius, shadows } from '@societyos/ui-tokens';
import { X, Camera, Sparkles } from 'lucide-react-native';
import { Input } from '../../../../components/ui/Input';
import { Button } from '../../../../components/ui/Button';
import Animated, { FadeInDown, useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { useCreateComplaint } from '../../../../hooks/useComplaints';
import { ComplaintCategory, ComplaintUrgency } from '@societyos/shared-types';
import { apiClient } from '../../../../lib/api-client';

const { width } = Dimensions.get('window');

const CATEGORIES = [
  'Plumbing', 'Electrical', 'Lift', 'Housekeeping', 'Security', 'Other'
];

const URGENCY_LEVELS = [
  { label: 'Low', value: 'low' },
  { label: 'Medium', value: 'medium' },
  { label: 'High', value: 'high' },
  { label: 'Critical', value: 'critical' }
];

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

export default function NewComplaintScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const [desc, setDesc] = useState('');
  const [category, setCategory] = useState('');
  const [urgency, setUrgency] = useState<ComplaintUrgency>('low');
  const [copilotResult, setCopilotResult] = useState<any>(null);
  
  const createComplaint = useCreateComplaint();

  const handleSubmit = () => {
    if (!desc || !category) return;
    
    createComplaint.mutate({
      category: category.toLowerCase() as ComplaintCategory,
      description: desc,
      photoUrls: [],
      urgency: urgency
    }, {
      onSuccess: () => {
        router.back();
      }
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView 
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.header}>
          <Text style={styles.headerTitle}>{t('new_request')}</Text>
          <TouchableOpacity onPress={() => router.back()} style={styles.closeButton}>
            <X size={24} color={colors.gray[600]} />
          </TouchableOpacity>
        </View>

        <ScrollView 
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <Animated.View entering={FadeInDown.delay(100).springify()}>
            <Text style={styles.sectionTitle}>{t('what_type_of_issue_is_it')}</Text>
            <View style={styles.categoryGrid}>
              {CATEGORIES.map((cat, index) => {
                const isSelected = category === cat;
                return (
                  <TouchableOpacity
                    key={cat}
                    style={[
                      styles.categoryCard,
                      isSelected && styles.categoryCardSelected
                    ]}
                    onPress={() => setCategory(cat)}
                  >
                    <Text style={[
                      styles.categoryText,
                      isSelected && styles.categoryTextSelected
                    ]}>
                      {cat}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(150).springify()} style={{ marginTop: spacing.xl }}>
            <Text style={styles.sectionTitle}>{t('urgency_level')}</Text>
            <View style={styles.categoryGrid}>
              {URGENCY_LEVELS.map((level) => {
                const isSelected = urgency === level.value;
                return (
                  <TouchableOpacity
                    key={level.value}
                    style={[
                      styles.categoryCard,
                      isSelected && styles.categoryCardSelected,
                      isSelected && level.value === 'high' && { backgroundColor: colors.warning.main, borderColor: colors.warning.main },
                      isSelected && level.value === 'critical' && { backgroundColor: colors.error.main, borderColor: colors.error.main }
                    ]}
                    onPress={() => setUrgency(level.value as ComplaintUrgency)}
                  >
                    <Text style={[
                      styles.categoryText,
                      isSelected && styles.categoryTextSelected
                    ]}>
                      {level.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(200).springify()} style={{ marginTop: spacing.xl }}>
            <Text style={styles.sectionTitle}>{t('details')}</Text>
            
            <Input
              value={desc}
              onChangeText={setDesc}
              placeholder={t('describe_the_issue_in_detail')}
              multiline
              numberOfLines={4}
              style={[styles.input, styles.textArea]}
            />
            
            <TouchableOpacity 
              onPress={async () => {
                if (!desc) return alert('Enter description first!');
                try {
                  const res = await apiClient.post('/ai/copilot/complaint', { description: desc });
                  if (res.data) {
                    setCategory(res.data.category.charAt(0).toUpperCase() + res.data.category.slice(1));
                    setUrgency(res.data.urgency);
                    setCopilotResult(res.data);
                  }
                } catch (err) {
                  alert('Copilot failed to categorize.');
                }
              }}
              style={{ alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', backgroundColor: colors.green[50], paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8, marginTop: 8 }}
            >
              <Sparkles size={16} color={colors.green[700]} style={{ marginRight: 6 }} />
              <Text style={{ color: colors.green[700], fontWeight: '600' }}>{t('ai_copilot')}</Text>
            </TouchableOpacity>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(300).springify()} style={{ marginTop: spacing.xl }}>
            <Text style={styles.sectionTitle}>{t('attachments')}</Text>
            <TouchableOpacity style={styles.uploadArea}>
              <Camera size={32} color={colors.green[400]} />
              <Text style={styles.uploadText}>{t('tap_to_take_a_photo')}</Text>
            </TouchableOpacity>
          </Animated.View>

          {/* AI Banner */}
          {copilotResult ? (
            <Animated.View entering={FadeInDown.springify()} style={[styles.aiBanner, { backgroundColor: colors.green[50] }]}>
              <Sparkles size={16} color={colors.green[700]} style={{ marginRight: 8 }} />
              <Text style={[styles.aiBannerText, { color: colors.green[800] }]}>
                AI assigned to <Text style={{ fontWeight: 'bold' }}>{copilotResult.assignedDepartment}</Text>. 
                Estimated ETA: <Text style={{ fontWeight: 'bold' }}>{copilotResult.eta}</Text>.
              </Text>
            </Animated.View>
          ) : (
            <Animated.View entering={FadeInDown.delay(400).springify()} style={styles.aiBanner}>
              <Sparkles size={16} color={colors.green[700]} style={{ marginRight: 8 }} />
              <Text style={styles.aiBannerText}>{t('your_request_can_be_auto_categ')}</Text>
            </Animated.View>
          )}

        </ScrollView>

        <View style={styles.footer}>
          <Button 
            label="Submit Request" 
            onPress={handleSubmit}
            isLoading={createComplaint.isPending}
            disabled={!desc || !category}
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  keyboardView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray[100],
  },
  headerTitle: {
    ...typography.h2,
    color: colors.gray[900],
  },
  closeButton: {
    padding: spacing.xs,
    backgroundColor: colors.gray[100],
    borderRadius: 20,
  },
  content: {
    padding: spacing.xl,
    paddingBottom: spacing['3xl'],
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.gray[900],
    marginBottom: spacing.md,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  categoryCard: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: colors.gray[200],
    backgroundColor: colors.white,
  },
  categoryCardSelected: {
    backgroundColor: colors.green[700],
    borderColor: colors.green[700],
  },
  categoryText: {
    ...typography.body,
    color: colors.gray[700],
  },
  categoryTextSelected: {
    color: colors.white,
    fontWeight: '600',
  },
  input: {
    marginBottom: spacing.md,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  uploadArea: {
    height: 120,
    borderWidth: 2,
    borderColor: colors.gray[200],
    borderStyle: 'dashed',
    borderRadius: borderRadius.lg,
    backgroundColor: colors.gray[50],
    justifyContent: 'center',
    alignItems: 'center',
  },
  uploadText: {
    ...typography.body,
    color: colors.gray[500],
    marginTop: spacing.sm,
  },
  aiBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.info.light + '30',
    padding: spacing.md,
    borderRadius: borderRadius.md,
    marginTop: spacing.xl,
  },
  aiBannerText: {
    ...typography.caption,
    color: colors.info.dark,
    flex: 1,
  },
  footer: {
    padding: spacing.xl,
    borderTopWidth: 1,
    borderTopColor: colors.gray[100],
    backgroundColor: colors.white,
  },
});
