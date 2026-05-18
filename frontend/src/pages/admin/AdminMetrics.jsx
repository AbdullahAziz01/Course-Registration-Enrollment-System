import { useQuery } from '@tanstack/react-query';
import { api } from '../../api/http';

export function AdminMetrics() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['query-metrics'],
    queryFn: () => api('/api/admin/query-metrics'),
  });

  if (isLoading) {
    return (
      <div className="page">
        <div className="skeleton" style={{ height: 200 }} />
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
      <h2>Query metrics</h2>
      <p style={{ color: 'var(--muted)' }}>Captured timings from DAM experiments (<code>QueryMetrics</code>).</p>
      <div className="table-wrap" style={{ marginTop: 12 }}>
        <table>
          <thead>
            <tr>
              <th>Recorded</th>
              <th>Query</th>
              <th>Ms</th>
              <th>Isolation</th>
            </tr>
          </thead>
          <tbody>
            {data?.slice(0, 80).map((row) => (
              <tr key={row.MetricID}>
                <td style={{ fontSize: '0.82rem' }}>{new Date(row.RecordedAt).toLocaleString()}</td>
                <td>{row.QueryName}</td>
                <td>{row.ExecutionTimeMs ?? '—'}</td>
                <td>{row.IsolationLevel || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
