import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getSchedules } from '../services/scheduleService'
import { getProfil } from '../services/profilService'

const pick = (obj, key) => obj?.[key.toUpperCase()] ?? obj?.[key.toLowerCase()]
const toText = (val) => (typeof val === 'string' || typeof val === 'number' ? String(val) : '')

function CvPage() {
  const navigate = useNavigate()
  const [storedUser] = useState(() => JSON.parse(localStorage.getItem('user') || '{}'))
  const [draft] = useState(() => JSON.parse(localStorage.getItem('itadvance_cv_draft') || '{}'))

  const [form, setForm] = useState({
    nama: draft.nama || toText(pick(storedUser, 'nama_lengkap')) || 'Mahasiswa Informatika',
    email: draft.email || toText(pick(storedUser, 'email')) || 'mahasiswa@email.com',
    telepon: draft.telepon || '',
    linkedin: draft.linkedin || localStorage.getItem('linkedin_url') || '',
    github: draft.github || '',
    bidang: draft.bidang || 'Pengembangan Perangkat Lunak',
    kampus: draft.kampus || 'Universitas / Program Studi Informatika',
    tahunLulus: draft.tahunLulus || '2023 – Sekarang',
    ringkasan:
      draft.ringkasan ||
      'Mahasiswa IT yang antusias membangun solusi digital, terbiasa belajar terstruktur, dan aktif mengembangkan portofolio proyek.',
    proyek:
      draft.proyek ||
      '• Aplikasi Manajemen Jadwal Belajar ITAdvance — Mengembangkan antarmuka web responsif dan integrasi API.\n• Sistem Basis Data Akademik — Merancang skema relasional dan query SQL terstruktur.',
    skillTambahan: draft.skillTambahan || 'Git & GitHub, Problem Solving, Kerja Tim',
  })
  const [completedMateri, setCompletedMateri] = useState([])
  const [notice, setNotice] = useState('')

  useEffect(() => {
    let active = true
    Promise.allSettled([getSchedules(), getProfil()]).then(([s, p]) => {
      if (!active) return
      if (s.status === 'fulfilled') {
        const list = s.value.data.jadwal || []
        const selesai = list
          .filter((it) => toText(pick(it, 'status')) === 'SELESAI')
          .map((it) => toText(pick(it, 'judul_materi')))
          .filter(Boolean)
        setCompletedMateri([...new Set(selesai)])
      }
      if (p.status === 'fulfilled' && p.value.data.has_profil) {
        const pr = p.value.data.profil
        const univ = toText(pick(pr, 'universitas'))
        const jur = toText(pick(pr, 'jurusan'))
        const lulus = toText(pick(pr, 'target_lulus')).slice(0, 4)
        setForm((prev) => ({
          ...prev,
          bidang: draft.bidang || toText(pick(pr, 'cita_cita_karier')) || prev.bidang,
          kampus: draft.kampus || [univ, jur].filter(Boolean).join(' — ') || prev.kampus,
          tahunLulus: draft.tahunLulus || (lulus ? `Target lulus ${lulus}` : prev.tahunLulus),
        }))
      }
    })
    return () => {
      active = false
    }
  }, [draft])

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSave = () => {
    localStorage.setItem('itadvance_cv_draft', JSON.stringify(form))
    setNotice('Draf CV tersimpan di browser ini.')
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/login')
  }

  const skillList = form.skillTambahan.split(',').map((s) => s.trim()).filter(Boolean)

  return (
    <>
      <style>{`
        @media print {
          .no-print { display: none !important; }
          .cv-col { flex: 0 0 100% !important; max-width: 100% !important; width: 100% !important; }
          .cv-sheet { border: none !important; box-shadow: none !important; padding: 0 !important; }
          body { background: #fff !important; }
        }
      `}</style>

      <nav className="navbar navbar-expand navbar-dark bg-primary no-print">
        <div className="container">
          <span className="navbar-brand fw-bold">ITAdvance</span>
          <div className="navbar-nav ms-auto align-items-center">
            <Link className="nav-link" to="/dashboard">Dashboard</Link>
            <Link className="nav-link" to="/jadwal">Jadwal</Link>
            <Link className="nav-link active" to="/karier">Karier</Link>
            <Link className="nav-link" to="/preferensi">Preferensi</Link>
            <button className="btn btn-sm btn-light ms-2" onClick={handleLogout}>Keluar</button>
          </div>
        </div>
      </nav>

      <div className="container py-4">
        <div className="d-flex justify-content-between align-items-center mb-3 no-print">
          <h2 className="mb-0">Generator CV Otomatis</h2>
          <Link to="/karier" className="btn btn-outline-secondary">&larr; Kembali ke Karier</Link>
        </div>

        <div className="row g-4">
          <div className="col-lg-5 cv-col no-print">
            <div className="card">
              <div className="card-body">
                <h5 className="card-title">Isi Data CV</h5>
                {notice && <div className="alert alert-success py-2">{notice}</div>}

                {[
                  ['nama', 'Nama lengkap'],
                  ['email', 'Email'],
                  ['telepon', 'Telepon'],
                  ['linkedin', 'LinkedIn'],
                  ['github', 'GitHub'],
                  ['bidang', 'Bidang karier'],
                  ['kampus', 'Kampus / Prodi'],
                  ['tahunLulus', 'Periode studi'],
                ].map(([name, label]) => (
                  <div className="mb-2" key={name}>
                    <label className="form-label mb-1">{label}</label>
                    <input className="form-control" name={name} value={form[name]} onChange={handleChange} />
                  </div>
                ))}

                <div className="mb-2">
                  <label className="form-label mb-1">Ringkasan</label>
                  <textarea className="form-control" rows="3" name="ringkasan" value={form.ringkasan} onChange={handleChange} />
                </div>
                <div className="mb-2">
                  <label className="form-label mb-1">Proyek (satu baris per proyek)</label>
                  <textarea className="form-control" rows="4" name="proyek" value={form.proyek} onChange={handleChange} />
                </div>
                <div className="mb-3">
                  <label className="form-label mb-1">Skill tambahan (pisahkan dengan koma)</label>
                  <input className="form-control" name="skillTambahan" value={form.skillTambahan} onChange={handleChange} />
                </div>

                <div className="d-flex gap-2">
                  <button className="btn btn-outline-primary" onClick={handleSave}>Simpan Draf</button>
                  <button className="btn btn-primary" onClick={() => window.print()}>Simpan / Cetak PDF</button>
                </div>
              </div>
            </div>
          </div>

          <div className="col-lg-7 cv-col">
            <div className="card cv-sheet shadow-sm">
              <div className="card-body p-4">
                <h1 className="h3 mb-1">{form.nama}</h1>
                <p className="text-primary fw-semibold mb-1">{form.bidang}</p>
                <p className="small text-muted mb-3">
                  {[form.email, form.telepon, form.linkedin, form.github].filter(Boolean).join(' | ')}
                </p>
                <hr />

                <h2 className="h6 text-uppercase fw-bold">Ringkasan</h2>
                <p style={{ whiteSpace: 'pre-line' }}>{form.ringkasan}</p>

                <h2 className="h6 text-uppercase fw-bold mt-3">Pendidikan</h2>
                <p className="mb-0">{form.kampus}</p>
                <p className="small text-muted">{form.tahunLulus}</p>

                <h2 className="h6 text-uppercase fw-bold mt-3">Kompetensi Terverifikasi (ITAdvance)</h2>
                {completedMateri.length === 0 ? (
                  <p className="small text-muted">Belum ada materi yang diselesaikan.</p>
                ) : (
                  <ul>
                    {completedMateri.map((m) => (
                      <li key={m}>{m}</li>
                    ))}
                  </ul>
                )}

                <h2 className="h6 text-uppercase fw-bold mt-3">Proyek</h2>
                <p style={{ whiteSpace: 'pre-line' }}>{form.proyek}</p>

                <h2 className="h6 text-uppercase fw-bold mt-3">Keahlian Tambahan</h2>
                <p className="mb-0">{skillList.join(' • ')}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default CvPage