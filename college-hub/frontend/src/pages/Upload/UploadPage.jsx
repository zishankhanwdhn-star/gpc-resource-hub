import { useState, useEffect, useCallback } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { useDropzone } from 'react-dropzone'
import { academicAPI, resourceAPI } from '../../services/api'
import Header from '../../components/Layout/Header'
import { Alert } from '../../components/UI'
import toast from 'react-hot-toast'
import { Upload, File, X, AlertCircle } from 'lucide-react'

const CONTENT_TYPES = [
  { value:'notes',               label:'📝 Notes' },
  { value:'pyq',                 label:'📋 Previous Year Questions' },
  { value:'important_questions', label:'⭐ Important Questions' },
  { value:'syllabus',            label:'📚 Syllabus' },
]

export default function UploadPage() {
  const [sp] = useSearchParams()
  const [branches, setBranches] = useState([])
  const [semesters, setSemesters] = useState([])
  const [subjects, setSubjects] = useState([])
  const [units, setUnits] = useState([])
  const [selBranch, setSelBranch] = useState('')
  const [selSem, setSelSem] = useState('')
  const [selSubject, setSelSubject] = useState('')
  const [selUnit, setSelUnit] = useState(sp.get('unit') || '')
  const [form, setForm] = useState({ title:'', description:'', content_type:'notes' })
  const [file, setFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  useEffect(() => { academicAPI.getBranches().then(r => setBranches(r.data)) }, [])

  useEffect(() => {
    if (selBranch) { academicAPI.getSemesters(selBranch).then(r => setSemesters(r.data)); setSelSem(''); setSubjects([]); setSelSubject(''); setUnits([]); if(!sp.get('unit')) setSelUnit('') }
    else setSemesters([])
  }, [selBranch])

  useEffect(() => {
    if (selSem) { academicAPI.getSubjects(selSem).then(r => setSubjects(r.data)); setSelSubject(''); setUnits([]); if(!sp.get('unit')) setSelUnit('') }
    else setSubjects([])
  }, [selSem])

  useEffect(() => {
    if (selSubject) { academicAPI.getUnits(selSubject).then(r => setUnits(r.data)); if(!sp.get('unit')) setSelUnit('') }
    else setUnits([])
  }, [selSubject])

  const onDrop = useCallback((acc, rej) => {
    if (rej.length > 0) { toast.error('File allowed nahi hai. PDF, JPG, PNG, DOC hi upload karo.'); return }
    if (acc.length > 0) setFile(acc[0])
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf':['.pdf'], 'image/*':['.jpg','.jpeg','.png'], 'application/msword':['.doc'], 'application/vnd.openxmlformats-officedocument.wordprocessingml.document':['.docx'] },
    maxFiles: 1, maxSize: 10*1024*1024,
  })

  const handleSubmit = async e => {
    e.preventDefault()
    if (!file) { toast.error('File select karo'); return }
    if (!selUnit) { toast.error('Unit select karo'); return }
    const fd = new FormData()
    fd.append('title', form.title)
    fd.append('description', form.description)
    fd.append('unit_id', selUnit)
    fd.append('content_type', form.content_type)
    fd.append('file', file)
    setLoading(true)
    try {
      await resourceAPI.upload(fd)
      setSuccess(true); toast.success('Upload submit ho gaya! Admin review karega.')
      setFile(null); setForm({ title:'', description:'', content_type:'notes' })
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Upload failed')
    } finally { setLoading(false) }
  }

  const fmtSize = b => b < 1024*1024 ? `${(b/1024).toFixed(0)} KB` : `${(b/(1024*1024)).toFixed(1)} MB`

  return (
    <div className="min-h-screen bg-slate-50">
      <Header/>
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
        <div className="mb-6">
          <h1 className="page-title flex items-center gap-2"><Upload className="w-7 h-7 text-blue-600"/>Upload Resource</h1>
          <p className="text-slate-500 text-sm mt-1">Apne notes share karo — admin approval ke baad live hoga</p>
        </div>

        {success && <Alert type="success" message="File submit ho gayi! Admin approve karne ke baad visible hogi."/>}

        <form onSubmit={handleSubmit} className="card space-y-5 mt-4">
          {/* Location */}
          <div>
            <h3 className="text-sm font-semibold text-slate-700 mb-3">📍 Location Select Karo</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="label">Branch *</label>
                <select className="select-field" value={selBranch} onChange={e => setSelBranch(e.target.value)} required>
                  <option value="">Select Branch</option>
                  {branches.map(b => <option key={b.id} value={b.id}>{b.code} — {b.name}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Semester *</label>
                <select className="select-field" value={selSem} onChange={e => setSelSem(e.target.value)} required disabled={!selBranch}>
                  <option value="">Select Semester</option>
                  {semesters.map(s => <option key={s.id} value={s.id}>Semester {s.number}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Subject *</label>
                <select className="select-field" value={selSubject} onChange={e => setSelSubject(e.target.value)} required disabled={!selSem}>
                  <option value="">Select Subject</option>
                  {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Unit *</label>
                <select className="select-field" value={selUnit} onChange={e => setSelUnit(e.target.value)} required disabled={!selSubject && !sp.get('unit')}>
                  <option value="">Select Unit</option>
                  {units.map(u => <option key={u.id} value={u.id}>Unit {u.number}: {u.title}</option>)}
                </select>
              </div>
            </div>
          </div>
          <hr className="border-slate-100"/>
          {/* Details */}
          <div>
            <h3 className="text-sm font-semibold text-slate-700 mb-3">📄 Resource Details</h3>
            <div className="space-y-3">
              <div>
                <label className="label">Title *</label>
                <input type="text" required className="input-field" placeholder="e.g. Unit 3 Complete Notes"
                  value={form.title} onChange={e => setForm(p=>({...p,title:e.target.value}))}/>
              </div>
              <div>
                <label className="label">Description</label>
                <textarea rows={2} className="input-field resize-none" placeholder="Optional"
                  value={form.description} onChange={e => setForm(p=>({...p,description:e.target.value}))}/>
              </div>
              <div>
                <label className="label">Content Type *</label>
                <select className="select-field" value={form.content_type} onChange={e => setForm(p=>({...p,content_type:e.target.value}))}>
                  {CONTENT_TYPES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                </select>
              </div>
            </div>
          </div>
          <hr className="border-slate-100"/>
          {/* File */}
          <div>
            <h3 className="text-sm font-semibold text-slate-700 mb-3">📎 File Upload</h3>
            {!file ? (
              <div {...getRootProps()} className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${isDragActive?'border-blue-400 bg-blue-50':'border-slate-200 hover:border-blue-300 hover:bg-slate-50'}`}>
                <input {...getInputProps()}/>
                <Upload className="w-8 h-8 text-blue-400 mx-auto mb-2"/>
                <p className="text-sm font-medium text-slate-700 mb-1">{isDragActive?'Drop karo':'Drag & drop ya click karo'}</p>
                <p className="text-xs text-slate-400">PDF, JPG, PNG, DOC, DOCX · Max 10MB</p>
              </div>
            ) : (
              <div className="flex items-center gap-3 px-4 py-3 bg-emerald-50 border border-emerald-200 rounded-xl">
                <File className="w-8 h-8 text-emerald-600 flex-shrink-0"/>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-800 truncate">{file.name}</p>
                  <p className="text-xs text-slate-500">{fmtSize(file.size)}</p>
                </div>
                <button type="button" onClick={() => setFile(null)} className="p-1.5 rounded-lg hover:bg-red-100 text-slate-400 hover:text-red-500 transition-colors">
                  <X className="w-4 h-4"/>
                </button>
              </div>
            )}
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-xs text-amber-700 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0"/>
            Admin review ke baad file visible hogi. Notification aayegi approve/reject hone pe.
          </div>

          <button type="submit" disabled={loading||!file} className="btn-primary w-full justify-center">
            {loading ? 'Uploading...' : <><Upload className="w-4 h-4"/>Submit for Approval</>}
          </button>
        </form>
        <div className="mt-4 text-center">
          <Link to="/dashboard" className="text-sm text-blue-600 hover:underline">My uploads dekhne ke liye →</Link>
        </div>
      </div>
    </div>
  )
}
