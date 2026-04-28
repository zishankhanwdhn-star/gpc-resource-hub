import { useState, useEffect } from 'react'
import { academicAPI, adminAPI } from '../../services/api'
import api from '../../services/api'
import AdminLayout from '../../components/Layout/AdminLayout'
import { PageLoader, EmptyState, Modal } from '../../components/UI'
import toast from 'react-hot-toast'
import {
  GraduationCap, Plus, Trash2, ChevronRight, BookOpen,
  Layers, Book, AlignLeft, CheckCircle2
} from 'lucide-react'

// ── Branch icons ──────────────────────────────────────────────────────────────
const branchColors = {
  CSE:'bg-blue-100 text-blue-700', ME:'bg-orange-100 text-orange-700',
  EE:'bg-yellow-100 text-yellow-700', CE:'bg-slate-200 text-slate-700',
  EC:'bg-purple-100 text-purple-700', IT:'bg-emerald-100 text-emerald-700',
}

export default function AdminAcademic() {
  const [branches, setBranches]     = useState([])
  const [semesters, setSemesters]   = useState([])
  const [subjects, setSubjects]     = useState([])
  const [units, setUnits]           = useState([])
  const [selBranch, setSelBranch]   = useState(null)
  const [selSem, setSelSem]         = useState(null)
  const [selSubject, setSelSubject] = useState(null)
  const [loading, setLoading]       = useState(true)

  // Modals
  const [addBranchModal, setAddBranchModal]   = useState(false)
  const [addSubjectModal, setAddSubjectModal] = useState(false)
  const [addUnitModal, setAddUnitModal]       = useState(false)
  const [syllabusList, setSyllabusList]       = useState([])
  const [syllabusModal, setSyllabusModal]     = useState(false)
  const [saving, setSaving]                   = useState(false)

  const [branchForm, setBranchForm]   = useState({ name:'', code:'', description:'' })
  const [subjectForm, setSubjectForm] = useState({ name:'', code:'' })
  const [unitForm, setUnitForm]       = useState({ title:'', description:'' })

  useEffect(() => {
    academicAPI.getBranches().then(r => setBranches(r.data)).finally(() => setLoading(false))
  }, [])

  const loadSemesters = async (branch) => {
    setSelBranch(branch); setSelSem(null); setSubjects([]); setSelSubject(null); setUnits([])
    const r = await academicAPI.getSemesters(branch.id)
    setSemesters(r.data)
  }

  const loadSubjects = async (sem) => {
    setSelSem(sem); setSelSubject(null); setUnits([])
    const r = await academicAPI.getSubjects(sem.id)
    setSubjects(r.data)
  }

  const loadUnits = async (subj) => {
    setSelSubject(subj)
    const r = await academicAPI.getUnits(subj.id)
    setUnits(r.data)
  }

  // ── Add Branch ──────────────────────────────────────────────────────────────
  const addBranch = async () => {
    if (!branchForm.name || !branchForm.code) { toast.error('Name aur Code dono chahiye'); return }
    setSaving(true)
    try {
      await api.post('/api/admin/academic/branch/', branchForm)
      toast.success('Branch added!')
      setAddBranchModal(false)
      setBranchForm({ name:'', code:'', description:'' })
      const r = await academicAPI.getBranches(); setBranches(r.data)
    } catch (e) { toast.error(e.response?.data?.detail || 'Failed') }
    finally { setSaving(false) }
  }

  // ── Add Subject ─────────────────────────────────────────────────────────────
  const addSubject = async () => {
    if (!selSem || !subjectForm.name) return
    setSaving(true)
    try {
      await adminAPI.createSubject({ ...subjectForm, semester_id: selSem.id })
      toast.success('Subject added!')
      setAddSubjectModal(false); setSubjectForm({ name:'', code:'' })
      const r = await academicAPI.getSubjects(selSem.id); setSubjects(r.data)
    } catch (e) { toast.error(e.response?.data?.detail || 'Failed') }
    finally { setSaving(false) }
  }

  // ── Add Unit ────────────────────────────────────────────────────────────────
  const addUnit = async () => {
    if (!selSubject || !unitForm.title) return
    setSaving(true)
    try {
      await adminAPI.createUnit({ ...unitForm, subject_id: selSubject.id, number: units.length + 1 })
      toast.success('Unit added!')
      setAddUnitModal(false); setUnitForm({ title:'', description:'' })
      const r = await academicAPI.getUnits(selSubject.id); setUnits(r.data)
    } catch (e) { toast.error(e.response?.data?.detail || 'Failed') }
    finally { setSaving(false) }
  }

  // ── Delete Subject ──────────────────────────────────────────────────────────
  const deleteSubject = async (id) => {
    if (!confirm('Subject aur iske saare units delete honge. Confirm?')) return
    try {
      await api.delete(`/api/admin/academic/subjects/${id}/`)
      toast.success('Deleted')
      const r = await academicAPI.getSubjects(selSem.id); setSubjects(r.data)
      if (selSubject?.id === id) { setSelSubject(null); setUnits([]) }
    } catch { toast.error('Failed') }
  }

  // ── Delete Unit ─────────────────────────────────────────────────────────────
  const deleteUnit = async (id) => {
    if (!confirm('Unit delete hoga. Confirm?')) return
    try {
      await api.delete(`/api/admin/academic/units/${id}/`)
      toast.success('Deleted')
      const r = await academicAPI.getUnits(selSubject.id); setUnits(r.data)
    } catch { toast.error('Failed') }
  }

  if (loading) return <AdminLayout title="Academic Management"><PageLoader /></AdminLayout>

  return (
    <AdminLayout title="Academic Management">
      <p className="text-slate-500 text-sm mb-6">
        Branches, Semesters, Subjects, Units — sab yahan se manage karo.
        Admin se subject aur unit add/delete karo. Semesters automatically bante hain branch ke saath.
      </p>

      {/* Top Actions */}
      <div className="flex flex-wrap gap-3 mb-6">
        <button onClick={() => setAddBranchModal(true)} className="btn-primary text-sm">
          <Plus className="w-4 h-4"/>New Branch
        </button>
        {selSem && (
          <button onClick={() => setAddSubjectModal(true)} className="btn-secondary text-sm">
            <Plus className="w-4 h-4"/>Add Subject to Sem {selSem.number}
          </button>
        )}
        {selSubject && (
          <button onClick={() => setAddUnitModal(true)} className="btn-secondary text-sm">
            <Plus className="w-4 h-4"/>Add Unit to {selSubject.name}
          </button>
        )}
      </div>

      {/* 4-column layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">

        {/* ── Column 1: Branches ─────────────────────────────────────────────── */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="section-title flex items-center gap-2"><GraduationCap className="w-4 h-4 text-blue-600"/>Branches</h3>
            <span className="text-xs text-slate-400">{branches.length}</span>
          </div>
          <div className="space-y-1.5 max-h-[500px] overflow-y-auto pr-1">
            {branches.map(b => (
              <button key={b.id} onClick={() => loadSemesters(b)}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl border-2 text-left transition-all ${selBranch?.id===b.id?'border-blue-500 bg-blue-50':'border-slate-200 bg-white hover:border-blue-200 hover:bg-slate-50'}`}>
                <span className={`text-xs font-bold px-2 py-1 rounded-lg flex-shrink-0 ${branchColors[b.code]||'bg-slate-100 text-slate-600'}`}>{b.code}</span>
                <span className="flex-1 text-sm font-medium text-slate-800 truncate">{b.name}</span>
                {selBranch?.id===b.id && <ChevronRight className="w-3.5 h-3.5 text-blue-500 flex-shrink-0"/>}
              </button>
            ))}
            {branches.length === 0 && <EmptyState title="No branches" description="Add a branch first"/>}
          </div>
        </div>

        {/* ── Column 2: Semesters ────────────────────────────────────────────── */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="section-title flex items-center gap-2"><Layers className="w-4 h-4 text-purple-600"/>Semesters</h3>
            {selBranch && <span className="text-xs text-slate-400">{semesters.length} sems</span>}
          </div>
          {!selBranch
            ? <div className="card text-center py-8 text-slate-400 text-xs">← Branch select karo</div>
            : <div className="grid grid-cols-3 gap-1.5">
                {semesters.map(s => (
                  <button key={s.id} onClick={() => loadSubjects(s)}
                    className={`py-3.5 rounded-xl border-2 font-bold text-sm transition-all ${selSem?.id===s.id?'border-blue-500 bg-blue-50 text-blue-700':'border-slate-200 bg-white text-slate-700 hover:border-blue-200'}`}>
                    <div className="text-[10px] text-slate-400 font-normal mb-0.5">SEM</div>
                    {s.number}
                  </button>
                ))}
              </div>
          }
          {selBranch && semesters.length === 0 && (
            <div className="card text-center py-6">
              <p className="text-xs text-slate-400">Koi semester nahi</p>
              <p className="text-xs text-slate-400 mt-1">Seed run karo: python manage.py seed</p>
            </div>
          )}
        </div>

        {/* ── Column 3: Subjects ─────────────────────────────────────────────── */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="section-title flex items-center gap-2"><Book className="w-4 h-4 text-emerald-600"/>Subjects</h3>
            {selSem && <span className="text-xs text-slate-400">{subjects.length}</span>}
          </div>
          {!selSem
            ? <div className="card text-center py-8 text-slate-400 text-xs">← Semester select karo</div>
            : subjects.length === 0
              ? <div className="card text-center py-8">
                  <p className="text-xs text-slate-400 mb-3">Koi subject nahi</p>
                  <button onClick={() => setAddSubjectModal(true)} className="btn-primary text-xs px-3 py-1.5">
                    <Plus className="w-3.5 h-3.5"/>Add Subject
                  </button>
                </div>
              : <div className="space-y-1.5 max-h-[460px] overflow-y-auto pr-1">
                  {subjects.map(s => (
                    <div key={s.id}
                      className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border-2 transition-all group ${selSubject?.id===s.id?'border-emerald-500 bg-emerald-50':'border-slate-200 bg-white hover:border-emerald-200'}`}>
                      <button onClick={() => loadUnits(s)} className="flex items-center gap-2 flex-1 min-w-0 text-left">
                        <BookOpen className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0"/>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-slate-800 truncate">{s.name}</p>
                          {s.code && <p className="text-[10px] text-slate-400">{s.code}</p>}
                        </div>
                      </button>
                      <button onClick={() => deleteSubject(s.id)}
                        className="p-1 rounded-lg text-slate-300 hover:text-red-500 hover:bg-red-50 transition-colors flex-shrink-0 opacity-0 group-hover:opacity-100">
                        <Trash2 className="w-3.5 h-3.5"/>
                      </button>
                    </div>
                  ))}
                </div>
          }
        </div>

        {/* ── Column 4: Units ────────────────────────────────────────────────── */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="section-title flex items-center gap-2"><AlignLeft className="w-4 h-4 text-amber-600"/>Units</h3>
            {selSubject && <span className="text-xs text-slate-400">{units.length}</span>}
          </div>
          {!selSubject
            ? <div className="card text-center py-8 text-slate-400 text-xs">← Subject select karo</div>
            : units.length === 0
              ? <div className="card text-center py-8">
                  <p className="text-xs text-slate-400 mb-3">Koi unit nahi</p>
                  <button onClick={() => setAddUnitModal(true)} className="btn-primary text-xs px-3 py-1.5">
                    <Plus className="w-3.5 h-3.5"/>Add Unit
                  </button>
                </div>
              : <div className="space-y-1.5 max-h-[460px] overflow-y-auto pr-1">
                  {units.map(u => (
                    <div key={u.id} className="flex items-center gap-2 px-3 py-2.5 rounded-xl border border-slate-200 bg-white group hover:border-amber-200 hover:bg-amber-50/30 transition-all">
                      <span className="w-6 h-6 rounded-lg bg-amber-100 text-amber-700 font-bold flex items-center justify-center text-[10px] flex-shrink-0">{u.number}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-slate-800 truncate">{u.title}</p>
                        <p className="text-[10px] text-slate-400">{u.resource_count||0} resources</p>
                      </div>
                      <button onClick={() => deleteUnit(u.id)}
                        className="p-1 rounded-lg text-slate-300 hover:text-red-500 hover:bg-red-50 transition-colors flex-shrink-0 opacity-0 group-hover:opacity-100">
                        <Trash2 className="w-3.5 h-3.5"/>
                      </button>
                    </div>
                  ))}
                </div>
          }
        </div>
      </div>

      {/* ── Info Box ───────────────────────────────────────────────────────────── */}
      <div className="mt-8 bg-blue-50 border border-blue-200 rounded-2xl p-5">
        <h3 className="font-semibold text-blue-800 mb-3 flex items-center gap-2"><CheckCircle2 className="w-4 h-4"/>Important Notes</h3>
        <ul className="space-y-1.5 text-sm text-blue-700">
          <li>• Branch add karne ke baad automatically 6 semesters ban jaate hain</li>
          <li>• Subject delete karne se uske saare units bhi delete honge</li>
          <li>• Unit delete karne se uploaded resources bhi hata dene honge (manually)</li>
          <li>• Column mein hover karo → delete button dikhega</li>
          <li>• Existing branches: CSE mein CSE ke saare subjects aur units already hain (seed se)</li>
        </ul>
      </div>

      {/* ── Add Branch Modal ───────────────────────────────────────────────────── */}
      <Modal open={addBranchModal} onClose={() => setAddBranchModal(false)} title="New Branch Add Karo">
        <div className="space-y-4">
          <div>
            <label className="label">Branch Name *</label>
            <input className="input-field" placeholder="e.g. Mechanical Engineering"
              value={branchForm.name} onChange={e => setBranchForm(p=>({...p,name:e.target.value}))}/>
          </div>
          <div>
            <label className="label">Branch Code *</label>
            <input className="input-field" placeholder="e.g. ME (max 10 chars)"
              value={branchForm.code} onChange={e => setBranchForm(p=>({...p,code:e.target.value.toUpperCase()}))} maxLength={10}/>
          </div>
          <div>
            <label className="label">Description</label>
            <textarea rows={2} className="input-field resize-none" placeholder="Optional description"
              value={branchForm.description} onChange={e => setBranchForm(p=>({...p,description:e.target.value}))}/>
          </div>
          <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-xs text-amber-700">
            Branch add hone ke baad automatically Semester 1-6 ban jaayenge. Phir subjects aur units add kar sakte ho.
          </div>
          <div className="flex gap-3 justify-end">
            <button onClick={() => setAddBranchModal(false)} className="btn-secondary text-sm">Cancel</button>
            <button onClick={addBranch} disabled={saving || !branchForm.name || !branchForm.code} className="btn-primary text-sm">
              <Plus className="w-4 h-4"/>Add Branch
            </button>
          </div>
        </div>
      </Modal>

      {/* ── Add Subject Modal ──────────────────────────────────────────────────── */}
      <Modal open={addSubjectModal} onClose={() => setAddSubjectModal(false)} title={`Subject Add — Sem ${selSem?.number} (${selBranch?.code})`}>
        <div className="space-y-4">
          <div>
            <label className="label">Subject Name *</label>
            <input className="input-field" placeholder="e.g. Data Structures"
              value={subjectForm.name} onChange={e => setSubjectForm(p=>({...p,name:e.target.value}))}/>
          </div>
          <div>
            <label className="label">Subject Code</label>
            <input className="input-field" placeholder="e.g. CS-201"
              value={subjectForm.code} onChange={e => setSubjectForm(p=>({...p,code:e.target.value}))}/>
          </div>
          <div className="flex gap-3 justify-end">
            <button onClick={() => setAddSubjectModal(false)} className="btn-secondary text-sm">Cancel</button>
            <button onClick={addSubject} disabled={saving || !subjectForm.name} className="btn-primary text-sm">
              <Plus className="w-4 h-4"/>Add Subject
            </button>
          </div>
        </div>
      </Modal>

      {/* ── Add Unit Modal ─────────────────────────────────────────────────────── */}
      <Modal open={addUnitModal} onClose={() => setAddUnitModal(false)} title={`Unit Add — ${selSubject?.name}`}>
        <div className="space-y-4">
          <div>
            <label className="label">Unit Title *</label>
            <input className="input-field" placeholder="e.g. Arrays and Linked Lists"
              value={unitForm.title} onChange={e => setUnitForm(p=>({...p,title:e.target.value}))}/>
          </div>
          <div>
            <label className="label">Description</label>
            <textarea rows={2} className="input-field resize-none" placeholder="Optional"
              value={unitForm.description} onChange={e => setUnitForm(p=>({...p,description:e.target.value}))}/>
          </div>
          <p className="text-xs text-slate-400">Will be created as Unit {units.length + 1}</p>
          <div className="flex gap-3 justify-end">
            <button onClick={() => setAddUnitModal(false)} className="btn-secondary text-sm">Cancel</button>
            <button onClick={addUnit} disabled={saving || !unitForm.title} className="btn-primary text-sm">
              <Plus className="w-4 h-4"/>Add Unit
            </button>
          </div>
        </div>
      </Modal>
    </AdminLayout>
  )
}
