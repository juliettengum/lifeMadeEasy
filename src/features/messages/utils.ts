const MS_MINUTE = 60_000
const MS_HOUR = 60 * MS_MINUTE
const MS_DAY = 24 * MS_HOUR

const WEEKDAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

const startOfDay = (d: Date) => {
  const copy = new Date(d)
  copy.setHours(0, 0, 0, 0)
  return copy
}

export const isSameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate()

/**
 * Short relative timestamp shown in the conversation list.
 * "2m", "1h", "Yesterday", "Mon", "Mar 14".
 */
export const formatRelativeShort = (date: Date, now: Date = new Date()) => {
  const diff = now.getTime() - date.getTime()
  if (diff < MS_MINUTE) return 'Now'
  if (diff < MS_HOUR) return `${Math.floor(diff / MS_MINUTE)}m`
  if (diff < MS_DAY && isSameDay(date, now)) return `${Math.floor(diff / MS_HOUR)}h`

  const dayDiff = Math.floor((startOfDay(now).getTime() - startOfDay(date).getTime()) / MS_DAY)
  if (dayDiff === 1) return 'Yesterday'
  if (dayDiff < 7) return WEEKDAY_SHORT[date.getDay()]!
  return `${MONTH_SHORT[date.getMonth()]} ${date.getDate()}`
}

/** Clock label under a message burst, e.g. "10:14 AM". */
export const formatClockTime = (date: Date) => {
  const hours24 = date.getHours()
  const minutes = date.getMinutes().toString().padStart(2, '0')
  const period = hours24 >= 12 ? 'PM' : 'AM'
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12
  return `${hours12}:${minutes} ${period}`
}

/** Centered divider between days in the thread: "Today" / "Yesterday" / "Mon, Mar 14". */
export const formatDayDivider = (date: Date, now: Date = new Date()) => {
  if (isSameDay(date, now)) return 'Today'
  const yesterday = new Date(now)
  yesterday.setDate(now.getDate() - 1)
  if (isSameDay(date, yesterday)) return 'Yesterday'
  return `${WEEKDAY_SHORT[date.getDay()]}, ${MONTH_SHORT[date.getMonth()]} ${date.getDate()}`
}
