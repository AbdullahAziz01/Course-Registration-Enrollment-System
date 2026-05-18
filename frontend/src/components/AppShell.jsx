import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navMain = [
  { to: '/', label: 'Home', icon: '⌂' },
  { to: '/courses', label: 'Courses', icon: '▤' },
  { to: '/instructors', label: 'Faculty', icon: '👤' },
  { to: '/portal', label: 'My portal', icon: '◫' },
];

const navAdmin = [
  { to: '/admin', label: 'Admin', icon: '⚙' },
  { to: '/admin/students', label: 'Students', icon: '🎓' },
  { to: '/admin/report', label: 'Report', icon: '📋' },
  { to: '/admin/audit', label: 'Audit', icon: '◎' },
  { to: '/admin/metrics', label: 'Metrics', icon: '📊' },
  { to: '/admin/indexes', label: 'Indexes', icon: '⇅' },
  { to: '/admin/lab', label: 'Lab', icon: '⚗' },
  { to: '/admin/backup', label: 'Backup', icon: '💾' },
  { to: '/admin/users', label: 'Users', icon: '👥' },
];

export function AppShell() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const bottomItems = [...navMain, ...(isAdmin ? [{ to: '/admin', label: 'Admin', icon: '⚙' }] : [])];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <span className="logo-mark">B</span>
          <div>
            <strong>Bahria Registrar</strong>
            <small>DB Admin &amp; Registration</small>
          </div>
        </div>
        <nav className="sidebar-nav">
          {navMain.map((item) => (
            <NavLink key={item.to} to={item.to} className={({ isActive }) => (isActive ? 'active' : '')}>
              <span className="nav-ico">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
          {isAdmin && (
            <>
              <div className="nav-section">Administration</div>
              {navAdmin.map((item) => (
                <NavLink key={item.to} to={item.to} className={({ isActive }) => (isActive ? 'active' : '')}>
                  <span className="nav-ico">{item.icon}</span>
                  {item.label}
                </NavLink>
              ))}
            </>
          )}
        </nav>
        <div className="sidebar-footer">
          {user && (
            <>
              <div className="user-chip">
                <span className="avatar">{user.Username?.[0]?.toUpperCase() || '?'}</span>
                <div>
                  <div className="user-name">{user.Username}</div>
                  <div className="user-role">{user.Role}</div>
                </div>
              </div>
              <button
                type="button"
                className="btn btn-ghost"
                style={{ width: '100%', marginTop: 8 }}
                onClick={() => {
                  logout();
                  navigate('/login');
                }}
              >
                Sign out
              </button>
            </>
          )}
        </div>
      </aside>

      <main className="main-area">
        <header className="top-bar">
          <div>
            <h1 className="top-title">Course Registration</h1>
            <p className="top-sub">Transactional integrity · Indexing · Concurrency · Backup</p>
          </div>
          {user && (
            <div className="top-pill">
              <span className="badge badge-primary">{user.Role}</span>
              {user.StudentName && <span style={{ marginLeft: 8 }}>{user.StudentName}</span>}
            </div>
          )}
        </header>
        <Outlet />
      </main>

      <nav className="bottom-nav" aria-label="Primary">
        {bottomItems.map((item) => (
          <NavLink key={item.to} to={item.to} className={({ isActive }) => (isActive ? 'bn-item active' : 'bn-item')}>
            <span className="bn-ico">{item.icon}</span>
            <span className="bn-label">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <style>{`
        .app-shell { min-height: 100vh; }
        .sidebar {
          display: none;
          position: fixed;
          left: 0; top: 0; bottom: 0;
          width: 240px;
          background: linear-gradient(180deg, #0f172a 0%, #1e293b 100%);
          color: #f8fafc;
          flex-direction: column;
          z-index: 100;
          box-shadow: var(--shadow-lg);
        }
        @media (min-width: 900px) {
          .sidebar { display: flex; }
        }
        .sidebar-brand {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 1.25rem 1rem;
          border-bottom: 1px solid rgba(255,255,255,0.08);
        }
        .logo-mark {
          width: 40px; height: 40px;
          border-radius: 12px;
          background: linear-gradient(135deg, var(--primary), #ff9f70);
          display: flex; align-items: center; justify-content: center;
          font-weight: 800; color: white; font-size: 1.1rem;
        }
        .sidebar-brand small { display: block; opacity: 0.65; font-size: 0.7rem; font-weight: 500; }
        .sidebar-nav {
          flex: 1;
          overflow-y: auto;
          padding: 0.75rem 0.5rem;
        }
        .sidebar-nav a {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 0.65rem 0.85rem;
          border-radius: 10px;
          color: #cbd5e1;
          font-weight: 600;
          font-size: 0.9rem;
          margin-bottom: 4px;
        }
        .sidebar-nav a:hover { background: rgba(255,255,255,0.06); color: white; }
        .sidebar-nav a.active {
          background: var(--primary-soft);
          color: #fff;
          box-shadow: inset 0 0 0 1px rgba(255,107,53,0.35);
        }
        .nav-ico { opacity: 0.85; width: 1.25rem; text-align: center; }
        .nav-section {
          font-size: 0.65rem;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          color: #64748b;
          padding: 1rem 0.85rem 0.35rem;
          font-weight: 700;
        }
        .sidebar-footer {
          padding: 1rem;
          border-top: 1px solid rgba(255,255,255,0.08);
        }
        .user-chip {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .avatar {
          width: 36px; height: 36px;
          border-radius: 10px;
          background: var(--primary);
          display: flex; align-items: center; justify-content: center;
          font-weight: 700;
          color: white;
        }
        .user-name { font-weight: 700; font-size: 0.9rem; }
        .user-role { font-size: 0.75rem; opacity: 0.65; }
        .main-area {
          min-height: 100vh;
          background: var(--bg);
        }
        .top-bar {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          padding: 1rem 1.25rem 0;
          max-width: 1200px;
          margin: 0 auto;
        }
        @media (min-width: 900px) {
          .top-bar { padding: 1.5rem 2rem 0; margin-left: 240px; }
        }
        .top-title { font-size: 1.15rem; margin: 0; }
        .top-sub { margin: 0.25rem 0 0; font-size: 0.8rem; color: var(--muted); font-weight: 500; }
        .top-pill { display: flex; align-items: center; font-size: 0.85rem; }
        .bottom-nav {
          position: fixed;
          left: 0; right: 0; bottom: 0;
          height: var(--bottom-nav);
          background: var(--surface);
          border-top: 1px solid var(--border);
          display: flex;
          justify-content: space-around;
          align-items: center;
          z-index: 50;
          padding-bottom: env(safe-area-inset-bottom);
          box-shadow: 0 -4px 20px rgba(15,23,42,0.06);
        }
        @media (min-width: 900px) {
          .bottom-nav { display: none; }
        }
        .bn-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 2px;
          color: var(--muted);
          font-size: 0.65rem;
          font-weight: 700;
          padding: 8px 12px;
          border-radius: 12px;
          min-width: 64px;
        }
        .bn-item.active { color: var(--primary); background: var(--primary-soft); }
        .bn-ico { font-size: 1.15rem; line-height: 1; }
        .bn-label { letter-spacing: 0.02em; }
      `}</style>
    </div>
  );
}
