import { useTranslation } from 'react-i18next';
// @ts-nocheck
import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity, Dimensions, ActivityIndicator, Alert, Platform } from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { CreditCard, Receipt, ChevronRight, AlertCircle, CheckCircle2 } from 'lucide-react-native';
import { colors, spacing, typography, borderRadius, shadows } from '@societyos/ui-tokens';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { usePendingInvoices, usePaymentHistory, useCreatePaymentOrder, useVerifyPayment } from '../../../../hooks/useBilling';

export default function PaymentsScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { data: pendingInvoices, isLoading: pendingLoading } = usePendingInvoices();
  const { data: paymentHistory, isLoading: historyLoading } = usePaymentHistory();
  const createOrder = useCreatePaymentOrder();
  const verifyPayment = useVerifyPayment();
  const [payingInvoiceId, setPayingInvoiceId] = useState<string | null>(null);

  const handlePayNow = async (invoiceId: string) => {
    setPayingInvoiceId(invoiceId);
    try {
      // Step 1: Create Razorpay order
      const orderData = await createOrder.mutateAsync(invoiceId);

      if (Platform.OS === 'web') {
        // Web: Load Razorpay checkout script dynamically
        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.onload = () => {
          const options = {
            key: orderData.razorpayKeyId,
            amount: orderData.amount,
            currency: orderData.currency,
            name: 'SocietyOS',
            description: 'Maintenance Payment',
            order_id: orderData.orderId,
            handler: async function (response: any) {
              // Step 2: Verify payment
              try {
                await verifyPayment.mutateAsync({
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_signature: response.razorpay_signature,
                  invoiceId: invoiceId,
                });
                Alert.alert('Success', 'Payment completed successfully! 🎉');
              } catch (err) {
                Alert.alert('Error', 'Payment was made but verification failed. Please contact support.');
              }
            },
            prefill: {},
            theme: { color: '#064E3B' },
            modal: {
              ondismiss: function() {
                setPayingInvoiceId(null);
              }
            }
          };
          const rzp = new (window as any).Razorpay(options);
          rzp.open();
        };
        document.body.appendChild(script);
      } else {
        // Native: Use Alert as placeholder — in production use react-native-razorpay
        Alert.alert(
          'Razorpay Checkout',
          `Order created: ${orderData.orderId}\nAmount: ₹${(orderData.amount / 100).toLocaleString()}\n\nIn production, this would open the Razorpay native SDK.\n\nFor now, the payment can be tested via the web version.`,
          [{ text: 'OK', onPress: () => setPayingInvoiceId(null) }]
        );
      }
    } catch (err: any) {
      Alert.alert('Error', err?.response?.data?.message || 'Failed to create payment order');
      setPayingInvoiceId(null);
    }
  };

  const isLoading = pendingLoading || historyLoading;

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>{t('payments')}</Text>
        </View>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={colors.green[700]} />
        </View>
      </SafeAreaView>
    );
  }

  const pendingInvoice = pendingInvoices?.[0];
  const recentTxns = paymentHistory?.slice(0, 5) || [];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{t('payments')}</Text>
        <TouchableOpacity 
          style={styles.historyBtn}
          onPress={() => router.push('/(resident)/(tabs)/payments/history')}
        >
          <Receipt size={20} color={colors.green[700]} />
          <Text style={styles.historyText}>{t('history')}</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        
        {/* Outstanding Dues Card */}
        {pendingInvoice ? (
          <Animated.View entering={FadeInDown.delay(100).springify()}>
            <LinearGradient
              colors={['#fff', '#fef2f2']}
              style={styles.dueCard}
            >
              <View style={styles.dueHeader}>
                <View style={styles.dueIconWrapper}>
                  <AlertCircle size={24} color={colors.error.main} />
                </View>
                <View style={styles.statusBadge}>
                  <Text style={styles.statusText}>
                    {pendingInvoice.status === 'overdue' ? 'OVERDUE' : 'DUE'}
                  </Text>
                </View>
              </View>

              <View style={styles.amountSection}>
                <Text style={styles.amountLabel}>{t('total_outstanding')}</Text>
                <Text style={styles.amountValue}>₹{Number(pendingInvoice.totalDue).toLocaleString()}</Text>
                <Text style={styles.dueDate}>Due: {new Date(pendingInvoice.dueDate).toLocaleDateString()}</Text>
              </View>

              <View style={styles.breakdown}>
                <View style={styles.breakdownRow}>
                  <Text style={styles.breakdownLabel}>{pendingInvoice.description || 'Maintenance'}</Text>
                  <Text style={styles.breakdownVal}>₹{Number(pendingInvoice.amountDue).toLocaleString()}</Text>
                </View>
                {Number(pendingInvoice.lateFeeApplied) > 0 && (
                  <View style={styles.breakdownRow}>
                    <Text style={styles.breakdownLabel}>{t('late_payment_penalty')}</Text>
                    <Text style={styles.breakdownVal}>₹{Number(pendingInvoice.lateFeeApplied).toLocaleString()}</Text>
                  </View>
                )}
              </View>

              <TouchableOpacity 
                style={[styles.payButton, payingInvoiceId === pendingInvoice.id && { opacity: 0.7 }]}
                onPress={() => handlePayNow(pendingInvoice.id)}
                disabled={payingInvoiceId === pendingInvoice.id}
              >
                <CreditCard size={20} color={colors.white} />
                <Text style={styles.payButtonText}>
                  {payingInvoiceId === pendingInvoice.id ? 'Processing...' : `Pay ₹${Number(pendingInvoice.totalDue).toLocaleString()} Now`}
                </Text>
                {payingInvoiceId !== pendingInvoice.id && <ChevronRight size={20} color={colors.white} />}
              </TouchableOpacity>
            </LinearGradient>
          </Animated.View>
        ) : (
          <Animated.View entering={FadeInDown.delay(100).springify()} style={[styles.dueCard, { borderColor: colors.success.main, backgroundColor: colors.success.light + '20' }]}>
             <View style={{ alignItems: 'center', padding: spacing.md }}>
               <CheckCircle2 size={48} color={colors.success.main} style={{ marginBottom: spacing.sm }} />
               <Text style={{ ...typography.h3, color: colors.gray[900] }}>{t('all_cleared')}</Text>
               <Text style={{ ...typography.body, color: colors.gray[600], textAlign: 'center', marginTop: 4 }}>{t('you_have_no_pending_maintenanc')}</Text>
             </View>
          </Animated.View>
        )}

        {/* All Pending Invoices */}
        {pendingInvoices && pendingInvoices.length > 1 && (
          <Animated.View entering={FadeInDown.delay(200).springify()} style={{ marginTop: spacing.xl }}>
            <Text style={styles.sectionTitle}>{t('other_pending_invoices')}</Text>
            {pendingInvoices.slice(1).map((inv: any) => (
              <TouchableOpacity 
                key={inv.id} 
                style={styles.transactionCard}
                onPress={() => handlePayNow(inv.id)}
              >
                <View style={[styles.txnIcon, { backgroundColor: colors.warning.light + '30' }]}>
                  <AlertCircle size={24} color={colors.warning.main} />
                </View>
                <View style={styles.txnInfo}>
                  <Text style={styles.txnTitle}>{inv.description || 'Maintenance'}</Text>
                  <Text style={styles.txnDate}>Due: {new Date(inv.dueDate).toLocaleDateString()}</Text>
                </View>
                <Text style={[styles.txnAmount, { color: colors.error.main }]}>₹{Number(inv.totalDue).toLocaleString()}</Text>
              </TouchableOpacity>
            ))}
          </Animated.View>
        )}

        {/* Recent Transactions */}
        {recentTxns.length > 0 && (
          <Animated.View entering={FadeInDown.delay(300).springify()} style={{ marginTop: spacing.xl }}>
            <Text style={styles.sectionTitle}>{t('recent_transactions')}</Text>
            
            {recentTxns.map((txn: any) => (
              <View style={styles.transactionCard} key={txn.id}>
                <View style={styles.txnIcon}>
                  <CheckCircle2 size={24} color={colors.success.main} />
                </View>
                <View style={styles.txnInfo}>
                  <Text style={styles.txnTitle}>{txn.invoice?.description || 'Payment'}</Text>
                  <Text style={styles.txnDate}>Paid on {new Date(txn.paidAt).toLocaleDateString()}</Text>
                </View>
                <Text style={styles.txnAmount}>₹{Number(txn.amountPaid).toLocaleString()}</Text>
              </View>
            ))}

            <TouchableOpacity style={styles.viewAllBtn} onPress={() => router.push('/(resident)/(tabs)/payments/history')}>
              <Text style={styles.viewAllText}>{t('view_all_history')}</Text>
            </TouchableOpacity>
          </Animated.View>
        )}

      </ScrollView>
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
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    paddingBottom: spacing.md,
    backgroundColor: colors.white,
  },
  headerTitle: {
    ...typography.display,
    color: colors.gray[900],
  },
  historyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.green[50],
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    gap: 4,
  },
  historyText: {
    ...typography.body,
    fontWeight: '600',
    color: colors.green[700],
  },
  content: {
    padding: spacing.xl,
    paddingBottom: spacing['3xl'],
  },
  dueCard: {
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.error.light,
    ...shadows.md,
  },
  dueHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dueIconWrapper: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.error.light + '40',
    justifyContent: 'center',
    alignItems: 'center',
  },
  statusBadge: {
    backgroundColor: colors.error.main,
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
    borderRadius: borderRadius.full,
  },
  statusText: {
    ...typography.caption,
    fontWeight: '700',
    color: colors.white,
  },
  amountSection: {
    marginTop: spacing.lg,
    marginBottom: spacing.xl,
  },
  amountLabel: {
    ...typography.body,
    color: colors.gray[600],
    marginBottom: 4,
  },
  amountValue: {
    ...typography.display,
    fontSize: 40,
    color: colors.gray[900],
    marginBottom: 4,
  },
  dueDate: {
    ...typography.caption,
    color: colors.error.main,
    fontWeight: '500',
  },
  breakdown: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)',
    paddingTop: spacing.md,
    marginBottom: spacing.xl,
  },
  breakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  breakdownLabel: {
    ...typography.body,
    color: colors.gray[600],
  },
  breakdownVal: {
    ...typography.body,
    fontWeight: '600',
    color: colors.gray[900],
  },
  payButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.gray[900],
    paddingVertical: spacing.md,
    borderRadius: borderRadius.lg,
    gap: spacing.sm,
  },
  payButtonText: {
    ...typography.button,
    color: colors.white,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.gray[900],
    marginBottom: spacing.md,
  },
  transactionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.sm,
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
    ...typography.body,
    fontWeight: '600',
    color: colors.gray[900],
  },
  viewAllBtn: {
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  viewAllText: {
    ...typography.body,
    fontWeight: '600',
    color: colors.green[700],
  },
});
