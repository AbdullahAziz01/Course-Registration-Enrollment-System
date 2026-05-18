import { useQuery } from '@tanstack/react-query';
import { api } from '../../api/http';
import { useState } from 'react';

export function AdminReport() {
  const [courseId, setCourseId] = useState('');

  const { data, isLoading, error, refetch, isFetching } = useQuery({
    queryKey: ['enrollment-report', courseId || 'all'],
    queryFn: () => {
      const q = courseId ? `?courseId=${encodeURIComponent(courseId)}` : '';
      return api(`/api/courses/report/enrollment${q}`);
    },
  });

  return (
    <div className="page">
      <h2>Enrollment report</h2>
      <p style={{ color: 'var(--muted)' }}>
        Output from <code>sp_GetEnrollmentReport</code> — capacity and waitlist depth by section.
      </p>
      <div className="field" style={{ maxWidth: 320, marginTop: 16 }}>
        <label htmlFor="cid">Filter by course ID (optional)</label>
        <input
          id="cid"
          placeholder="e.g. 101"
          value={courseId}
          onChange={(e) => setCourseId(e.target.value)}
        />
      </div>
      <button type="button" className="btn btn-primary" style={{ marginTop: 8 }} disabled={isFetching} onClick={() => refetch()}>
        Refresh
      </button>
      {isLoading && <div className="skeleton" style={{ height: 160, marginTop: 16 }} />}
      {error && <div className="alert alert-error" style={{ marginTop: 16 }}>{error.message}</div>}
      {data && (
        <div className="table-wrap" style={{ marginTop: 16 }}>
          <table>
            <thead>
              <tr>
                <th>Course</th>
                <th>Section</th>
                <th>Instructor</th>
                <th>Seats</th>
                <th>Enrolled</th>
                <th>Wait</th>
                <th>%</th>
              </tr>
            </thead>
            <tbody>
              {data.map((row, i) => (
                <tr key={i}>
                  <td>
                    <strong>{row.CourseCode}</strong>
                    <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>{row.CourseName}</div>
                  </td>
                  <td>{row.SectionName}</td>
                  <td>{row.InstructorName || '—'}</td>
                  <td>
                    {row.SeatsAvailable} / {row.TotalSeats}
                  </td>
                  <td>{row.Enrolled}</td>
                  <td>{row.Waitlisted}</td>
                  <td>{row.CapacityPct}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
