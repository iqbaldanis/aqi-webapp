const TIME_ZONE = 'Asia/Jakarta'

const hourFormat = new Intl.DateTimeFormat('id-ID', { timeZone: TIME_ZONE, hour: '2-digit', minute: '2-digit' })
const dayFormat = new Intl.DateTimeFormat('id-ID', { timeZone: TIME_ZONE, weekday: 'short', day: 'numeric', month: 'short' })
const dateFormat = new Intl.DateTimeFormat('id-ID', { timeZone: TIME_ZONE, day: 'numeric', month: 'long', year: 'numeric' })
const hourOfDayFormat = new Intl.DateTimeFormat('en-GB', { timeZone: TIME_ZONE, hour: '2-digit', hourCycle: 'h23' })

export const formatHour = (iso: string | number) => hourFormat.format(new Date(iso))
export const formatDay = (iso: string | number) => dayFormat.format(new Date(iso))
export const formatDate = (iso: string) => dateFormat.format(new Date(iso))
export const formatDateTime = (iso: string) => `${formatDay(iso)}, ${formatHour(iso)} WIB`

/** Local (Jakarta) hour of day, independent of the viewer's time zone. */
export const jakartaHour = (value: string | number) => Number(hourOfDayFormat.format(new Date(value)))

export function formatNumber(value: number, digits = 1): string {
  return value.toLocaleString('id-ID', { minimumFractionDigits: digits, maximumFractionDigits: digits })
}
