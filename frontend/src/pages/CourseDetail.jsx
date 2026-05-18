import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api/http';
import { useAuth } from '../context/AuthContext';
import { useState } from 'react';

export function CourseDetail() {
  const { id } = useParams();
  const { user, enrollmentNo } = useAuth();
  const qc = useQueryClient();
  const [msg, setMsg] = useState(null);

  const { data: course, isLoading: lc } = useQuery({
    queryKey: ['course', id],
    queryFn: () => api(`/api/courses/${id}`),
  });

  const { data: sections, isLoading: ls } = useQuery({
    queryKey: ['sections', id],
    queryFn: () => api(`/api/courses/${id}/sections`),
  });

  const enroll = useMutation({
    mutationFn: ({ enrollmentNo: eno, sectionId }) =>
      api('/api/enrollment/enroll', { method: 'POST', body: { enrollmentNo: eno, sectionId } }),
    onSuccess: (data) => {
      setMsg({ type: 'ok', text: data.message });
      qc.invalidateQueries({ queryKey: ['sections', id] });
      if (enrollmentNo) qc.invalidateQueries({ queryKey: ['enrollments', enrollmentNo] });
    },
    onError: (err) => setMsg({ type: 'err', text: err.message }),
  });

  if (lc || ls) {
    return (
      <div className="page">
        <div className="skeleton" style={{ height: 48, maxWidth: 300, marginBottom: 16 }} />
        <div className="skeleton" style={{ height: 220 }} />
      </div>
    );
  }

  return (
    <div className="page">
      <Link to="/courses" style={{ fontSize: '0.85rem', fontWeight: 700 }}>
        ← Courses
      </Link>
      <div style={{ marginTop: 12 }}>
        <span className="badge badge-primary">{course?.CourseCode}</span>
        <h2 style={{ marginTop: 10 }}>{course?.CourseName}</h2>
        <p style={{ color: 'var(--muted)', maxWidth: 720 }}>{course?.Description}</p>
        {course?.Prerequisites?.length > 0 && (
          <div className="card" style={{ marginTop: 16, padding: '0.85rem 1rem' }}>
            <strong style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>Prerequisites</strong>
            <ul style={{ margin: '8px 0 0', paddingLeft: '1.25rem' }}>
              {course.Prerequisites.map((p) => (
                <li key={p.PrerequisiteCourseID}>
                  {p.CourseCode} — {p.CourseName}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {msg && (
        <div className={msg.type === 'ok' ? 'alert alert-success' : 'alert alert-error'} style={{ marginTop: 16 }}>
          {msg.text}
        </div>
      )}

      <h3 style={{ marginTop: '1.5rem' }}>Sections</h3>
      <p style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>
        Enrollment runs through <code>sp_EnrollStudent</code> (waitlist + concurrency safe seat decrement).
      </p>

      <div className="table-wrap" style={{ marginTop: 12 }}>
        <table>
          <thead>
            <tr>
              <th>Section</th>
              <th>Instructor</th>
              <th>Seats</th>
              <th>Fill</th>
              <th>Waitlist</th>
              <th>Schedule</th>
              {user?.Role === 'Student' && enrollmentNo && <th />}
            </tr>
          </thead>
          <tbody>
            {sections?.map((s) => (
              <tr key={s.SectionID}>
                <td>
                  <strong>{s.SectionName}</strong>
                  <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>{s.Semester}</div>
                </td>
                <td>{s.InstructorName || '—'}</td>
                <td>
                  {s.SeatsAvailable} / {s.TotalSeats}
                </td>
                <td>
                  <span className="badge badge-muted">{s.CapacityPct ?? 0}%</span>
                </td>
                <td>{s.WaitlistCount ?? 0}</td>
                <td style={{ fontSize: '0.8rem', maxWidth: 200 }}>
                  {(s.Schedule || []).map((t) => (
                    <div key={`${t.DayOfWeek}-${t.StartTime}`}>
                      {t.DayOfWeek} {t.StartTime}–{t.EndTime} · {t.RoomNumber}
                    </div>
                  ))}
                </td>
                {user?.Role === 'Student' && enrollmentNo && (
                  <td>
                    <button
                      type="button"
                      className="btn btn-primary"
                      style={{ padding: '0.45rem 0.85rem', fontSize: '0.82rem' }}
                      disabled={enroll.isPending}
                      onClick={() => enroll.mutate({ enrollmentNo, sectionId: s.SectionID })}
                    >
                      Enroll
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {user?.Role !== 'Student' && (
        <p style={{ marginTop: 16, fontSize: '0.88rem', color: 'var(--muted)' }}>
          Sign in as a linked student to enroll from this screen. Admins can use API or SQL for demos.
        </p>
      )}
    </div>
  );
}
