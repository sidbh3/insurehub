import { SearchX, FileSearch, Inbox } from 'lucide-react'

export default function EmptyState({ title = 'Nothing here yet', description, action, icon = 'search' }) {
  const Icon = icon === 'file' ? FileSearch : icon === 'inbox' ? Inbox : SearchX
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-14 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white shadow-card">
        <Icon className="h-7 w-7 text-slate-400" />
      </span>
      <h3 className="mt-4 text-base font-bold text-brand-navy">{title}</h3>
      {description && <p className="mt-1 max-w-sm text-sm text-slate-500">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
