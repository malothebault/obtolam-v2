// Écrire un nombre décimal avec une virgule
export function formatDecimal(value: number, decimals: number) {
  return value.toFixed(decimals).replace('.', ',')
}

// Accorder un nom avec son nombre (en français, le pluriel commence à 2)
export function pluralize(count: number, word: string) {
  return `${count} ${word}${count >= 2 ? 's' : ''}`
}
