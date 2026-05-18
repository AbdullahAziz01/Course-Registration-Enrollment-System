import { useQuery } from '@tanstack/react-query';
import { api } from '../../api/http';

export function AdminAudit() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['audit', 1],
    queryFn: () => api('/api/admin/audit-log?page=1&limit=100'),
  });

  if (isLoading) {
    return (
      <div className="page">
        <div className="skeleton" style={{ height: 240 }} />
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

  return (
    <div className="page">
      <h2>Audit log</h2>
      <p style={{ color: 'var(--muted)' }}>{data.total} total entries (showing first 100).</p>
      <div className="table-wrap" style={{ marginTop: 12 }}>
        <table>
          <thead>
            <tr>
              <th>Time</th>
              <th>Table</th>
              <th>Op</th>
              <th>Record</th>
            </tr>
          </thead>
          <tbody>
            {data.data?.map((row) => (
              <tr key={row.LogID}>
                <td style={{ whiteSpace: 'nowrap', fontSize: '0.82rem' }}>
                  {row.PerformedAt ? new Date(row.PerformedAt).toLocaleString() : '—'}
                </td>
                <td>{row.TableName}</td>
                <td>
                  <span className="badge badge-muted">{row.Operation}</span>
                </td>
                <td style={{ fontSize: '0.78rem', maxWidth: 280 }}>{row.RecordID}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
