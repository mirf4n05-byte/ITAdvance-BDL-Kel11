import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { getSchedules, completeSchedule } from '../services/scheduleService'

const pick = (obj, key) => obj?.[key.toUpperCase()] ?? obj?.[key.toLowerCase()]
const toText = (val) => (typeof val === 'string' || typeof val === 'number' ? String(val) : '')

const KONTEN_MODUL = {
  'Pengenalan HTML': {
    tujuan: [
      'Memahami anatomi dasar dokumen HTML5 (<!DOCTYPE html>, <html>, <head>, <body>).',
      'Menggunakan tag semantik seperti <header>, <nav>, <main>, <section>, dan <footer>.',
      'Membuat elemen teks, tautan, gambar, daftar, serta formulir input sederhana.'
    ],
    contohKode: `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <title>Profil Mahasiswa IT</title>
</head>
<body>
  <header>
    <h1>Halo, Saya Mahasiswa Informatika!</h1>
  </header>
  <main>
    <p>Sedang mempelajari struktur dasar web dengan HTML5.</p>
  </main>
</body>
</html>`,
    latihan: 'Buatlah satu file index.html berisi biodata singkat, daftar hobi menggunakan <ul>, dan satu formulir kontak.'
  },
  'Dasar CSS': {
    tujuan: [
      'Menghubungkan file CSS eksternal ke dokumen HTML dengan tag <link>.',
      'Mengatur warna, tipografi, margin, padding, dan border menggunakan konsep Box Model.',
      'Menyusun tata letak responsif modern memakai Flexbox dan CSS Grid.'
    ],
    contohKode: `.kartu-profil {
  max-width: 420px;
  padding: 20px;
  margin: 24px auto;
  border-radius: 12px;
  background-color: #f8fafc;
  display: flex;
  flex-direction: column;
  gap: 12px;
}`,
    latihan: 'Percantik halaman index.html sebelumnya menggunakan file style.css eksternal dengan tata letak kartu di tengah layar memakai Flexbox.'
  },
  'Pengenalan Database': {
    tujuan: [
      'Membedakan data tidak terstruktur dengan basis data relasional (RDBMS).',
      'Memahami peran Tabel, Baris, Kolom, Primary Key, dan Foreign Key.',
      'Membaca Entity Relationship Diagram (ERD) sederhana.'
    ],
    contohKode: `CREATE TABLE mahasiswa (
  npm VARCHAR2(15) PRIMARY KEY,
  nama VARCHAR2(100) NOT NULL,
  jurusan VARCHAR2(50)
);`,
    latihan: 'Rancang struktur tabel untuk sistem perpustakaan mini beserta Primary Key & Foreign Key-nya.'
  },
  'Dasar SQL': {
    tujuan: [
      'Menulis perintah DDL (CREATE, ALTER, DROP) dan DML (INSERT, SELECT, UPDATE, DELETE).',
      'Menggabungkan data antar tabel menggunakan INNER JOIN dan LEFT JOIN.'
    ],
    contohKode: `SELECT b.nama_bidang, m.judul_materi, m.estimasi_jam
FROM materi m
JOIN bidang_it b ON m.id_bidang = b.id_bidang
WHERE m.tingkat = 'Pemula';`,
    latihan: 'Tulis query SQL untuk menampilkan materi dengan durasi terlama, lalu praktikkan UPDATE dengan klausa WHERE.'
  },
  'Pengenalan UI/UX Design': {
    tujuan: [
      'Memahami perbedaan User Interface dan User Experience.',
      'Mengenal tahapan Design Thinking: Empathize, Define, Ideate, Prototype, dan Test.'
    ],
    contohKode: `Prinsip Evaluasi Cepat UI/UX:
1. Kejelasan fungsi tombol
2. Konsistensi warna & tipografi
3. Umpan balik sistem yang jelas`,
    latihan: 'Pilih satu aplikasi yang sering kamu gunakan, lalu catat 3 kelebihan UX dan 2 area UI yang bisa ditingkatkan.'
  },
  'Dasar Penggunaan Figma': {
    tujuan: [
      'Menggunakan Frame, Shape, Text, dan Auto Layout untuk menyusun komponen UI.',
      'Menghubungkan antar layar menjadi Prototype interaktif.'
    ],
    contohKode: `Shortcut Figma: F (Frame), T (Text), Shift + A (Auto Layout), Ctrl + D (Duplicate)`,
    latihan: 'Buat wireframe halaman Login dan Dashboard di Figma menggunakan Auto Layout dan hubungkan alurnya di tab Prototype.'
  }
}

function MateriDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [sesi, setSesi] = useState(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    let active = true
    getSchedules()
      .then((res) => {
        if (!active) return
        const list = res.data.jadwal || []
        const found = list.find((it) => String(pick(it, 'id_jadwal')) === String(id))
        if (!found) setError('Sesi materi tidak ditemukan.')
        else setSesi(found)
      })
      .catch((err) => {
        if (active) setError(err.response?.data?.message || 'Gagal memuat detail materi.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [id])

  const handleComplete = async () => {
    setError('')
    setSubmitting(true)
    try {
      await completeSchedule(id)
      setMessage('Selamat! Sesi belajar ini telah ditandai selesai.')
      setSesi((prev) => ({ ...prev, status: 'SELESAI', STATUS: 'SELESAI' }))
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal menyelesaikan sesi belajar.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/login')
  }

  const judul = sesi ? toText(pick(sesi, 'judul_materi')) : ''
  const deskripsi = sesi ? toText(pick(sesi, 'deskripsi')) : ''
  const tingkat = sesi ? toText(pick(sesi, 'tingkat')) || 'Pemula' : 'Pemula'
  const durasi = sesi ? toText(pick(sesi, 'durasi_jam')) : ''
  const tanggal = sesi ? toText(pick(sesi, 'tanggal_jadwal')).slice(0, 10) : ''
  const status = sesi ? toText(pick(sesi, 'status')) : ''
  const done = status === 'SELESAI'

  const modul = KONTEN_MODUL[judul] || {
    tujuan: [`Memahami konsep inti materi ${judul}.`, `Menyelesaikan latihan mandiri sesuai target ${durasi} jam.`],
    contohKode: `// Fokus sesi: ${deskripsi || judul}`,
    latihan: `Buat ringkasan poin penting dari materi "${judul}" dan praktikkan contoh kasus sederhananya.`
  }

  return (
    <>
      <nav className="navbar navbar-expand navbar-dark bg-primary">
        <div className="container">
          <span className="navbar-brand fw-bold">ITAdvance</span>
          <div className="navbar-nav ms-auto align-items-center">
            <Link className="nav-link" to="/dashboard">Dashboard</Link>
            <Link className="nav-link active" to="/jadwal">Jadwal</Link>
            <Link className="nav-link" to="/karier">Karier</Link>
            <Link className="nav-link" to="/preferensi">Preferensi</Link>
            <button className="btn btn-sm btn-light ms-2" onClick={handleLogout}>Keluar</button>
          </div>
        </div>
      </nav>

      <div className="container py-4" style={{ maxWidth: 820 }}>
        <div className="mb-3">
          <Link to="/jadwal" className="btn btn-sm btn-outline-secondary">&larr; Kembali ke Jadwal Belajar</Link>
        </div>
        {error && <div className="alert alert-danger">{error}</div>}
        {message && <div className="alert alert-success">{message}</div>}
        {loading ? (
          <p>Memuat ruang belajar...</p>
        ) : sesi ? (
          <div className="card shadow-sm border-0">
            <div className="card-body p-4">
              <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
                <div>
                  <span className="badge bg-info text-dark me-2">{tingkat}</span>
                  <span className="badge bg-light text-dark border me-2">Target: {durasi} jam</span>
                  <span className="badge bg-light text-dark border">Jadwal: {tanggal}</span>
                  <h2 className="mt-2 mb-1">{judul}</h2>
                </div>
                <span className={`badge fs-6 ${done ? 'bg-success' : 'bg-secondary'}`}>{status}</span>
              </div>
              {deskripsi && <p className="lead text-muted fs-6 mb-4">{deskripsi}</p>}
              <hr />
              <h5 className="fw-bold mt-4 mb-2">1. Tujuan Pembelajaran</h5>
              <ul className="mb-4">
                {modul.tujuan.map((poin, idx) => <li key={idx} className="mb-1">{poin}</li>)}
              </ul>
              <h5 className="fw-bold mb-2">2. Contoh Konsep &amp; Kode</h5>
              <pre className="bg-dark text-light p-3 rounded mb-4" style={{ fontSize: '0.9rem', overflowX: 'auto' }}>
                <code>{modul.contohKode}</code>
              </pre>
              <div className="alert alert-primary mb-4">
                <strong>3. Tantangan Praktik Mandiri:</strong>
                <p className="mb-0 mt-1">{modul.latihan}</p>
              </div>
              <div className="d-flex justify-content-between align-items-center pt-2 border-top">
                <Link to="/jadwal" className="btn btn-outline-secondary">Kembali</Link>
                <button className="btn btn-success px-4" onClick={handleComplete} disabled={done || submitting}>
                  {done ? 'Materi Sudah Selesai ✓' : submitting ? 'Menyimpan...' : 'Tandai Materi Selesai'}
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </>
  )
}

export default MateriDetailPage