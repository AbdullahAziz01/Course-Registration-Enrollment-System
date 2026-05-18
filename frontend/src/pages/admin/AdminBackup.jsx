import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../../api/http';

export function AdminBackup() {
  const qc = useQueryClient();
  const history = useQuery({
    queryKey: ['backup-history'],
    queryFn: () => api('/api/admin/backup-history'),
  });

  const backup = useMutation({
    mutationFn: (backupType) => api('/api/admin/backup', { method: 'POST', body: { backupType } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['backup-history'] }),
  });

  return (
    <div className="page">
      <h2>Backup &amp; recovery</h2>
      <p style={{ color: 'var(--muted)', maxWidth: 720 }}>
        Triggers <code>sp_BackupDatabase</code>. Ensure SQL Server can write to <code>BACKUP_PATH</code> on the machine
        running the instance (see backend <code>.env</code>).
      </p>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 16 }}>
        <button type="button" className="btn btn-primary" disabled={backup.isPending} onClick={() => backup.mutate('Full')}>
          Full backup
        </button>
        <button type="button" className="btn btn-outline" disabled={backup.isPending} onClick={() => backup.mutate('Differential')}>
          Differential
        </button>
      </div>
      {backup.isSuccess && (
        <div className="alert alert-success" style={{ marginTop: 16 }}>
          {backup.data.message} — <code style={{ wordBreak: 'break-all' }}>{backup.data.path}</code>
        </div>
      )}
      {backup.isError && <div className="alert alert-error" style={{ marginTop: 16 }}>{backup.error.message}</div>}

      <h3 style={{ marginTop: '1.5rem' }}>History</h3>
      {history.isLoading ? (
        <div className="skeleton" style={{ height: 120, marginTop: 12 }} />
      ) : (
        <div className="table-wrap" style={{ marginTop: 12 }}>
          <table>
            <thead>
              <tr>
                <th>Started</th>
                <th>Type</th>
                <th>Status</th>
                <th>Path</th>
              </tr>
            </thead>
            <tbody>
              {history.data?.map((row) => (
                <tr key={row.BackupID}>
                  <td style={{ fontSize: '0.82rem' }}>{new Date(row.StartedAt).toLocaleString()}</td>
                  <td>{row.BackupType}</td>
                  <td>
                    <span
                      className={`badge ${
                        row.Status === 'Success' ? 'badge-success' : row.Status === 'Failed' ? 'badge-warn' : 'badge-muted'
                      }`}
                    >
                      {row.Status}
                    </span>
                  </td>
                  <td style={{ fontSize: '0.72rem', maxWidth: 260, wordBreak: 'break-all' }}>{row.BackupPath}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
