import { Link } from 'react-router-dom'
import { BookOpen, Upload, Shield, Star, Users, Download, ArrowRight, Cpu, Zap, Wrench, Building2, Radio, Laptop } from 'lucide-react'
import Header from '../components/Layout/Header'
import collegeImg from "../assets/college.jpg"; // ✅ ADD

const branches = [
  { name:'Computer Science Engineering', code:'CSE', icon:Cpu,      grad:'from-blue-500 to-cyan-500' },
  { name:'Mechanical Engineering',        code:'ME',  icon:Wrench,   grad:'from-orange-500 to-amber-500' },
  { name:'Electrical Engineering',        code:'EE',  icon:Zap,      grad:'from-yellow-500 to-orange-500' },
  { name:'Civil Engineering',             code:'CE',  icon:Building2,grad:'from-slate-500 to-slate-700' },
  { name:'Electronics & Communication',   code:'EC',  icon:Radio,    grad:'from-purple-500 to-pink-500' },
  { name:'Information Technology',        code:'IT',  icon:Laptop,   grad:'from-emerald-500 to-teal-500' },
]

const features = [
  { icon:BookOpen, title:'Unit-wise Notes',       desc:'Har subject ke unit wise notes, PYQ, syllabus sab ek jagah.' },
  { icon:Star,     title:'Important Questions',   desc:'Curated important questions aur PYQ har unit ke liye.' },
  { icon:Upload,   title:'Student Uploads',       desc:'Apne notes upload karo aur doosron ki madad karo.' },
  { icon:Shield,   title:'Admin Verified',        desc:'Har material admin se approve hone ke baad dikhta hai.' },
  { icon:Download, title:'Free Downloads',        desc:'PDF, question papers, notes — bilkul free.' },
  { icon:Users,    title:'Community Driven',      desc:'Students ke liye, students ne banaya — GPC Waidhan.' },
]

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      <Header />

      {/* Hero */}
      <section 
        className="relative bg-gradient-to-br from-blue-800 via-blue-700 to-sky-600 text-white"
        style={{
          backgroundImage: `url(${collegeImg})`,
          backgroundSize: "cover",
          backgroundPosition: "center"
        }}
      >
        {/* ✅ ADD overlay */}
        <div className="absolute inset-0 bg-black/50"></div>

        {/* ✅ z-index add */}
        <div className="relative z-10 max-w-6xl mx-auto px-6 py-20 md:py-28">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm border border-white/20 rounded-full px-4 py-1.5 mb-6">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"/>
              <span className="text-sm font-medium">Government Polytechnic College Waidhan</span>
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-5">
              Student Resource <span className="block text-sky-300">Portal</span>
            </h1>
            <p className="text-lg text-blue-100 mb-8 max-w-xl leading-relaxed">
              Notes, PYQ, Important Questions aur Syllabus — Branch, Semester, Subject, Unit wise organized.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link to="/resources" className="inline-flex items-center gap-2 bg-white text-blue-700 font-bold px-6 py-3 rounded-2xl hover:bg-blue-50 transition-all shadow-lg active:scale-[0.98]">
                <BookOpen className="w-5 h-5"/>Explore Resources<ArrowRight className="w-4 h-4"/>
              </Link>
              <Link to="/register" className="inline-flex items-center gap-2 bg-white/15 border border-white/30 text-white font-semibold px-6 py-3 rounded-2xl hover:bg-white/25 transition-all active:scale-[0.98]">
                <Upload className="w-5 h-5"/>Upload Materials
              </Link>
            </div>
          </div>
        </div>

        <div className="border-t border-white/15 bg-white/10 relative z-10">
          <div className="max-w-6xl mx-auto px-6 py-5">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[['6','Branches'],['36','Semesters'],['200+','Subjects'],['1000+','Units']].map(([v,l]) => (
                <div key={l} className="text-center">
                  <p className="text-2xl font-bold">{v}</p>
                  <p className="text-sm text-blue-200">{l}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Branches */}
      <section className="max-w-6xl mx-auto px-6 py-16 bg-gradient-to-br from-blue-100 via-white to-sky-100 rounded-2xl">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold text-slate-800 mb-3">Branch Wise Browse Karo</h2>
          <p className="text-slate-500">Apna branch choose karo — semester, subject, unit sab milega</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {branches.map(b => {
            const Icon = b.icon
            return (
              <Link key={b.code} to={`/resources?branch=${b.code}`} className="card-hover group">
                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${b.grad} flex items-center justify-center mb-4 shadow-sm group-hover:scale-110 transition-transform`}>
                  <Icon className="w-6 h-6 text-white"/>
                </div>
                <h3 className="font-bold text-slate-800 mb-1 group-hover:text-blue-700 transition-colors">{b.name}</h3>
                <p className="text-sm text-slate-500">{b.code} — 6 Semesters</p>
                <div className="mt-4 flex items-center gap-1 text-blue-600 text-sm font-semibold opacity-0 group-hover:opacity-100 transition-opacity">
                  Browse <ArrowRight className="w-4 h-4"/>
                </div>
              </Link>
            )
          })}
        </div>
      </section>

      {/* Features */}
      <section className="bg-slate-50 py-16">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-slate-800 mb-3">Sab Kuch Ek Jagah</h2>
            <p className="text-slate-500">RGPV Polytechnic students ke liye banaya gaya</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map(f => (
              <div key={f.title} className="card hover:shadow-card-hover transition-all">
                <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center mb-4">
                  <f.icon className="w-5 h-5 text-blue-600"/>
                </div>
                <h3 className="font-bold text-slate-800 mb-2">{f.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-4xl mx-auto px-6 py-16 text-center">
        <div className="card bg-gradient-to-br from-blue-600 to-sky-600 text-white">
          <h2 className="text-2xl font-bold mb-3">Aaj Hi Contribute Karo</h2>
          <p className="text-blue-100 mb-6 text-sm">Free account banao aur apne notes, question papers upload karo.</p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link to="/register" className="bg-white text-blue-700 font-bold px-6 py-2.5 rounded-xl hover:bg-blue-50 transition-all inline-flex items-center gap-2">
              <Users className="w-4 h-4"/>Register Free
            </Link>
            <Link to="/login" className="bg-white/20 border border-white/30 text-white font-semibold px-6 py-2.5 rounded-xl hover:bg-white/30 transition-all">Login</Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-100 bg-white py-8 px-6 text-center text-sm text-slate-500">
        <p className="font-bold text-slate-700 mb-1">Government Polytechnic College Waidhan</p>
        <p>Affiliated to RGPV University, Bhopal, Madhya Pradesh</p>
       <p> Developed by Jishan Khan — Computer Science Engineering Student , GPC Waidhan</p>
        <p className="mt-2 text-xs">© 2024 Smart College Resource Hub</p>
      </footer>
    </div>
  )
}