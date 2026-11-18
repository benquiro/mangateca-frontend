function todayIso() {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

/** A title whose publication date is still ahead cannot be bought yet. */
export function isUpcoming(publicationDate?: string) {
  return publicationDate !== undefined && publicationDate > todayIso()
}
