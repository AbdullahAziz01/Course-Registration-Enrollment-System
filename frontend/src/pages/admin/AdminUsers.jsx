import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../../api/http';

export function AdminUsers() {
  const qc = useQueryClient();
  const { data, isLoading, error } = useQuery({
    queryKey: ['admin-users'],
    queryFn: () => api('/api/admin/users'),
  });

  const toggle = useMutation({
    mutationFn: (id) => api(`/api/admin/users/${id}/toggle`, { method: 'PATCH' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-users'] }),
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
      <h2>Users</h2>
      <p style={{ color: 'var(--muted)' }}>Deactivate accounts for demos (does not delete rows).</p>
      <div className="table-wrap" style={{ marginTop: 12 }}>
        <table>
          <thead>
            <tr>
              <th>Username</th>
              <th>Role</th>
              <th>Enrollment</th>
              <th>Active</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {data?.map((u) => (
              <tr key={u.UserID}>
                <td>{u.Username}</td>
                <td>
                  <span className="badge badge-primary">{u.Role}</span>
                </td>
                <td>{u.EnrollmentNo || '—'}</td>
                <td>{u.IsActive ? 'Yes' : 'No'}</td>
                <td>
                  <button
                    type="button"
                    className="btn btn-outline"
                    style={{ padding: '0.35rem 0.65rem', fontSize: '0.78rem' }}
                    disabled={toggle.isPending}
                    onClick={() => toggle.mutate(u.UserID)}
                  >
                    Toggle
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
