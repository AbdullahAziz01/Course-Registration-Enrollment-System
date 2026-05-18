import { useQuery } from '@tanstack/react-query';
import { api } from '../../api/http';
import { Link } from 'react-router-dom';

export function AdminDashboard() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: () => api('/api/admin/dashboard'),
  });

  if (isLoading) {
    return (
      <div className="page">
        <div className="skeleton" style={{ height: 120 }} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="page">
        <div className="alert alert-error">{error.message}</div>
      </div>
    );
  }

  const tiles = [
    ['Students', data.totalStudents],
    ['Courses', data.totalCourses],
    ['Sections', data.totalSections],
    ['Active enrollments', data.activeEnrollments],
    ['Waitlisted', data.totalWaitlisted],
    ['Audit entries', data.totalAuditEntries],
    ['Users', data.totalUsers],
  ];

  return (
    <div className="page">
      <h2>Administration</h2>
      <p style={{ color: 'var(--muted)' }}>Operational snapshot of the registration database.</p>
      <div className="grid grid-2 grid-4" style={{ marginTop: '1.25rem' }}>
        {tiles.map(([k, v]) => (
          <div key={k} className="stat-card">
            <div className="value">{v ?? '—'}</div>
            <div className="label">{k}</div>
          </div>
        ))}
      </div>
      <div className="grid grid-2" style={{ marginTop: '1.5rem' }}>
        <Link to="/admin/report" className="card" style={{ display: 'block', color: 'inherit' }}>
          <h3>Enrollment report</h3>
          <p style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>Section capacity and waitlists from <code>sp_GetEnrollmentReport</code>.</p>
        </Link>
        <Link to="/admin/audit" className="card" style={{ display: 'block', color: 'inherit' }}>
          <h3>Audit log</h3>
          <p style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>Trigger-captured enrollment and section changes.</p>
        </Link>
        <Link to="/admin/lab" className="card" style={{ display: 'block', color: 'inherit' }}>
          <h3>Concurrency lab</h3>
          <p style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>Isolation level experiments via <code>sp_TestConcurrency</code>.</p>
        </Link>
        <Link to="/admin/backup" className="card" style={{ display: 'block', color: 'inherit' }}>
          <h3>Backup</h3>
          <p style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>Full / differential backups via <code>sp_BackupDatabase</code>.</p>
        </Link>
      </div>
    </div>
  );
}
