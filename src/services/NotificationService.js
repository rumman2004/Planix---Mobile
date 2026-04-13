import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

/**
 * NotificationService
 * Handles permission requests, scheduling local alerts, and foreground behavior.
 *
 * NOTE: For Expo SDK 53+ in Expo Go, we avoid all "Remote Push" token requests
 * and focus purely on Local Device Alerts.
 */

// Configure foreground notification behavior
// shouldShowAlert is deprecated in SDK 53+ — use shouldShowBanner and shouldShowList instead
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,  // Shows the notification as a banner when app is in foreground
    shouldShowList: true,    // Shows the notification in the notification tray/list
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export const setupLocalAlerts = async () => {
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') {
    console.warn('Notification permissions not granted. Alarms will not ring.');
    return finalStatus;
  }

  // Create Android channel with high priority for "Alarms"
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'Planix Alarms',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#006666',
      sound: 'default',
    });
  }

  return finalStatus;
};

export const scheduleReminder = async (reminder) => {
  const trigger = new Date(reminder.remindAt);

  if (trigger <= new Date()) {
    return null;
  }

  const identifier = await Notifications.scheduleNotificationAsync({
    identifier: String(reminder.id),
    content: {
      title: 'Planix Reminder 🔔',
      body: reminder.message || 'Time for your scheduled event!',
      data: { reminderId: reminder.id },
      sound: true,
    },
    trigger: {
      date: trigger,
      channelId: 'default', // Must match the channel created in setupLocalAlerts
    },
  });

  return identifier;
};

export const cancelReminder = async (id) => {
  await Notifications.cancelScheduledNotificationAsync(String(id));
};

export const cancelAllNotifications = async () => {
  await Notifications.cancelAllScheduledNotificationsAsync();
};