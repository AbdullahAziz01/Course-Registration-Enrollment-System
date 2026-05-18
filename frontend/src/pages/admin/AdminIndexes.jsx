import { useQuery } from '@tanstack/react-query';
import { api } from '../../api/http';

export function AdminIndexes() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['index-analysis'],
    queryFn: () => api('/api/admin/index-analysis'),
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
      <h2>Index usage</h2>
      <p style={{ color: 'var(--muted)' }}>Live DMVs: seeks, scans, and updates per index.</p>
      <div className="table-wrap" style={{ marginTop: 12 }}>
        <table>
          <thead>
            <tr>
              <th>Table</th>
              <th>Index</th>
              <th>Type</th>
              <th>Seeks</th>
              <th>Scans</th>
              <th>Updates</th>
            </tr>
          </thead>
          <tbody>
            {data?.slice(0, 60).map((row, i) => (
              <tr key={`${row.TableName}-${row.IndexName}-${i}`}>
                <td>{row.TableName}</td>
                <td style={{ fontSize: '0.82rem' }}>{row.IndexName}</td>
                <td>{row.IndexType}</td>
                <td>{row.user_seeks}</td>
                <td>{row.user_scans}</td>
                <td>{row.user_updates}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
