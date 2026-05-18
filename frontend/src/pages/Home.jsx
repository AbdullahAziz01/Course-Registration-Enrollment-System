import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { api } from '../api/http';
import { useAuth } from '../context/AuthContext';

export function Home() {
  const { user, isAdmin } = useAuth();

  const { data: health } = useQuery({
    queryKey: ['health'],
    queryFn: () => api('/api/health'),
    refetchInterval: 60_000,
  });

  const { data: stats } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: () => api('/api/admin/dashboard'),
    enabled: isAdmin,
  });

  return (
    <div className="page">
      <div className="hero card" style={{ marginBottom: '1.25rem', background: 'linear-gradient(135deg, #0f172a 0%, #1e3a5f 100%)', color: 'white', border: 'none' }}>
        <div className="grid grid-2" style={{ alignItems: 'center', gap: '1.5rem' }}>
          <div>
            <span className="badge" style={{ background: 'rgba(255,107,53,0.25)', color: '#ffcba8' }}>Spring 2026</span>
            <h2 style={{ margin: '0.75rem 0 0.5rem', fontSize: '1.5rem', color: 'white' }}>Course Registration &amp; Enrollment</h2>
            <p style={{ margin: 0, opacity: 0.88, fontSize: '0.95rem', lineHeight: 1.55 }}>
              ACID transactions, seat enforcement, waitlists, indexing experiments, concurrency analysis, and backup workflows—
              all anchored in Microsoft SQL Server.
            </p>
            <div style={{ marginTop: '1.25rem', display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              <Link to="/courses" className="btn btn-primary">Browse courses</Link>
              {user?.EnrollmentNo && (
                <Link to="/portal" className="btn btn-ghost" style={{ background: 'rgba(255,255,255,0.12)', color: 'white' }}>
                  My portal
                </Link>
              )}
            </div>
          </div>
          <div className="card" style={{ background: 'rgba(255,255,255,0.08)', borderColor: 'rgba(255,255,255,0.12)', color: 'white' }}>
            <h3 style={{ color: 'white', marginBottom: 12 }}>System status</h3>
            <p style={{ margin: 0, fontSize: '0.9rem', opacity: 0.9 }}>
              API:{' '}
              <strong style={{ color: health?.status === 'healthy' ? '#6ee7b7' : '#fca5a5' }}>
                {health?.status || '…'}
              </strong>
            </p>
            <p style={{ margin: '8px 0 0', fontSize: '0.85rem', opacity: 0.75 }}>
              {health?.database === 'connected' ? 'SQL Server connection pool active.' : 'Checking database…'}
            </p>
          </div>
        </div>
      </div>

      {isAdmin && stats && (
        <div className="grid grid-2 grid-4" style={{ marginBottom: '1.25rem' }}>
          {[
            ['Students', stats.totalStudents],
            ['Courses', stats.totalCourses],
            ['Active enrollments', stats.activeEnrollments],
            ['Waitlisted', stats.totalWaitlisted],
          ].map(([label, value]) => (
            <div key={label} className="stat-card">
              <div className="value">{value ?? '—'}</div>
              <div className="label">{label}</div>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-2">
        <div className="card">
          <h3>For students</h3>
          <p style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>
            Enroll through stored procedures that check prerequisites, schedule conflicts, and seat caps.
          </p>
          <Link to="/courses" className="btn btn-primary" style={{ marginTop: 12 }}>
            View sections
          </Link>
        </div>
        <div className="card">
          <h3>For administrators</h3>
          <p style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>
            Audit trails, query metrics, index usage, concurrency lab, and backup history—aligned with DAM coursework.
          </p>
          {isAdmin ? (
            <Link to="/admin" className="btn btn-outline" style={{ marginTop: 12 }}>
              Open admin
            </Link>
          ) : (
            <p style={{ marginTop: 12, fontSize: '0.85rem', color: 'var(--muted)' }}>Sign in as admin to access tools.</p>
          )}
        </div>
      </div>
    </div>
  );
}
