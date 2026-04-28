import { Loader2, CheckCircle2, XCircle, Clock, FileText, Image, AlertCircle, HelpCircle, Search } from 'lucide-react'

export function Spinner({ className = 'w-6 h-6' }) {
  return <Loader2 className={`animate-spin text-blue-500 ${className}`} />
}

export function PageLoader() {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-3">
      <Spinner className="w-8 h-8" />
      <p className="text-sm text-slate-500">Loading...</p>
    </div>
  )
}

export function EmptyState({ icon: Icon = FileText, title = 'Kuch nahi mila', description = '', action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mb-4">
        <Icon className="w-8 h-8 text-slate-400" />
      </div>
      <h3 className="text-base font-semibold text-slate-700 mb-1">{title}</h3>
      {description && <p className="text-sm text-slate-500 max-w-xs">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

export function StatusBadge({ status }) {
  const map = {
    pending:  { cls: 'badge-pending',  icon: Clock,        label: 'Pending' },
    approved: { cls: 'badge-approved', icon: CheckCircle2, label: 'Approved' },
    rejected: { cls: 'badge-rejected', icon: XCircle,      label: 'Rejected' },
  }
  const { cls, icon: Icon, label } = map[status] || map.pending
  return <span className={cls}><Icon className="w-3 h-3" />{label}</span>
}

export function ContentBadge({ type }) {
  const map = {
    notes:               'bg-blue-100 text-blue-700',
    pyq:                 'bg-purple-100 text-purple-700',
    important_questions: 'bg-rose-100 text-rose-700',
    syllabus:            'bg-teal-100 text-teal-700',
  }
  const labels = {
    notes: 'Notes', pyq: 'PYQ',
    important_questions: 'Imp. Q',
    syllabus: 'Syllabus',
  }
  return <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${map[type] || 'bg-slate-100 text-slate-600'}`}>{labels[type] || type}</span>
}

export function FileIcon({ fileType, className = 'w-8 h-8' }) {
  const imgs = ['jpg','jpeg','png','gif','webp']
  if (imgs.includes(fileType?.toLowerCase())) return <Image className={`text-emerald-500 ${className}`} />
  return <FileText className={`text-blue-500 ${className}`} />
}

export function StatCard({ icon: Icon, label, value, color = 'blue', trend }) {
  const colors = {
    blue:   'bg-blue-50 text-blue-600',
    green:  'bg-emerald-50 text-emerald-600',
    amber:  'bg-amber-50 text-amber-600',
    red:    'bg-red-50 text-red-600',
    purple: 'bg-purple-50 text-purple-600',
    sky:    'bg-sky-50 text-sky-600',
  }
  return (
    <div className="card flex items-center gap-4">
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${colors[color]}`}>
        <Icon className="w-6 h-6" />
      </div>
      <div>
        <p className="text-2xl font-bold text-slate-800">{value}</p>
        <p className="text-sm text-slate-500">{label}</p>
        {trend !== undefined && <p className={`text-xs font-medium mt-0.5 ${trend >= 0 ? 'text-emerald-600':'text-red-500'}`}>{trend>=0?'+':''}{trend} today</p>}
      </div>
    </div>
  )
}

export function Modal({ open, onClose, title, children, maxWidth = 'max-w-lg' }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className={`bg-white rounded-2xl shadow-2xl w-full ${maxWidth} overflow-hidden`} style={{animation:'fadeUp .3s ease-out'}}>
        {title && (
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
            <h3 className="font-semibold text-slate-800">{title}</h3>
            <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"><XCircle className="w-5 h-5"/></button>
          </div>
        )}
        <div className="p-6">{children}</div>
      </div>
    </div>
  )
}

export function formatSize(bytes) {
  if (!bytes) return '0 B'
  const k = 1024, sizes = ['B','KB','MB','GB']
  const i = Math.floor(Math.log(bytes)/Math.log(k))
  return `${parseFloat((bytes/Math.pow(k,i)).toFixed(1))} ${sizes[i]}`
}

export function formatDate(d) {
  if (!d) return '—'
  return new Date(d).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'})
}

export function formatDateTime(d) {
  if (!d) return '—'
  return new Date(d).toLocaleString('en-IN',{day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'})
}

export function Alert({ type='info', message }) {
  const s = { info:'bg-blue-50 border-blue-200 text-blue-700', success:'bg-emerald-50 border-emerald-200 text-emerald-700', warning:'bg-amber-50 border-amber-200 text-amber-700', error:'bg-red-50 border-red-200 text-red-700' }
  const icons = { info: HelpCircle, success: CheckCircle2, warning: AlertCircle, error: XCircle }
  const Icon = icons[type]
  return (
    <div className={`flex items-start gap-3 px-4 py-3 rounded-xl border text-sm ${s[type]}`}>
      <Icon className="w-4 h-4 mt-0.5 flex-shrink-0" />
      <span>{message}</span>
    </div>
  )
}
