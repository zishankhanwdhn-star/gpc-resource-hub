import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { adminAPI } from '../../services/api'
import AdminLayout from '../../components/Layout/AdminLayout'
import { StatCard, StatusBadge, ContentBadge, formatDate, formatSize, PageLoader, Modal } from '../../components/UI'
import toast from 'react-hot-toast'
import { Users, FileText, Clock, Download, Eye, BookMarked, CheckCircle2, XCircle, TrendingUp, AlertCircle, BarChart3, FileSearch, GraduationCap } from 'lucide-react'

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [pending, setPending] = useState([])
  const [loading, setLoading] = useState(true)
  const [rejectModal, setRejectModal] = useState(null)
  const [rejectReason, setRejectReason] = useState('')
  const [actioning, setActioning] = useState(null)

  const load = async () => {
    try {
      const [sr, pr] = await Promise.all([adminAPI.stats(), adminAPI.getPending()])
      setStats(sr.data); setPending(pr.data)
    } finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const approve = async id => {
    setActioning(id)
    try {
      await adminAPI.approve(id, { status:'approved' })
      toast.success('Approved!'); setPending(p => p.filter(x => x.id!==id))
      setStats(s => s ? { ...s, pending_approvals:s.pending_approvals-1, total_resources:s.total_resources+1 } : s)
    } catch { toast.error('Failed') } finally { setActioning(null) }
  }

  const reject = async () => {
    setActioning(rejectModal.id)
    try {
      await adminAPI.approve(rejectModal.id, { status:'rejected', rejection_reason:rejectReason })
      toast.success('Rejected.'); setPending(p => p.filter(x => x.id!==rejectModal.id))
      setStats(s => s ? { ...s, pending_approvals:s.pending_approvals-1 } : s)
      setRejectModal(null); setRejectReason('')
    } catch { toast.error('Failed') } finally { setActioning(null) }
  }

  if (loading) return <AdminLayout><PageLoader/></AdminLayout>

  return (
    <AdminLayout title="Admin Dashboard">
      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
        <StatCard icon={Users}       label="Students"     value={stats?.total_users||0}         color="blue"   trend={stats?.new_users_today}/>
        <StatCard icon={FileText}    label="Approved"     value={stats?.total_resources||0}     color="green"/>
        <StatCard icon={Clock}       label="Pending"      value={stats?.pending_approvals||0}   color="amber"/>
        <StatCard icon={Download}    label="Downloads"    value={stats?.total_downloads||0}     color="sky"/>
        <StatCard icon={Eye}         label="Views"        value={stats?.total_views||0}         color="purple"/>
        <StatCard icon={BookMarked}  label="Today"        value={stats?.resources_today||0}     color="red"    trend={stats?.resources_today}/>
      </div>

      {/* Quick nav */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
        {[
          { to:'/admin/resources', icon:BookMarked,   label:'Manage Resources', c:'text-blue-600 bg-blue-50' },
          { to:'/admin/users',     icon:Users,         label:'Manage Users',    c:'text-purple-600 bg-purple-50' },
          { to:'/admin/analytics', icon:TrendingUp,    label:'Analytics',       c:'text-emerald-600 bg-emerald-50' },
          { to:'/admin/academic',  icon:GraduationCap, label:'Academic Mgmt',   c:'text-amber-600 bg-amber-50' },
        ].map(item => (
          <Link key={item.to} to={item.to} className="card-hover flex items-center gap-3 text-sm font-semibold text-slate-700">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${item.c}`}><item.icon className="w-4 h-4"/></div>
            {item.label}
          </Link>
        ))}
      </div>

      {/* Pending */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="section-title flex items-center gap-2">
            <Clock className="w-5 h-5 text-amber-500"/>Pending Approvals
            {pending.length>0 && <span className="bg-amber-100 text-amber-700 text-xs font-bold px-2 py-0.5 rounded-full">{pending.length}</span>}
          </h2>
          <Link to="/admin/resources" className="text-xs text-blue-600 hover:underline">View all →</Link>
        </div>

        {pending.length===0
          ? <div className="card text-center py-12 text-slate-400"><CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto mb-3"/><p className="font-medium text-slate-600">Sab approve ho gaya! Koi pending nahi.</p></div>
          : <div className="space-y-3">{pending.map(r => (
              <div key={r.id} className="card hover:shadow-card-hover transition-all">
                <div className="flex items-start gap-4 flex-wrap">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start gap-2 flex-wrap">
                      <p className="font-semibold text-slate-800">{r.title}</p>
                      <ContentBadge type={r.content_type}/>
                    </div>
                    {r.description && <p className="text-sm text-slate-500 mt-0.5">{r.description}</p>}
                    <div className="flex flex-wrap gap-3 mt-2 text-xs text-slate-400">
                      <span>📄 {r.file_name}</span>
                      <span>📦 {formatSize(r.file_size)}</span>
                      <span>📅 {formatDate(r.created_at)}</span>
                      {r.uploader_name && <span>👤 {r.uploader_name}</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button onClick={() => approve(r.id)} disabled={actioning===r.id} className="btn-success text-xs">
                      <CheckCircle2 className="w-3.5 h-3.5"/>Approve
                    </button>
                    <button onClick={() => setRejectModal(r)} disabled={actioning===r.id} className="btn-danger text-xs">
                      <XCircle className="w-3.5 h-3.5"/>Reject
                    </button>
                  </div>
                </div>
              </div>
            ))}</div>
        }
      </div>

      {/* Reject modal */}
      <Modal open={!!rejectModal} onClose={() => { setRejectModal(null); setRejectReason('') }} title="Reject Resource">
        <div className="space-y-4">
          <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0"/>
            <span>Rejecting: <strong>"{rejectModal?.title}"</strong> — Student ko notification jayegi.</span>
          </div>
          <div>
            <label className="label">Rejection Reason</label>
            <textarea rows={3} className="input-field resize-none" placeholder="e.g. Duplicate file, Low quality..."
              value={rejectReason} onChange={e => setRejectReason(e.target.value)}/>
          </div>
          <div className="flex gap-3 justify-end">
            <button onClick={() => { setRejectModal(null); setRejectReason('') }} className="btn-secondary text-sm">Cancel</button>
            <button onClick={reject} disabled={actioning===rejectModal?.id} className="btn-danger text-sm">
              <XCircle className="w-4 h-4"/>Confirm Reject
            </button>
          </div>
        </div>
      </Modal>
    </AdminLayout>
  )
}
