export const METRIKA_ID = 89861167

/** Yandex Metrika goal. Only the event name is sent: no names, phones or search text */
export function track(goal: string) {
  if (import.meta.client) (window as any).ym?.(METRIKA_ID, 'reachGoal', goal)
}
