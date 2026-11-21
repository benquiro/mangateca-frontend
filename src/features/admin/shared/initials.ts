/** "Camila Rojas" → "CR": the first letter of the first two words, for the avatar of an account. */
export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('')
}
