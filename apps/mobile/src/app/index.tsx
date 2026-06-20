import { Redirect } from 'expo-router';
import { useEffect, useState } from 'react';
import { View, ActivityIndicator, Platform } from 'react-native';

export default function Index() {
  const [isReady, setIsReady] = useState(false);
  const [hasToken, setHasToken] = useState(false);

  useEffect(() => {
    async function checkToken() {
      try {
        let token = null;
        if (Platform.OS === 'web') {
          token = localStorage.getItem('auth_token');
        } else {
          const SecureStore = require('expo-secure-store');
          token = await SecureStore.getItemAsync('auth_token');
        }
        setHasToken(!!token);
      } catch (e) {
        console.error('Failed to read token', e);
      } finally {
        setIsReady(true);
      }
    }
    checkToken();
  }, []);

  if (!isReady) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#10b981" />
      </View>
    );
  }

  if (hasToken) {
    return <Redirect href="/(resident)/(tabs)/home" />;
  }
  
  return <Redirect href="/(auth)/phone-entry" />;
}
