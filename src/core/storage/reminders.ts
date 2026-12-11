import { Platform } from "react-native";
import { AndroidImportance } from "expo-notifications";
import * as Notifications from "expo-notifications";

const reminderId = "contexta-daily-quiz";

export async function setDailyReminder(enabled: boolean) {
  if (Platform.OS === "web") throw new Error("Daily reminders are available in the iOS and Android app.");
  if (!enabled) {
    await Notifications.cancelScheduledNotificationAsync(reminderId);
    return;
  }
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync(reminderId, { name: "Daily quiz", importance: AndroidImportance.DEFAULT });
  }
  const permission = await Notifications.requestPermissionsAsync();
  if (!permission.granted) throw new Error("Allow notifications in your device settings to enable daily reminders.");
  await Notifications.cancelScheduledNotificationAsync(reminderId);
  await Notifications.scheduleNotificationAsync({
    identifier: reminderId,
    content: { title: "Knowledge Hub", body: "Your daily quiz is ready." },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: 9, minute: 0, channelId: reminderId },
  });
}
