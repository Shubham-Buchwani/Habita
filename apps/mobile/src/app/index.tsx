import { Redirect } from 'expo-router';
import { useEffect, useState } from 'react';
import { View, ActivityIndicator, Platform } from 'react-native';

export default function Index() {
  const [isReady, setIsReady] = useState(false);
  const [hasToken, setHasToken] = useState(false);
  const [hasOnboarded, setHasOnboarded] = useState(false);

  useEffect(() => {
    async function checkState() {
      try {
        let token = null;
        let onboarded = null;

        if (Platform.OS === 'web') {
          token = localStorage.getItem('auth_token');
          onboarded = localStorage.getItem('has_onboarded');
        } else {
          const SecureStore = require('expo-secure-store');
          token = await SecureStore.getItemAsync('auth_token');
          onboarded = await SecureStore.getItemAsync('has_onboarded');
        }
        
        setHasToken(!!token);
        setHasOnboarded(!!onboarded);
      } catch (e) {
        console.error('Failed to read state', e);
      } finally {
        setIsReady(true);
      }
    }
    checkState();
  }, []);

  if (!isReady) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#10b981" />
      </View>
    );
  }

  if (!hasOnboarded) {
    return <Redirect href="/onboarding" />;
  }

  if (hasToken) {
    return <Redirect href="/(resident)/(tabs)/home" />;
  }
  
  return <Redirect href="/(auth)/phone-entry" />;
}
