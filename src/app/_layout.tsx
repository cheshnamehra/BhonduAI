import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { AppErrorBoundary } from '@/components/app-error-boundary';
import { AuthProvider, useAuth } from '@/providers/auth-provider';
import { ChatProvider } from '@/providers/chat-provider';

import { colors } from '@/constants/theme';

function RootStack() {
  const { loading, user } = useAuth();

  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.bgDeep },
        }}>
        <Stack.Protected guard={loading}>
          <Stack.Screen name="loading" />
        </Stack.Protected>
        <Stack.Protected guard={!loading && !user} redirectTo="home">
          <Stack.Screen name="auth" />
        </Stack.Protected>
        <Stack.Protected guard={!loading && Boolean(user)}>
          <Stack.Screen name="index" />
          <Stack.Screen name="onboarding" />
          <Stack.Screen name="home" />
          <Stack.Screen name="chat" />
          <Stack.Screen name="history" />
          <Stack.Screen name="profile" />
        </Stack.Protected>
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <ChatProvider>
        <AppErrorBoundary>
          <RootStack />
        </AppErrorBoundary>
      </ChatProvider>
    </AuthProvider>
  );
}
