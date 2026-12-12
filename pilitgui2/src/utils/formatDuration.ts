const pad = (value: number) => String(value).padStart(2, '0')

/** Formats seconds as MM:SS, or H:MM:SS for an hour or more. */
export function formatDuration(totalSeconds: number): string {
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = Math.floor(totalSeconds % 60)
  const minutesAndSeconds = `${pad(minutes)}:${pad(seconds)}`
  return hours > 0 ? `${hours}:${minutesAndSeconds}` : minutesAndSeconds
}
