// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import * as Notifications from 'expo-notifications';

import { partsOf } from '@/domain/civil-date';
import type { CivilDate } from '@/domain/civil-date';
import type { ReminderSettings } from '@/domain/herd/farm-settings';
import type { ReminderText } from '@/texts/reminder-texts';

export interface PlannedReminder extends ReminderText {
  date: CivilDate;
}

export type ReminderPermission = 'granted' | 'denied' | 'notAsked';

export const hasSystemReminders = true;

const CHANNEL_ID = 'avisos-do-rebanho';
/** O nome do arquivo que o app.json põe dentro do instalador. */
const BELL_SOUND = 'chocalho.wav';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function readReminderPermission(): Promise<ReminderPermission> {
  return toPermission(await Notifications.getPermissionsAsync());
}

/** No Android 13 ou mais novo, a pergunta só aparece depois que o canal existe. */
export async function askReminderPermission(): Promise<ReminderPermission> {
  await createChannel();
  return toPermission(await Notifications.requestPermissionsAsync());
}

/** Troca todos os toques guardados no celular pelos novos. Funciona sem internet. */
export async function scheduleReminders(
  reminders: readonly PlannedReminder[],
  time: ReminderSettings,
): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (reminders.length === 0) return;
  await createChannel();
  for (const { body, date, title } of reminders) {
    await Notifications.scheduleNotificationAsync({
      identifier: date,
      content: { title, body, sound: BELL_SOUND },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: momentOf(date, time),
        channelId: CHANNEL_ID,
      },
    });
  }
}

export async function ringNow({ body, title }: ReminderText): Promise<void> {
  await createChannel();
  await Notifications.scheduleNotificationAsync({
    content: { title, body, sound: BELL_SOUND },
    trigger: { channelId: CHANNEL_ID },
  });
}

async function createChannel(): Promise<void> {
  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: 'Avisos do rebanho',
    description: 'Um toque por dia, com o que há para fazer.',
    importance: Notifications.AndroidImportance.HIGH,
    sound: BELL_SOUND,
  });
}

function toPermission({
  canAskAgain,
  granted,
}: Notifications.NotificationPermissionsStatus): ReminderPermission {
  if (granted) return 'granted';
  return canAskAgain ? 'notAsked' : 'denied';
}

function momentOf(date: CivilDate, { hour, minute }: ReminderSettings): Date {
  const { day, month, year } = partsOf(date);
  return new Date(year, month - 1, day, hour, minute);
}
