import React, { useState, useEffect, useContext } from 'react';
import { StatusBar } from 'react-native';
import * as Font from 'expo-font';
import { AuthProvider, AuthContext } from './src/context/AuthContext';
import { EventProvider } from './src/context/EventContext';
import { ReminderProvider } from './src/context/ReminderContext';
import AppNavigator from './src/navigation/AppNavigator';
import AuthNavigator from './src/navigation/AuthNavigator';
import Loader from './src/components/ui/Loader';
import { theme } from './src/constants/theme';
import { NavigationContainer } from '@react-navigation/native';
import ConnectivityManager from './src/components/ConnectivityManager';
import * as Notifications from 'expo-notifications';
import { setupLocalAlerts } from './src/services/NotificationService';

// Configure how notifications should be handled when the app is in the foreground
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
} from '@expo-google-fonts/plus-jakarta-sans';

import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_700Bold,
} from '@expo-google-fonts/inter';

const RootNavigator = () => {
  const { user, loading } = useContext(AuthContext);

  if (loading) {
    return <Loader style={{ flex: 1, backgroundColor: theme.colors.surface }} />;
  }

  return user ? (
    <EventProvider>
      <ReminderProvider>
        <AppNavigator />
      </ReminderProvider>
    </EventProvider>
  ) : (
    <AuthNavigator />
  );
};

export default function App() {
  const [fontsLoaded, setFontsLoaded] = useState(false);

  useEffect(() => {
    async function prepare() {
      try {
        await Font.loadAsync({
          PlusJakartaSans_400Regular,
          PlusJakartaSans_600SemiBold,
          PlusJakartaSans_700Bold,
          Inter_400Regular,
          Inter_500Medium,
          Inter_700Bold,
        });

        // Request local notification permissions
        await setupLocalAlerts();
      } catch (e) {
        console.warn(e);
      } finally {
        setFontsLoaded(true);
      }
    }

    prepare();
  }, []);

  if (!fontsLoaded) {
    return <Loader style={{ flex: 1, backgroundColor: theme.colors.surface }} />;
  }

  return (
    <AuthProvider>
      <NavigationContainer>
        <StatusBar barStyle="dark-content" backgroundColor={theme.colors.surface} />
        <ConnectivityManager />
        <RootNavigator />
      </NavigationContainer>
    </AuthProvider>
  );
}
