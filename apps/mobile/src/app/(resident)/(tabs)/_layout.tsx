// @ts-nocheck
// Suppress React 19 vs Lucide type mismatch errors
import { Tabs } from 'expo-router';
import { colors, typography } from '@societyos/ui-tokens';
import { View, Platform } from 'react-native';
import { Home, Wrench, CreditCard, Bell, Sparkles } from 'lucide-react-native';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.green[700],
        tabBarInactiveTintColor: colors.gray[500],
        tabBarStyle: {
          borderTopWidth: 1,
          borderTopColor: colors.gray[200],
          height: Platform.OS === 'ios' ? 85 : 70,
          paddingBottom: Platform.OS === 'ios' ? 24 : 12,
          paddingTop: 12,
        },
        tabBarLabelStyle: {
          ...typography.caption,
          fontWeight: '600',
        },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          href: '/home',
          title: 'Home',
          tabBarIcon: ({ color }) => <Home color={color} size={24} />,
        }}
      />
      <Tabs.Screen
        name="complaints"
        options={{
          href: '/complaints',
          title: 'Complaints',
          tabBarIcon: ({ color }) => <Wrench color={color} size={24} />,
        }}
      />
      <Tabs.Screen
        name="payments"
        options={{
          href: '/payments',
          title: 'Pay',
          tabBarIcon: ({ color }) => <CreditCard color={color} size={24} />,
        }}
      />
      <Tabs.Screen
        name="notices"
        options={{
          href: '/notices',
          title: 'Notices',
          tabBarIcon: ({ color }) => <Bell color={color} size={24} />,
          tabBarBadge: 3,
          tabBarBadgeStyle: { backgroundColor: colors.error.main },
        }}
      />
      <Tabs.Screen
        name="assistant"
        options={{
          href: '/assistant',
          title: 'Assistant',
          tabBarIcon: ({ color }) => <Sparkles color={color} size={24} />,
        }}
      />
    </Tabs>
  );
}
