const MS_MINUTE = 60_000
const MS_HOUR = 60 * MS_MINUTE
const MS_DAY = 24 * MS_HOUR

const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/**
 * Medium-length timestamp shown on request cards, e.g. "Apr 20", or
 * "2h ago" for recent items.
 */
export const formatRequestTimestamp = (date: Date, now: Date = new Date()) => {
  const diff = now.getTime() - date.getTime()
  if (diff < MS_MINUTE) return 'Just now'
  if (diff < MS_HOUR) return `${Math.floor(diff / MS_MINUTE)}m ago`
  if (diff < MS_DAY) return `${Math.floor(diff / MS_HOUR)}h ago`
  return `${MONTH_SHORT[date.getMonth()]} ${date.getDate()}`
}
