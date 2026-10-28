export function getStatus(donation) {
  if (new Date(donation.consumeBY) < new Date()) return 'expired'
  return donation.status || 'available'
}

export function formatDate(value, options = { month: 'short', day: 'numeric', year: 'numeric' }) {
  if (!value) return 'Not specified'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? 'Not specified' : date.toLocaleDateString(undefined, options)
}
