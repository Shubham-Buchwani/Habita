import { Stack } from 'expo-router';

export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="phone-entry" />
      <Stack.Screen name="otp-verify" />
      <Stack.Screen name="society-select" />
      <Stack.Screen name="flat-selection" />
      <Stack.Screen name="role-select" />
      <Stack.Screen name="profile-setup" />
    </Stack>
  );
}
