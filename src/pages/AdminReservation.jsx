import { useEffect, useState, useCallback } from "react"
import axios from "axios"

// ─── Config ────────────────────────────────────────────────────────────────

const API = "http://192.168.31.174:9090/api/v1"

const STATUS = {
  reserved:    { label: "Reserved",    color: "#b45309", bg: "#fef3c7", border: "#fcd34d", dot: "#f59e0b" },
  seated:      { label: "Seated",      color: "#065f46", bg: "#d1fae5", border: "#6ee7b7", dot: "#10b981" },
  completed:   { label: "Completed",   color: "#3730a3", bg: "#ede9fe", border: "#c4b5fd", dot: "#6366f1" },
  cancelled:   { label: "Cancelled",   color: "#991b1b", bg: "#fee2e2", border: "#fca5a5", dot: "#ef4444" },
}

const TABLE_STATUS = {
  available:   { label: "Tersedia",    color: "#065f46", bg: "#d1fae5", border: "#6ee7b7", dot: "#10b981" },
  full:        { label: "Penuh",       color: "#991b1b", bg: "#fee2e2", border: "#fca5a5", dot: "#ef4444" },
  reserved:    { label: "Dipesan",     color: "#b45309", bg: "#fef3c7", border: "#fcd34d", dot: "#f59e0b" },
  maintenance: { label: "Maintenance", color: "#374151", bg: "#f3f4f6", border: "#d1d5db", dot: "#9ca3af" },
}

const ALL_TABLES = [
  { id: "M1",  cap: 2 }, { id: "M2",  cap: 2 }, { id: "M3",  cap: 4 },
  { id: "M4",  cap: 4 }, { id: "M5",  cap: 6 }, { id: "M6",  cap: 4 },
  { id: "M7",  cap: 4 }, { id: "M8",  cap: 2 }, { id: "M9",  cap: 6 },
  { id: "M10", cap: 4 }, { id: "M11", cap: 2 }, { id: "M12", cap: 4 },
  { id: "M13", cap: 4 }, { id: "M14", cap: 6 }, { id: "M15", cap: 2 },
  { id: "M16", cap: 4 }, { id: "M17", cap: 4 }, { id: "M18", cap: 2 },
  { id: "M19", cap: 6 }, { id: "M20", cap: 4 },
]

// ─── Styles ─────────────────────────────────────────────────────────────────

const css = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');

.ar * { box-sizing: border-box; margin: 0; padding: 0; font-family: 'Plus Jakarta Sans', sans-serif; }
.ar { padding: 32px; background: #fafafa; min-height: 100%; }

/* ── Layout ── */
.ar-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 28px; }
.ar-header h2 { font-size: 22px; font-weight: 700; color: #111827; letter-spacing: -.3px; }
.ar-header p  { font-size: 13px; color: #9ca3af; margin-top: 3px; }
.ar-header-actions { display: flex; gap: 10px; align-items: center; }

/* ── Tabs ── */
.ar-tabs { display: flex; gap: 4px; background: #f3f4f6; border-radius: 10px; padding: 4px; margin-bottom: 24px; width: fit-content; }
.ar-tab  { padding: 7px 18px; border-radius: 7px; border: none; font-size: 13px; font-weight: 600; cursor: pointer; color: #6b7280; background: transparent; transition: all .15s; font-family: 'Plus Jakarta Sans', sans-serif; }
.ar-tab.active { background: white; color: #111827; box-shadow: 0 1px 4px rgba(0,0,0,.1); }

/* ── Stats ── */
.ar-stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; margin-bottom: 24px; }
.ar-stat  { background: white; border-radius: 14px; padding: 16px 20px; border: 1px solid #f3f4f6; box-shadow: 0 1px 3px rgba(0,0,0,.04); display: flex; align-items: center; gap: 14px; transition: box-shadow .2s; }
.ar-stat:hover { box-shadow: 0 4px 16px rgba(0,0,0,.07); }
.ar-stat-icon { width: 42px; height: 42px; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 18px; flex-shrink: 0; }
.ar-stat-label { font-size: 11px; color: #9ca3af; font-weight: 600; text-transform: uppercase; letter-spacing: .5px; }
.ar-stat-val   { font-size: 22px; font-weight: 700; color: #111827; line-height: 1.2; }

/* ── Card container ── */
.ar-card { background: white; border-radius: 16px; border: 1px solid #f3f4f6; box-shadow: 0 1px 6px rgba(0,0,0,.04); overflow: hidden; }
.ar-card-top { display: flex; justify-content: space-between; align-items: center; padding: 18px 24px; border-bottom: 1px solid #f3f4f6; gap: 12px; flex-wrap: wrap; }
.ar-card-title { font-size: 14px; font-weight: 600; color: #374151; display: flex; align-items: center; gap: 8px; }
.ar-badge { background: linear-gradient(135deg, #f59e0b, #f97316); color: white; font-size: 11px; font-weight: 700; padding: 3px 9px; border-radius: 99px; }

/* ── Search ── */
.ar-search { display: flex; align-items: center; gap: 8px; background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 9px; padding: 8px 14px; width: 220px; transition: border-color .2s, box-shadow .2s; }
.ar-search:focus-within { border-color: #f59e0b; box-shadow: 0 0 0 3px rgba(245,158,11,.1); }
.ar-search input { background: transparent; border: none; outline: none; font-size: 13px; color: #374151; width: 100%; font-family: 'Plus Jakarta Sans', sans-serif; }
.ar-search input::placeholder { color: #9ca3af; }

/* ── Filter pills ── */
.ar-filters { display: flex; gap: 8px; padding: 14px 24px; border-bottom: 1px solid #f3f4f6; flex-wrap: wrap; align-items: center; }
.ar-filter-label { font-size: 12px; color: #9ca3af; font-weight: 500; }
.ar-pill { padding: 5px 13px; border-radius: 99px; font-size: 12px; font-weight: 600; cursor: pointer; border: 1.5px solid #e5e7eb; background: white; color: #6b7280; transition: all .15s; font-family: 'Plus Jakarta Sans', sans-serif; }
.ar-pill:hover, .ar-pill.active { border-color: #f59e0b; background: #fef3c7; color: #b45309; }

/* ── Table ── */
.ar-table { width: 100%; border-collapse: collapse; }
.ar-table thead tr { background: #f9fafb; border-bottom: 1px solid #f3f4f6; }
.ar-table thead th { padding: 11px 20px; text-align: left; font-size: 11px; font-weight: 600; color: #9ca3af; text-transform: uppercase; letter-spacing: .6px; white-space: nowrap; }
.ar-table tbody tr { border-bottom: 1px solid #f9fafb; transition: background .15s; }
.ar-table tbody tr:last-child { border-bottom: none; }
.ar-table tbody tr:hover { background: #fffbf0; }
.ar-table tbody td { padding: 14px 20px; font-size: 13.5px; color: #374151; vertical-align: middle; }

/* ── Cell variants ── */
.ar-id { font-weight: 700; color: #111827; font-size: 13px; }
.ar-user-cell { display: flex; align-items: center; gap: 8px; }
.ar-avatar { width: 30px; height: 30px; border-radius: 50%; background: linear-gradient(135deg, #f59e0b, #f97316); display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 700; color: white; flex-shrink: 0; }
.ar-avatar.guest { background: #e5e7eb; color: #9ca3af; }
.ar-table-num { background: #f3f4f6; color: #374151; font-weight: 600; font-size: 12px; padding: 4px 10px; border-radius: 6px; display: inline-block; }
.ar-time { display: flex; flex-direction: column; gap: 2px; }
.ar-time-date { font-weight: 600; color: #111827; font-size: 13px; }
.ar-time-hour { font-size: 12px; color: #9ca3af; }
.ar-guest-pill { display: inline-flex; align-items: center; gap: 5px; background: #f0fdf4; color: #16a34a; border-radius: 6px; padding: 3px 9px; font-size: 12px; font-weight: 600; }

/* ── Status badge (clickable) ── */
.ar-status-btn { display: inline-flex; align-items: center; gap: 7px; padding: 6px 12px; border-radius: 8px; font-size: 12px; font-weight: 600; cursor: pointer; border: 1.5px solid transparent; transition: opacity .15s, box-shadow .15s, transform .1s; }
.ar-status-btn:hover { opacity: .85; box-shadow: 0 2px 8px rgba(0,0,0,.1); transform: translateY(-1px); }
.ar-status-btn:active { transform: translateY(0); }
.ar-dot { width: 7px; height: 7px; border-radius: 50%; }
.ar-chevron { opacity: .6; margin-left: 2px; }

/* ── Status dropdown popup ── */
.ar-status-wrap { position: relative; display: inline-block; }
.ar-status-dropdown { position: absolute; top: calc(100% + 6px); left: 0; background: white; border: 1px solid #e5e7eb; border-radius: 12px; box-shadow: 0 8px 30px rgba(0,0,0,.12); padding: 6px; z-index: 100; min-width: 160px; animation: dropIn .15s ease; }
@keyframes dropIn { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: translateY(0); } }
.ar-dropdown-item { display: flex; align-items: center; gap: 9px; padding: 8px 10px; border-radius: 8px; cursor: pointer; font-size: 13px; font-weight: 500; color: #374151; transition: background .12s; border: none; background: transparent; width: 100%; font-family: 'Plus Jakarta Sans', sans-serif; }
.ar-dropdown-item:hover { background: #f9fafb; }
.ar-dropdown-item.current { background: #fef3c7; color: #b45309; font-weight: 600; }
.ar-dropdown-checkmark { margin-left: auto; font-size: 12px; color: #f59e0b; }

/* ── Action buttons ── */
.ar-btn-delete { display: inline-flex; align-items: center; gap: 5px; background: #fff1f1; color: #ef4444; border: 1.5px solid #fecaca; border-radius: 8px; padding: 6px 12px; font-size: 12px; font-weight: 600; cursor: pointer; transition: all .15s; font-family: 'Plus Jakarta Sans', sans-serif; }
.ar-btn-delete:hover { background: #ef4444; color: white; border-color: #ef4444; }
.ar-btn-refresh { display: inline-flex; align-items: center; gap: 6px; background: linear-gradient(135deg, #f59e0b, #f97316); color: white; border: none; border-radius: 9px; padding: 9px 18px; font-size: 13px; font-weight: 600; cursor: pointer; transition: opacity .15s, transform .15s; font-family: 'Plus Jakarta Sans', sans-serif; box-shadow: 0 2px 8px rgba(245,158,11,.3); }
.ar-btn-refresh:hover { opacity: .9; transform: translateY(-1px); }

/* ── Table grid (status meja tab) ── */
.ar-table-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 12px; padding: 24px; }
.ar-table-card { background: white; border: 1.5px solid #f3f4f6; border-radius: 14px; padding: 16px 12px; cursor: pointer; transition: all .2s; text-align: center; position: relative; }
.ar-table-card:hover { border-color: #e5e7eb; box-shadow: 0 4px 16px rgba(0,0,0,.07); transform: translateY(-2px); }
.ar-table-card.selected { border-color: #f59e0b; box-shadow: 0 0 0 3px rgba(245,158,11,.15); }
.ar-table-card-num { font-size: 15px; font-weight: 700; color: #111827; margin-bottom: 6px; }
.ar-table-card-status { font-size: 11px; font-weight: 600; display: flex; align-items: center; justify-content: center; gap: 5px; }
.ar-cap-badge { position: absolute; top: 8px; right: 8px; font-size: 10px; color: #9ca3af; background: #f9fafb; border-radius: 4px; padding: 2px 6px; }

/* ── Table detail panel ── */
.ar-detail { border-top: 1px solid #f3f4f6; padding: 20px 24px; background: #fafafa; }
.ar-detail-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
.ar-detail-header h4 { font-size: 15px; font-weight: 700; color: #111827; }
.ar-detail-meta { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 16px; }
.ar-detail-item label { font-size: 11px; color: #9ca3af; font-weight: 600; text-transform: uppercase; letter-spacing: .4px; display: block; margin-bottom: 3px; }
.ar-detail-item span  { font-size: 13px; font-weight: 600; color: #111827; }
.ar-detail-actions { display: flex; gap: 8px; flex-wrap: wrap; }
.ar-status-change-btn { padding: 8px 16px; border-radius: 9px; border: 1.5px solid; font-size: 12px; font-weight: 600; cursor: pointer; transition: all .15s; font-family: 'Plus Jakarta Sans', sans-serif; }
.ar-status-change-btn:disabled { opacity: .4; pointer-events: none; }
.ar-close-btn { background: none; border: none; font-size: 16px; cursor: pointer; color: #9ca3af; padding: 2px 6px; line-height: 1; }
.ar-close-btn:hover { color: #374151; }

/* ── Legend ── */
.ar-legend { display: flex; gap: 16px; flex-wrap: wrap; align-items: center; padding: 14px 24px; border-bottom: 1px solid #f3f4f6; }
.ar-legend-item { display: flex; align-items: center; gap: 6px; font-size: 12px; color: #6b7280; font-weight: 500; }

/* ── Empty / Loading ── */
.ar-empty { text-align: center; padding: 60px 20px; color: #9ca3af; }
.ar-empty-icon { font-size: 40px; margin-bottom: 12px; }
.ar-empty p { font-size: 14px; font-weight: 500; }
.ar-loading { text-align: center; padding: 60px 20px; color: #9ca3af; font-size: 14px; }
.ar-spinner { width: 28px; height: 28px; border: 3px solid #f3f4f6; border-top-color: #f59e0b; border-radius: 50%; animation: spin .7s linear infinite; margin: 0 auto 12px; }
@keyframes spin { to { transform: rotate(360deg); } }

/* ── Pagination ── */
.ar-footer { display: flex; align-items: center; justify-content: space-between; padding: 14px 24px; border-top: 1px solid #f3f4f6; }
.ar-footer-info { font-size: 12.5px; color: #9ca3af; }

/* ── Modal ── */
.ar-overlay { position: fixed; inset: 0; background: rgba(0,0,0,.45); display: flex; align-items: center; justify-content: center; z-index: 1000; animation: fadeIn .2s ease; }
@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
.ar-modal { background: white; border-radius: 18px; padding: 32px; width: 360px; box-shadow: 0 20px 60px rgba(0,0,0,.15); animation: slideUp .25s ease; }
@keyframes slideUp { from { transform: translateY(16px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
.ar-modal h3 { font-size: 17px; font-weight: 700; color: #111827; margin-bottom: 8px; }
.ar-modal p  { font-size: 13.5px; color: #6b7280; line-height: 1.5; margin-bottom: 24px; }
.ar-modal-actions { display: flex; gap: 10px; }
.ar-btn-cancel  { flex: 1; padding: 10px; border-radius: 10px; border: 1.5px solid #e5e7eb; background: white; font-size: 13px; font-weight: 600; cursor: pointer; color: #374151; font-family: 'Plus Jakarta Sans', sans-serif; transition: background .15s; }
.ar-btn-cancel:hover { background: #f9fafb; }
.ar-btn-confirm { flex: 1; padding: 10px; border-radius: 10px; border: none; background: #ef4444; color: white; font-size: 13px; font-weight: 600; cursor: pointer; font-family: 'Plus Jakarta Sans', sans-serif; transition: opacity .15s; }
.ar-btn-confirm:hover { opacity: .88; }

/* ── Toast ── */
.ar-toast { position: fixed; bottom: 24px; right: 24px; background: #111827; color: white; padding: 12px 20px; border-radius: 12px; font-size: 13px; font-weight: 500; display: flex; align-items: center; gap: 8px; box-shadow: 0 8px 30px rgba(0,0,0,.2); animation: toastIn .3s ease; z-index: 9999; }
@keyframes toastIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
`

// ─── Helpers ─────────────────────────────────────────────────────────────────

function formatDate(dt) {
  const d = new Date(dt)
  return {
    date: d.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" }),
    time: d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }),
  }
}

// ─── Sub-components ──────────────────────────────────────────────────────────

function StatCard({ icon, label, value, iconBg }) {
  return (
    <div className="ar-stat">
      <div className="ar-stat-icon" style={{ background: iconBg }}>{icon}</div>
      <div>
        <div className="ar-stat-label">{label}</div>
        <div className="ar-stat-val">{value}</div>
      </div>
    </div>
  )
}

function StatusButton({ status, onClick }) {
  const cfg = STATUS[status] || STATUS.reserved
  return (
    <button
      className="ar-status-btn"
      style={{ background: cfg.bg, color: cfg.color, borderColor: cfg.border }}
      onClick={onClick}
    >
      <span className="ar-dot" style={{ background: cfg.dot }} />
      {cfg.label}
      <svg className="ar-chevron" width="10" height="6" viewBox="0 0 10 6" fill="none">
        <path d="M1 1l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    </button>
  )
}

function StatusDropdown({ current, onSelect, onClose }) {
  useEffect(() => {
    const handler = (e) => {
      if (!e.target.closest(".ar-status-wrap")) onClose()
    }
    document.addEventListener("mousedown", handler)
    return () => document.removeEventListener("mousedown", handler)
  }, [onClose])

  return (
    <div className="ar-status-dropdown">
      {Object.entries(STATUS).map(([key, cfg]) => (
        <button
          key={key}
          className={`ar-dropdown-item${current === key ? " current" : ""}`}
          onClick={() => { onSelect(key); onClose() }}
        >
          <span className="ar-dot" style={{ background: cfg.dot }} />
          {cfg.label}
          {current === key && <span className="ar-dropdown-checkmark">✓</span>}
        </button>
      ))}
    </div>
  )
}

// ─── Tab: Reservations ───────────────────────────────────────────────────────

function ReservationsTab({ token }) {
  const [data, setData]               = useState([])
  const [loading, setLoading]         = useState(true)
  const [search, setSearch]           = useState("")
  const [filterStatus, setFilterStatus] = useState("all")
  const [openDropdown, setOpenDropdown] = useState(null)
  const [confirmDelete, setConfirmDelete] = useState(null)
  const [toast, setToast]             = useState(null)

  const showToast = useCallback((msg, emoji = "✅") => {
    setToast({ msg, emoji })
    setTimeout(() => setToast(null), 2800)
  }, [])

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const res = await axios.get(`${API}/reservations/all`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      setData(res.data.data ?? [])
    } catch {
      showToast("Gagal memuat data", "❌")
    } finally {
      setLoading(false)
    }
  }, [token, showToast])

  useEffect(() => { fetchData() }, [fetchData])

  const updateStatus = async (id, status) => {
    try {
      await axios.put(
        `${API}/reservations/${id}/status`,
        { status },
        { headers: { Authorization: `Bearer ${token}` } }
      )
      setData(prev => prev.map(r => r.reservation_id === id ? { ...r, status } : r))
      showToast(`Status diperbarui ke "${STATUS[status]?.label}"`, "🔄")
    } catch {
      showToast("Gagal memperbarui status", "❌")
    }
  }

  const deleteReservation = async (id) => {
    try {
      await axios.delete(`${API}/reservations/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      setData(prev => prev.filter(r => r.reservation_id !== id))
      showToast("Reservasi berhasil dihapus", "🗑️")
    } catch {
      showToast("Gagal menghapus reservasi", "❌")
    }
    setConfirmDelete(null)
  }

  const filtered = data.filter(r => {
    const q = search.toLowerCase()
    const matchSearch = !q ||
      String(r.reservation_id).includes(q) ||
      String(r.user_id).includes(q) ||
      r.table_number?.toLowerCase().includes(q)
    const matchStatus = filterStatus === "all" || r.status === filterStatus
    return matchSearch && matchStatus
  })

  const stats = {
    total:     data.length,
    reserved:  data.filter(r => r.status === "reserved").length,
    seated:    data.filter(r => r.status === "seated").length,
    completed: data.filter(r => r.status === "completed").length,
  }

  return (
    <>
      {/* Stats */}
      <div className="ar-stats">
        <StatCard icon="📋" label="Total Reservasi" value={stats.total}    iconBg="#fff7ed" />
        <StatCard icon="🟡" label="Reserved"        value={stats.reserved}  iconBg="#fef3c7" />
        <StatCard icon="🟢" label="Seated"          value={stats.seated}    iconBg="#d1fae5" />
        <StatCard icon="✅" label="Completed"       value={stats.completed} iconBg="#ede9fe" />
      </div>

      {/* Card */}
      <div className="ar-card">
        {/* Topbar */}
        <div className="ar-card-top">
          <div className="ar-card-title">
            Semua Reservasi
            <span className="ar-badge">{filtered.length} data</span>
          </div>
          <div className="ar-search">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="text"
              placeholder="Cari ID, user, meja..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* Filters */}
        <div className="ar-filters">
          <span className="ar-filter-label">Filter:</span>
          {["all", "reserved", "seated", "completed", "cancelled"].map(s => (
            <button
              key={s}
              className={`ar-pill${filterStatus === s ? " active" : ""}`}
              onClick={() => setFilterStatus(s)}
            >
              {s === "all" ? "Semua" : STATUS[s]?.label}
            </button>
          ))}
        </div>

        {/* Content */}
        {loading ? (
          <div className="ar-loading">
            <div className="ar-spinner" />
            Memuat data reservasi...
          </div>
        ) : filtered.length === 0 ? (
          <div className="ar-empty">
            <div className="ar-empty-icon">📭</div>
            <p>Tidak ada data reservasi ditemukan</p>
          </div>
        ) : (
          <table className="ar-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>User</th>
                <th>Meja</th>
                <th>Waktu</th>
                <th>Tamu</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(r => {
                const { date, time } = formatDate(r.reservation_time)
                const isOpen = openDropdown === r.reservation_id
                return (
                  <tr key={r.reservation_id}>
                    <td><span className="ar-id">#{r.reservation_id}</span></td>
                    <td>
                      <div className="ar-user-cell">
                        <div className={`ar-avatar${r.user_id === 0 ? " guest" : ""}`}>
                          {r.user_id === 0 ? "?" : String(r.user_id).slice(0, 2).toUpperCase()}
                        </div>
                        <span style={{ fontWeight: 500, color: r.user_id === 0 ? "#9ca3af" : "#374151" }}>
                          {r.user_id === 0 ? "Guest" : `User ${r.user_id}`}
                        </span>
                      </div>
                    </td>
                    <td><span className="ar-table-num">{r.table_number}</span></td>
                    <td>
                      <div className="ar-time">
                        <span className="ar-time-date">{date}</span>
                        <span className="ar-time-hour">{time}</span>
                      </div>
                    </td>
                    <td>
                      <span className="ar-guest-pill">👤 {r.guest_count}</span>
                    </td>
                    <td>
                      <div className="ar-status-wrap">
                        <StatusButton
                          status={r.status}
                          onClick={() => setOpenDropdown(isOpen ? null : r.reservation_id)}
                        />
                        {isOpen && (
                          <StatusDropdown
                            current={r.status}
                            onSelect={status => updateStatus(r.reservation_id, status)}
                            onClose={() => setOpenDropdown(null)}
                          />
                        )}
                      </div>
                    </td>
                    <td>
                      <button
                        className="ar-btn-delete"
                        onClick={() => setConfirmDelete(r.reservation_id)}
                      >
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="3 6 5 6 21 6" />
                          <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                          <path d="M10 11v6M14 11v6M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                        </svg>
                        Hapus
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}

        {!loading && filtered.length > 0 && (
          <div className="ar-footer">
            <span className="ar-footer-info">
              Menampilkan {filtered.length} dari {data.length} reservasi
            </span>
          </div>
        )}
      </div>

      {/* Confirm delete modal */}
      {confirmDelete !== null && (
        <div className="ar-overlay" onClick={() => setConfirmDelete(null)}>
          <div className="ar-modal" onClick={e => e.stopPropagation()}>
            <h3>Hapus Reservasi?</h3>
            <p>
              Reservasi <strong>#{confirmDelete}</strong> akan dihapus secara permanen
              dan tidak dapat dikembalikan.
            </p>
            <div className="ar-modal-actions">
              <button className="ar-btn-cancel" onClick={() => setConfirmDelete(null)}>Batal</button>
              <button className="ar-btn-confirm" onClick={() => deleteReservation(confirmDelete)}>
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className="ar-toast">
          <span>{toast.emoji}</span> {toast.msg}
        </div>
      )}
    </>
  )
}

// ─── Tab: Table Status ────────────────────────────────────────────────────────

function TableStatusTab({ token }) {
  const [tables, setTables]   = useState([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState(null)
  const [filter, setFilter]   = useState("all")
  const [toast, setToast]     = useState(null)

  const showToast = useCallback((msg, emoji = "✅") => {
    setToast({ msg, emoji })
    setTimeout(() => setToast(null), 2200)
  }, [])

  const fetchTables = useCallback(async () => {
    setLoading(true)
    try {
      const res = await axios.get(`${API}/tables/status`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      // Merge API data with ALL_TABLES for capacity info
      const apiMap = Object.fromEntries(
        (res.data.data ?? []).map(t => [t.table_number, t])
      )
      setTables(ALL_TABLES.map(t => ({
        ...t,
        status:      apiMap[t.id]?.status      ?? "available",
        reserved_by: apiMap[t.id]?.reserved_by ?? null,
        guest_count: apiMap[t.id]?.guest_count ?? null,
        reserved_at: apiMap[t.id]?.reserved_at ?? null,
      })))
    } catch {
      // Fallback: use static list with random status for demo
      setTables(ALL_TABLES.map(t => ({ ...t, status: "available" })))
      showToast("Gagal memuat status meja", "❌")
    } finally {
      setLoading(false)
    }
  }, [token, showToast])

  useEffect(() => { fetchTables() }, [fetchTables])

  const updateTableStatus = async (tableId, status) => {
    try {
      await axios.post(
        `${API}/tables/status`,
        { table_number: tableId, status },
        { headers: { Authorization: `Bearer ${token}` } }
      )
      setTables(prev => prev.map(t => t.id === tableId ? { ...t, status } : t))
      if (selected?.id === tableId) setSelected(prev => ({ ...prev, status }))
      showToast(`Meja ${tableId} → ${TABLE_STATUS[status].label}`, "🪑")
    } catch {
      showToast("Gagal mengubah status meja", "❌")
    }
  }

  const stats = {
    available:   tables.filter(t => t.status === "available").length,
    full:        tables.filter(t => t.status === "full").length,
    reserved:    tables.filter(t => t.status === "reserved").length,
    maintenance: tables.filter(t => t.status === "maintenance").length,
  }

  const filtered = tables.filter(t => filter === "all" || t.status === filter)

  return (
    <>
      {/* Stats */}
      <div className="ar-stats">
        <StatCard icon="🟢" label="Tersedia"    value={stats.available}   iconBg="#d1fae5" />
        <StatCard icon="🔴" label="Penuh"       value={stats.full}        iconBg="#fee2e2" />
        <StatCard icon="🟡" label="Dipesan"     value={stats.reserved}    iconBg="#fef3c7" />
        <StatCard icon="⚙️" label="Maintenance" value={stats.maintenance} iconBg="#f3f4f6" />
      </div>

      <div className="ar-card">
        {/* Topbar */}
        <div className="ar-card-top">
          <div className="ar-card-title">
            Status Meja Real-time
            <span className="ar-badge">{tables.length} meja</span>
          </div>
          <button className="ar-btn-refresh" onClick={fetchTables}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="23 4 23 10 17 10" />
              <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
            </svg>
            Refresh
          </button>
        </div>

        {/* Legend + filter */}
        <div className="ar-legend">
          <span className="ar-filter-label">Legend:</span>
          {Object.entries(TABLE_STATUS).map(([key, cfg]) => (
            <span key={key} className="ar-legend-item">
              <span style={{ width: 8, height: 8, borderRadius: "50%", background: cfg.dot, display: "inline-block" }} />
              {cfg.label}
            </span>
          ))}
        </div>
        <div className="ar-filters">
          <span className="ar-filter-label">Filter:</span>
          {["all", "available", "full", "reserved", "maintenance"].map(s => (
            <button
              key={s}
              className={`ar-pill${filter === s ? " active" : ""}`}
              onClick={() => setFilter(s)}
            >
              {s === "all" ? "Semua" : TABLE_STATUS[s]?.label}
            </button>
          ))}
        </div>

        {/* Grid */}
        {loading ? (
          <div className="ar-loading">
            <div className="ar-spinner" />
            Memuat status meja...
          </div>
        ) : (
          <div className="ar-table-grid">
            {filtered.map(t => {
              const cfg = TABLE_STATUS[t.status] ?? TABLE_STATUS.available
              const isSel = selected?.id === t.id
              return (
                <div
                  key={t.id}
                  className={`ar-table-card${isSel ? " selected" : ""}`}
                  style={{ borderColor: isSel ? "#f59e0b" : cfg.border, background: isSel ? "#fffbf0" : cfg.bg + "55" }}
                  onClick={() => setSelected(isSel ? null : t)}
                >
                  <span className="ar-cap-badge">{t.cap} kursi</span>
                  <div className="ar-table-card-num">{t.id}</div>
                  <div className="ar-table-card-status" style={{ color: cfg.color }}>
                    <span style={{ width: 7, height: 7, borderRadius: "50%", background: cfg.dot, display: "inline-block" }} />
                    {cfg.label}
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Detail panel */}
        {selected && (() => {
          const cfg = TABLE_STATUS[selected.status] ?? TABLE_STATUS.available
          const zone = parseInt(selected.id.replace("M", "")) <= 10 ? "Indoor" : "Outdoor"
          return (
            <div className="ar-detail">
              <div className="ar-detail-header">
                <h4>Detail Meja {selected.id}</h4>
                <button className="ar-close-btn" onClick={() => setSelected(null)}>✕</button>
              </div>
              <div className="ar-detail-meta">
                <div className="ar-detail-item">
                  <label>Nomor Meja</label>
                  <span>{selected.id}</span>
                </div>
                <div className="ar-detail-item">
                  <label>Kapasitas</label>
                  <span>{selected.cap} orang</span>
                </div>
                <div className="ar-detail-item">
                  <label>Zona</label>
                  <span>{zone}</span>
                </div>
                <div className="ar-detail-item">
                  <label>Status</label>
                  <span style={{ color: cfg.color }}>{cfg.label}</span>
                </div>
                {selected.reserved_by && (
                  <div className="ar-detail-item">
                    <label>Dipesan oleh</label>
                    <span>User {selected.reserved_by}</span>
                  </div>
                )}
                {selected.guest_count && (
                  <div className="ar-detail-item">
                    <label>Jumlah Tamu</label>
                    <span>{selected.guest_count} orang</span>
                  </div>
                )}
              </div>
              <div style={{ fontSize: 12, color: "#9ca3af", marginBottom: 10, fontWeight: 500 }}>
                Ubah status manual:
              </div>
              <div className="ar-detail-actions">
                {Object.entries(TABLE_STATUS).map(([key, tcfg]) => (
                  <button
                    key={key}
                    className="ar-status-change-btn"
                    style={{
                      background: selected.status === key ? tcfg.bg : "white",
                      color: tcfg.color,
                      borderColor: tcfg.border,
                      opacity: selected.status === key ? 1 : 0.75,
                    }}
                    disabled={selected.status === key}
                    onClick={() => updateTableStatus(selected.id, key)}
                  >
                    {selected.status === key ? `✓ ${tcfg.label}` : tcfg.label}
                  </button>
                ))}
              </div>
            </div>
          )
        })()}
      </div>

      {toast && (
        <div className="ar-toast">
          <span>{toast.emoji}</span> {toast.msg}
        </div>
      )}
    </>
  )
}

// ─── Main Export ─────────────────────────────────────────────────────────────

export default function AdminReservation() {
  const [activeTab, setActiveTab] = useState("reservations")
  const token = localStorage.getItem("token")

  return (
    <>
      <style>{css}</style>
      <div className="ar">
        {/* Header */}
        <div className="ar-header">
          <div>
            <h2>{activeTab === "reservations" ? "Manajemen Reservasi" : "Status Meja"}</h2>
            <p>
              {activeTab === "reservations"
                ? "Kelola dan pantau semua reservasi meja pelanggan"
                : "Kelola status ketersediaan setiap meja secara real-time"}
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="ar-tabs">
          <button
            className={`ar-tab${activeTab === "reservations" ? " active" : ""}`}
            onClick={() => setActiveTab("reservations")}
          >
            📋 Reservasi
          </button>
          <button
            className={`ar-tab${activeTab === "tables" ? " active" : ""}`}
            onClick={() => setActiveTab("tables")}
          >
            🪑 Status Meja
          </button>
        </div>

        {/* Tab content */}
        {activeTab === "reservations"
          ? <ReservationsTab token={token} />
          : <TableStatusTab token={token} />
        }
      </div>
    </>
  )
}