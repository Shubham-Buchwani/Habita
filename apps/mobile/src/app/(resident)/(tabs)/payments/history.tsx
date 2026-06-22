import { useTranslation } from 'react-i18next';
import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { colors, spacing, typography, borderRadius } from '@societyos/ui-tokens';
import { ChevronLeft, CheckCircle2, Download } from 'lucide-react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { usePaymentHistory } from '../../../../hooks/useBilling';

export default function PaymentHistoryScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { data: history, isLoading } = usePaymentHistory();

  const renderItem = ({ item, index }: any) => (
    <Animated.View entering={FadeInDown.delay(index * 100).springify()}>
      <View style={styles.transactionCard}>
        <View style={styles.row}>
          <View style={styles.txnIcon}>
            <CheckCircle2 size={24} color={colors.success.main} />
          </View>
          <View style={styles.txnInfo}>
            <Text style={styles.txnTitle}>{item.invoice.description}</Text>
            <Text style={styles.txnDate}>{new Date(item.paidAt).toLocaleDateString()} • {item.paymentMethod.toUpperCase()}</Text>
          </View>
          <Text style={styles.txnAmount}>₹{item.amountPaid.toLocaleString()}</Text>
        </View>
        <View style={styles.divider} />
        <TouchableOpacity style={styles.downloadBtn}>
          <Download size={16} color={colors.green[700]} />
          <Text style={styles.downloadText}>{t('download_receipt')}</Text>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ChevronLeft size={24} color={colors.gray[900]} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('payment_history')}</Text>
        <View style={{ width: 24 }} />
      </View>

      {isLoading ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={colors.green[700]} />
        </View>
      ) : (
        <FlatList
          data={history || []}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <Text style={{ textAlign: 'center', color: colors.gray[500], marginTop: 40 }}>{t('no_past_payments_found')}</Text>
          }
        />
      )}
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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray[200],
  },
  backButton: {
    padding: spacing.sm,
  },
  headerTitle: {
    ...typography.h3,
    color: colors.gray[900],
  },
  listContent: {
    padding: spacing.xl,
  },
  transactionCard: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.gray[200],
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  txnIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.success.light + '30',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  txnInfo: {
    flex: 1,
  },
  txnTitle: {
    ...typography.body,
    fontWeight: '600',
    color: colors.gray[900],
  },
  txnDate: {
    ...typography.caption,
    color: colors.gray[500],
  },
  txnAmount: {
    ...typography.h3,
    color: colors.gray[900],
  },
  divider: {
    height: 1,
    backgroundColor: colors.gray[100],
    marginVertical: spacing.md,
  },
  downloadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  downloadText: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.green[700],
  },
});
