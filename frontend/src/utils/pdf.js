import { formatINR, formatDate } from './format'

// Generates a clearly-marked SAMPLE / DEMO policy document client-side.
// Opens a print-friendly window the user can save as PDF. No real insurance.
export function downloadPolicyPdf(policy) {
  const p = policy || {}
  const html = `<!doctype html><html><head><meta charset="utf-8"><title>Sample Policy ${p.policyNo || ''}</title>
  <style>
    body { font-family: Arial, sans-serif; color: #0B1F3A; margin: 40px; }
    .banner { background: #FEF3C7; border: 2px dashed #D97706; color: #92400E; padding: 14px; text-align: center; font-weight: bold; margin-bottom: 24px; }
    h1 { font-size: 22px; } h2 { font-size: 15px; margin-top: 24px; border-bottom: 1px solid #ccc; padding-bottom: 4px; }
    table { width: 100%; border-collapse: collapse; margin-top: 8px; }
    td { padding: 7px 10px; border: 1px solid #ddd; font-size: 14px; }
    td:first-child { font-weight: bold; background: #F8FAFC; width: 40%; }
    .foot { margin-top: 32px; font-size: 12px; color: #64748B; }
  </style></head><body>
  <div class="banner">SAMPLE / DEMO POLICY — NOT REAL INSURANCE<br/>This document is generated for demonstration only and has no legal validity.</div>
  <h1>InsureHub — Policy Schedule (Sample)</h1>
  <p>Policy Number: <strong>${p.policyNo || 'IH-SAMPLE-000000'}</strong></p>
  <h2>Policy Details</h2>
  <table>
    <tr><td>Policy Holder</td><td>${p.holderName || 'Demo User'}</td></tr>
    <tr><td>Plan</td><td>${p.planName || '—'}</td></tr>
    <tr><td>Provider</td><td>${p.provider || '—'}</td></tr>
    <tr><td>Category</td><td>${p.category || '—'}</td></tr>
    <tr><td>Sum Insured / Coverage</td><td>${formatINR(p.coverage)}</td></tr>
    <tr><td>Annual Premium</td><td>${formatINR(p.premium)}</td></tr>
    <tr><td>Policy Start Date</td><td>${formatDate(p.startDate)}</td></tr>
    <tr><td>Policy End Date</td><td>${formatDate(p.endDate)}</td></tr>
    <tr><td>Status</td><td>${p.status || 'Active'}</td></tr>
  </table>
  <h2>Important Notes</h2>
  <p>This is a SAMPLE policy document produced by the InsureHub demo application. It is not a real insurance contract, does not provide coverage, and no premium has been charged. All providers, plans and figures shown are fictional sample data.</p>
  <p class="foot">InsureHub (Demo) • Generated on ${new Date().toLocaleDateString('en-IN')} • SAMPLE / DEMO POLICY — NOT REAL INSURANCE</p>
  </body></html>`

  const blob = new Blob([html], { type: 'text/html' })
  const url = URL.createObjectURL(blob)
  const win = window.open(url, '_blank')
  if (win) {
    win.addEventListener('load', () => {
      setTimeout(() => win.print(), 300)
    })
  } else {
    // Popup blocked — fall back to downloading the HTML file
    const a = document.createElement('a')
    a.href = url
    a.download = `InsureHub-SAMPLE-Policy-${p.policyNo || 'demo'}.html`
    a.click()
  }
  setTimeout(() => URL.revokeObjectURL(url), 10000)
}
