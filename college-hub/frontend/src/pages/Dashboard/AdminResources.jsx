import { useState, useEffect } from 'react'
import { adminAPI } from '../../services/api'
import AdminLayout from '../../components/Layout/AdminLayout'
import { StatusBadge, ContentBadge, formatDate, formatSize, PageLoader, EmptyState, Modal } from '../../components/UI'
import toast from 'react-hot-toast'
import { FileText, CheckCircle2, XCircle, Trash2, Search, AlertCircle } from 'lucide-react'

export default function AdminResources() {
  const [resources, setResources] = useState([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [rejectModal, setRejectModal] = useState(null)
  const [rejectReason, setRejectReason] = useState('')
  const [actioning, setActioning] = useState(null)

  const load = async (s) => {
    setLoading(true)
    const r = await adminAPI.allResources(s === 'all' ? null : s)
    setResources(r.data)
    setLoading(false)
  }

  useEffect(() => { load(statusFilter) }, [statusFilter])

  const filtered = resources.filter(r =>
    r.title.toLowerCase().includes(search.toLowerCase()) ||
    r.file_name.toLowerCase().includes(search.toLowerCase()) ||
    (r.uploader_name || '').toLowerCase().includes(search.toLowerCase())
  )

  const approve = async (id) => {
    setActioning(id)
    try { await adminAPI.approve(id, { status: 'approved' }); toast.success('Approved!'); load(statusFilter) }
    catch { toast.error('Failed') } finally { setActioning(null) }
  }

  const reject = async () => {
    setActioning(rejectModal.id)
    try {
      await adminAPI.approve(rejectModal.id, { status: 'rejected', rejection_reason: rejectReason })
      toast.success('Rejected.'); setRejectModal(null); setRejectReason(''); load(statusFilter)
    } catch { toast.error('Failed') } finally { setActioning(null) }
  }

  const del = async (id) => {
    if (!confirm('Delete permanently? Yeh undo nahi hoga.')) return
    try { await adminAPI.deleteResource(id); toast.success('Deleted'); load(statusFilter) }
    catch { toast.error('Failed') }
  }

  return (
    <AdminLayout title="Manage Resources">
      <div className="flex flex-wrap gap-3 items-center mb-6">
        <div className="flex gap-1.5 flex-wrap">
          {['all', 'pending', 'approved', 'rejected'].map(s => (
            <button key={s} onClick={() => setStatusFilter(s)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold capitalize transition-all ${statusFilter === s ? 'bg-blue-600 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
              {s}
            </button>
          ))}
        </div>
        <div className="relative ml-auto">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className="input-field pl-9 w-56" placeholder="Search resources..."
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      {loading ? <PageLoader /> : filtered.length === 0 ? <EmptyState icon={FileText} title="Koi resource nahi mila" /> : (
        <div className="card overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Title</th><th>Type</th><th>Uploader</th>
                  <th>Size</th><th>Date</th><th>Stats</th><th>Status</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(r => (
                  <tr key={r.id}>
                    <td>
                      <p className="font-medium text-slate-800 text-sm">{r.title}</p>
                      <p className="text-xs text-slate-400">{r.file_name}</p>
                    </td>
                    <td><ContentBadge type={r.content_type} /></td>
                    <td><p className="text-sm text-slate-700">{r.uploader_name || '—'}</p></td>
                    <td className="text-sm text-slate-500">{formatSize(r.file_size)}</td>
                    <td className="text-sm text-slate-500">{formatDate(r.created_at)}</td>
                    <td className="text-xs text-slate-500">👁 {r.view_count} · ⬇ {r.download_count}</td>
                    <td><StatusBadge status={r.status} /></td>
                    <td>
                      <div className="flex items-center gap-1.5">
                        {r.status === 'pending' && <>
                          <button onClick={() => approve(r.id)} disabled={actioning === r.id} title="Approve"
                            className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-100 transition-colors">
                            <CheckCircle2 className="w-4 h-4" />
                          </button>
                          <button onClick={() => setRejectModal(r)} title="Reject"
                            className="p-1.5 rounded-lg bg-red-50 text-red-500 hover:bg-red-100 transition-colors">
                            <XCircle className="w-4 h-4" />
                          </button>
                        </>}
                        <button onClick={() => del(r.id)} title="Delete"
                          className="p-1.5 rounded-lg bg-slate-50 text-slate-400 hover:bg-red-50 hover:text-red-500 transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal open={!!rejectModal} onClose={() => { setRejectModal(null); setRejectReason('') }} title="Reject Resource">
        <div className="space-y-4">
          <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <span>Rejecting: <strong>"{rejectModal?.title}"</strong></span>
          </div>
          <div>
            <label className="label">Rejection Reason</label>
            <textarea rows={3} className="input-field resize-none" placeholder="e.g. Duplicate, low quality..."
              value={rejectReason} onChange={e => setRejectReason(e.target.value)} />
          </div>
          <div className="flex gap-3 justify-end">
            <button onClick={() => { setRejectModal(null); setRejectReason('') }} className="btn-secondary text-sm">Cancel</button>
            <button onClick={reject} className="btn-danger text-sm"><XCircle className="w-4 h-4" />Confirm Reject</button>
          </div>
        </div>
      </Modal>
    </AdminLayout>
  )
}
