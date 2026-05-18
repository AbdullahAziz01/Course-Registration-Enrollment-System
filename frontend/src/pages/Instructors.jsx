import { useQuery } from '@tanstack/react-query';
import { api } from '../api/http';

export function Instructors() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['instructors'],
    queryFn: () => api('/api/instructors'),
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
      <h2>Faculty</h2>
      <p style={{ color: 'var(--muted)' }}>Instructors linked to course sections.</p>
      <div className="grid grid-2" style={{ marginTop: '1rem' }}>
        {data?.map((i) => (
          <div key={i.InstructorID} className="card">
            <h3 style={{ marginBottom: 6 }}>{i.InstructorName}</h3>
            <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--muted)' }}>
              {i.Designation}
              {i.Department && ` · ${i.Department}`}
            </p>
            {i.Email && (
              <p style={{ margin: '8px 0 0', fontSize: '0.85rem' }}>
                <a href={`mailto:${i.Email}`}>{i.Email}</a>
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
