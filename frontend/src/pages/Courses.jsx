import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { api } from '../api/http';

export function Courses() {
  const { data: courses, isLoading, error } = useQuery({
    queryKey: ['courses'],
    queryFn: () => api('/api/courses'),
  });

  if (isLoading) {
    return (
      <div className="page">
        <div className="skeleton" style={{ height: 120, marginBottom: 16 }} />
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
      <h2 style={{ marginBottom: 4 }}>Course catalog</h2>
      <p style={{ color: 'var(--muted)', marginBottom: '1.25rem' }}>Select a course to view sections and availability.</p>
      <div className="grid grid-2">
        {courses?.map((c) => (
          <Link key={c.CourseID} to={`/courses/${c.CourseID}`} className="course-card">
            <div className="course-top">
              <span className="badge badge-primary">{c.CourseCode}</span>
              <span className="badge badge-muted">{c.CreditHours} cr</span>
            </div>
            <h3>{c.CourseName}</h3>
            <p className="course-desc">{c.Description || 'No description.'}</p>
            {c.PrerequisitesList && (
              <p className="pre">Prerequisites: {c.PrerequisitesList}</p>
            )}
            <div className="course-meta">
              <span>{c.SectionCount ?? 0} sections</span>
              <span className="arrow">→</span>
            </div>
            <style>{`
              .course-card {
                display: block;
                background: var(--surface);
                border: 1px solid var(--border);
                border-radius: var(--radius);
                padding: 1.25rem;
                box-shadow: var(--shadow);
                color: inherit;
                transition: transform 0.15s ease, box-shadow 0.15s ease;
              }
              .course-card:hover {
                transform: translateY(-2px);
                box-shadow: var(--shadow-lg);
                border-color: rgba(255,107,53,0.35);
              }
              .course-top { display: flex; gap: 8px; margin-bottom: 10px; flex-wrap: wrap; }
              .course-desc { color: var(--muted); font-size: 0.88rem; margin: 8px 0; line-height: 1.45; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
              .pre { font-size: 0.78rem; color: var(--warning); font-weight: 600; margin: 0; }
              .course-meta { display: flex; justify-content: space-between; align-items: center; margin-top: 12px; font-size: 0.85rem; font-weight: 700; color: var(--primary); }
              .arrow { font-size: 1.1rem; }
            `}</style>
          </Link>
        ))}
      </div>
    </div>
  );
}
