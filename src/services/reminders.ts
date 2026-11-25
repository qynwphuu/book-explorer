import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

const DAILY_ID = "daily-reading";

// show the notification even while the app is open
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

async function setupChannel() {
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("reading", {
      name: "Reading reminders",
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
}

export async function enableDailyReminder(hour = 20, minute = 0) {
  const { status } = await Notifications.requestPermissionsAsync();
  if (status !== "granted") return false;

  await setupChannel();
  await Notifications.scheduleNotificationAsync({
    identifier: DAILY_ID,
    content: {
      title: "Time to read",
      body: "Open Book Explorer and continue your book.",
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
      channelId: "reading",
    },
  });
  return true;
}

export async function disableReminder() {
  await Notifications.cancelScheduledNotificationAsync(DAILY_ID);
}

export async function isReminderOn() {
  const list = await Notifications.getAllScheduledNotificationsAsync();
  return list.some((n) => n.identifier === DAILY_ID);
}

export async function sendTestReminder() {
  const { status } = await Notifications.requestPermissionsAsync();
  if (status !== "granted") return false;

  await setupChannel();
  await Notifications.scheduleNotificationAsync({
    content: { title: "Time to read", body: "This is a test reminder." },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 5,
      channelId: "reading",
    },
  });
  return true;
}