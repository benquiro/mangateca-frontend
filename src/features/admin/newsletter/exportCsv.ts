import { exportActiveNewsletterSubscriptions } from '@/shared/api/generated/endpoints/admin-newsletter/admin-newsletter'

/** Downloads the active subscribers as `newsletter-subscriptions.csv` (the newsletter is sent from an external tool). */
export async function downloadActiveSubscribers() {
  const csv = await exportActiveNewsletterSubscriptions()
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = 'newsletter-subscriptions.csv'
  link.click()
  URL.revokeObjectURL(url)
}
