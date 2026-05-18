import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { api } from '../api/http';
import { useAuth } from '../context/AuthContext';
import { useState } from 'react';

export function Portal() {
  const { user, enrollmentNo } = useAuth();
  const qc = useQueryClient();
  const [msg, setMsg] = useState(null);

  const eno = enrollmentNo || user?.EnrollmentNo;

  const { data: enrollments, isLoading: le } = useQuery({
    queryKey: ['enrollments', eno],
    queryFn: () => api(`/api/students/${encodeURIComponent(eno)}/enrollments`),
    enabled: !!eno,
  });

  const { data: schedule, isLoading: ls } = useQuery({
    queryKey: ['schedule', eno],
    queryFn: () => api(`/api/students/${encodeURIComponent(eno)}/schedule`),
    enabled: !!eno,
  });

  const drop = useMutation({
    mutationFn: ({ sectionId }) =>
      api('/api/enrollment/drop', { method: 'POST', body: { enrollmentNo: eno, sectionId } }),
    onSuccess: (data) => {
      setMsg({ type: 'ok', text: data.message });
      qc.invalidateQueries({ queryKey: ['enrollments', eno] });
      qc.invalidateQueries({ queryKey: ['schedule', eno] });
      qc.invalidateQueries({ queryKey: ['courses'] });
    },
    onError: (err) => setMsg({ type: 'err', text: err.message }),
  });

  if (!eno) {
    return (
      <div className="page">
        <div className="card">
          <h2>My portal</h2>
          <p style={{ color: 'var(--muted)' }}>
            Your account is not linked to a student record. Register with an enrollment number or contact an administrator.
          </p>
          <Link to="/register" className="btn btn-primary" style={{ marginTop: 12 }}>
            Register
          </Link>
        </div>
      </div>
    );
  }

  if (le || ls) {
    return (
      <div className="page">
        <div className="skeleton" style={{ height: 200 }} />
      </div>
    );
  }

  return (
    <div className="page">
      <h2>My portal</h2>
      <p style={{ color: 'var(--muted)' }}>
        {user?.StudentName || user?.Username} · <code>{eno}</code>
      </p>

      {msg && (
        <div className={msg.type === 'ok' ? 'alert alert-success' : 'alert alert-error'} style={{ marginTop: 12 }}>
          {msg.text}
        </div>
      )}

      <div className="grid grid-2" style={{ marginTop: '1.25rem' }}>
        <div className="card">
          <h3>Weekly schedule</h3>
          {!schedule?.length ? (
            <p style={{ color: 'var(--muted)' }}>No active sections.</p>
          ) : (
            <ul style={{ margin: 0, paddingLeft: '1.1rem', fontSize: '0.9rem' }}>
              {schedule.map((row, i) => (
                <li key={i} style={{ marginBottom: 8 }}>
                  <strong>{row.CourseCode}</strong> · Sec {row.SectionName} · {row.DayOfWeek}{' '}
                  {row.StartTime}–{row.EndTime} · {row.RoomNumber}
                  <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>{row.InstructorName}</div>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="card">
          <h3>Enrollment activity</h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>
            Drops call <code>sp_DropCourse</code> (waitlist promotion + seat restore).
          </p>
        </div>
      </div>

      <h3 style={{ marginTop: '1.5rem' }}>Courses</h3>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Course</th>
              <th>Section</th>
              <th>Status</th>
              <th>Grade</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {enrollments?.map((e) => (
              <tr key={e.EnrollmentID}>
                <td>
                  <strong>{e.CourseCode}</strong>
                  <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>{e.CourseName}</div>
                </td>
                <td>{e.SectionName}</td>
                <td>
                  <span
                    className={`badge ${
                      e.Status === 'Active' ? 'badge-success' : e.Status === 'Waitlisted' ? 'badge-warn' : 'badge-muted'
                    }`}
                  >
                    {e.Status}
                  </span>
                </td>
                <td>{e.Grade || '—'}</td>
                <td>
                  {e.Status === 'Active' && (
                    <button
                      type="button"
                      className="btn btn-outline"
                      style={{ padding: '0.35rem 0.65rem', fontSize: '0.78rem' }}
                      disabled={drop.isPending}
                      onClick={() => {
                        if (confirm('Drop this course?')) drop.mutate({ sectionId: e.SectionID });
                      }}
                    >
                      Drop
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Link to="/courses" className="btn btn-primary" style={{ marginTop: 16 }}>
        Add courses
      </Link>
    </div>
  );
}
