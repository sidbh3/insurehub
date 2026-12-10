export const formatINR = (n) => {
  if (n === null || n === undefined || Number.isNaN(Number(n))) return '—'
  return '₹' + Number(n).toLocaleString('en-IN')
}

export const formatINRCompact = (n) => {
  if (n === null || n === undefined) return '—'
  const num = Number(n)
  if (num >= 10000000) return `₹${(num / 10000000).toFixed(num % 10000000 === 0 ? 0 : 1)} Cr`
  if (num >= 100000) return `₹${(num / 100000).toFixed(num % 100000 === 0 ? 0 : 1)} L`
  if (num >= 1000) return `₹${(num / 1000).toFixed(1)}k`
  return formatINR(num)
}

export const formatDate = (iso) => {
  if (!iso) return '—'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

export const daysUntil = (iso) => {
  if (!iso) return null
  const diff = Math.ceil((new Date(iso) - new Date()) / (1000 * 60 * 60 * 24))
  return diff
}

export const maskPhone = (phone) => {
  if (!phone) return '—'
  const digits = String(phone).replace(/\D/g, '')
  if (digits.length < 4) return phone
  return `+91 ${'•'.repeat(5)} ${digits.slice(-5)}`
}
