import { pluralize } from '@/utils/text'

// Obtenir le temps relatif entre deux dates
export function getRelativeTime(startDate: Date, endDate = new Date()) {
  const diffSeconds = Math.floor((endDate.getTime() - startDate.getTime()) / 1000)
  if (diffSeconds < 0) {
    return null
  }
  const diffMinutes = Math.floor(diffSeconds / 60)
  if (diffMinutes < 10) {
    return "À l'instant"
  }
  if (diffMinutes < 60) {
    return `Il y a ${diffMinutes} minutes`
  }
  const diffHours = Math.floor(diffMinutes / 60)
  if (diffHours < 24) {
    return `Il y a ${pluralize(diffHours, 'heure')}`
  }
  const diffDays = Math.floor(diffHours / 24)
  if (diffDays < 10) {
    return `Il y a ${pluralize(diffDays, 'jour')}`
  }
  return null
}

// Dates toujours affichées à l'heure de Paris : même résultat au build et chez tous les visiteurs
const dateFormatter = new Intl.DateTimeFormat('fr-FR', {
  timeZone: 'Europe/Paris',
  weekday: 'long',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

function getDateParts(date: Date) {
  const parts: Partial<Record<Intl.DateTimeFormatPartTypes, string>> = {}
  for (const { type, value } of dateFormatter.formatToParts(date)) {
    parts[type] = value
  }
  return parts
}

// Obtenir une date formatée, format : lundi 01/01/2024
export function getFormattedDate(date: Date) {
  const { weekday, day, month, year } = getDateParts(date)
  return `${weekday} ${day}/${month}/${year}`
}

// Obtenir une date et heure formatées, format : 12:00 le 01/01/2024
export function getFormattedDateTime(date: Date) {
  const { hour, minute, day, month, year } = getDateParts(date)
  return `${hour}:${minute} le ${day}/${month}/${year}`
}

// Obtenir le nombre de jours entre deux dates
export function getDiffInDays(startDate: Date, endDate = new Date()) {
  return Math.floor((endDate.getTime() - startDate.getTime()) / (1000 * 86400))
}

// Obtenir une date courte, format : 20/04
export function getShortDate(date: Date) {
  const { day, month } = getDateParts(date)
  return `${day}/${month}`
}

// Obtenir l'année de la date donnée
export function getYear(date: Date) {
  return Number(getDateParts(date).year)
}

// Obtenir le rang du jour dans l'année (1er janvier = 1), sans décalage dû à l'heure d'été
export function getDayOfYear(date: Date) {
  const year = date.getFullYear()
  return (Date.UTC(year, date.getMonth(), date.getDate()) - Date.UTC(year, 0, 0)) / 86400000
}

// Obtenir le nombre total de jours dans l'année de la date donnée
export function getDaysInYear(date: Date) {
  const year = date.getFullYear()
  if ((year % 4 === 0 && year % 100 !== 0) || year % 400 === 0) {
    return 366
  }
  return 365
}

// Obtenir la date de début de l'année de la date donnée
export function getStartOfYear(date: Date) {
  const year = date.getFullYear()
  return new Date(year, 0, 1)
}

/// Obtenir la date de début de la journée de la date donnée
export function getStartOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}
