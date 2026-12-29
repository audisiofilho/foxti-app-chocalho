// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { ReminderPermission } from './reminders';

/** O navegador não toca com a página fechada, então aqui não se promete aviso. */
export const hasSystemReminders = false;

export async function readReminderPermission(): Promise<ReminderPermission> {
  return 'denied';
}

export async function askReminderPermission(): Promise<ReminderPermission> {
  return 'denied';
}

export async function scheduleReminders(): Promise<void> {
  return undefined;
}

export async function ringNow(): Promise<void> {
  return undefined;
}
