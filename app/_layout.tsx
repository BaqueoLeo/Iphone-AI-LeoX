import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SettingsProvider } from '@/context/SettingsContext';
import { ChatProvider } from '@/context/ChatContext';

export default function RootLayout() {
  return (
    <SettingsProvider>
      <ChatProvider>
        <StatusBar style="light" />
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: '#1C1C1E' },
            headerTintColor: '#FFFFFF',
            headerTitleStyle: { fontWeight: '600' },
            contentStyle: { backgroundColor: '#000000' },
          }}
        >
          <Stack.Screen name="index" options={{ headerShown: false }} />
          <Stack.Screen
            name="settings"
            options={{
              title: 'Settings',
              presentation: 'modal',
              headerStyle: { backgroundColor: '#1C1C1E' },
            }}
          />
        </Stack>
      </ChatProvider>
    </SettingsProvider>
  );
}
