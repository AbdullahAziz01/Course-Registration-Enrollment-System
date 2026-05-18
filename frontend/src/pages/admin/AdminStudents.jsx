import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../../api/http';

export function AdminStudents() {
  const qc = useQueryClient();
  const [query, setQuery] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [gradeValues, setGradeValues] = useState({});

  const studentSearch = useQuery({
    queryKey: ['admin-students', query],
    queryFn: async () => api(`/api/admin/students?q=${encodeURIComponent(query)}`),
    enabled: false,
  });

  const enrollmentsQuery = useQuery({
    queryKey: ['admin-student-enrollments', selectedStudent?.EnrollmentNo],
    queryFn: async () => api(`/api/students/${selectedStudent.EnrollmentNo}/enrollments`),
    enabled: !!selectedStudent,
  });

  const updateStatus = useMutation({
    mutationFn: async ({ enrollmentId, status, grade }) =>
      api(`/api/admin/enrollments/${enrollmentId}/status`, {
        method: 'PATCH',
        body: { status, grade: grade || undefined },
      }),
    onSuccess: () => {
      enrollmentsQuery.refetch();
      qc.invalidateQueries({ queryKey: ['admin-students', query] });
    },
  });

  const searchStudents = async (event) => {
    event.preventDefault();
    setSelectedStudent(null);
    studentSearch.refetch();
  };

  const studentList = studentSearch.data || [];

  const userStatusQuery = useQuery({
    queryKey: ['admin-student-user-status', selectedStudent?.EnrollmentNo],
    queryFn: async () => api(`/api/admin/students/${selectedStudent.EnrollmentNo}/user-status`),
    enabled: !!selectedStudent,
  });

  const toggleUserStatus = useMutation({
    mutationFn: async () => api(`/api/admin/students/${selectedStudent.EnrollmentNo}/toggle-user-status`, { method: 'PATCH' }),
    onSuccess: () => {
      userStatusQuery.refetch();
    },
  });

  return (
    <div className="page">
      <h2>Student Progress</h2>
      <p style={{ color: 'var(--muted)' }}>
        Search students by enrollment number or name, then update their enrollment status to Completed/Failed/Dropped.
      </p>

      <form onSubmit={searchStudents} style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 16 }}>
        <input
          type="search"
          placeholder="Search by enrollment or student name"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="input"
          style={{ flex: '1 1 320px' }}
        />
        <button type="submit" className="btn btn-primary" disabled={studentSearch.isFetching}>
          {studentSearch.isFetching ? 'Searching…' : 'Search'}
        </button>
      </form>

      <div style={{ marginTop: 20 }}>
        {studentSearch.isError && <div className="alert alert-error">{studentSearch.error.message}</div>}

        <div className="table-wrap" style={{ marginTop: 12 }}>
          <table>
            <thead>
              <tr>
                <th>Enrollment</th>
                <th>Name</th>
                <th>Department</th>
                <th>Semester</th>
                <th>Active</th>
                <th>Completed</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {studentList.length === 0 && (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', color: 'var(--muted)' }}>
                    {studentSearch.isLoading || studentSearch.isFetching
                      ? 'Loading students...'
                      : 'No students found. Try a broader search term.'}
                  </td>
                </tr>
              )}
              {studentList.map((student) => (
                <tr key={student.EnrollmentNo}>
                  <td>{student.EnrollmentNo}</td>
                  <td>{student.StudentName}</td>
                  <td>{student.Department}</td>
                  <td>{student.Semester}</td>
                  <td>{student.ActiveCourses}</td>
                  <td>{student.CompletedCourses}</td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-outline"
                      onClick={() => setSelectedStudent(student)}
                    >
                      View enrollments
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedStudent && (
        <div style={{ marginTop: 30 }}>
          <h3>Enrollments for {selectedStudent.StudentName}</h3>
          {userStatusQuery.isLoading && <div>Loading user status…</div>}
          {userStatusQuery.isError && <div className="alert alert-error">{userStatusQuery.error.message}</div>}
          {userStatusQuery.data && (
            <div style={{ marginBottom: 16 }}>
              <strong>User Account:</strong> {userStatusQuery.data.IsActive ? 'Active' : 'Deactivated'}
              <button
                type="button"
                className="btn btn-outline"
                style={{ marginLeft: 12 }}
                disabled={toggleUserStatus.isLoading}
                onClick={() => toggleUserStatus.mutate()}
              >
                {toggleUserStatus.isLoading ? 'Toggling…' : 'Toggle Status'}
              </button>
            </div>
          )}
          {enrollmentsQuery.isLoading && <div>Loading enrollments…</div>}
          {enrollmentsQuery.isError && <div className="alert alert-error">{enrollmentsQuery.error.message}</div>}

          <div className="table-wrap" style={{ marginTop: 12 }}>
            <table>
              <thead>
                <tr>
                  <th>Course</th>
                  <th>Section</th>
                  <th>Semester</th>
                  <th>Status</th>
                  <th>Grade</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {enrollmentsQuery.data?.map((enrollment) => (
                  <tr key={enrollment.EnrollmentID}>
                    <td>{enrollment.CourseCode} — {enrollment.CourseName}</td>
                    <td>{enrollment.SectionName}</td>
                    <td>{enrollment.Semester}</td>
                    <td>{enrollment.Status}</td>
                    <td>{enrollment.Grade || '—'}</td>
                    <td style={{ display: 'grid', gap: 6 }}>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 120px', gap: 6 }}>
                        <input
                          type="text"
                          placeholder="Grade"
                          value={gradeValues[enrollment.EnrollmentID] || ''}
                          onChange={(event) =>
                            setGradeValues((prev) => ({
                              ...prev,
                              [enrollment.EnrollmentID]: event.target.value.toUpperCase().slice(0, 2),
                            }))
                          }
                          className="input"
                          style={{ minWidth: 0 }}
                        />
                        <button
                          type="button"
                          className="btn btn-outline"
                          disabled={updateStatus.isLoading}
                          onClick={() =>
                            updateStatus.mutate({
                              enrollmentId: enrollment.EnrollmentID,
                              status: 'Completed',
                              grade: gradeValues[enrollment.EnrollmentID],
                            })
                          }
                        >
                          Mark completed
                        </button>
                      </div>
                      {enrollment.Status !== 'Failed' && (
                        <button
                          type="button"
                          className="btn btn-error btn-outline"
                          disabled={updateStatus.isLoading}
                          onClick={() =>
                            updateStatus.mutate({
                              enrollmentId: enrollment.EnrollmentID,
                              status: 'Failed',
                              grade: gradeValues[enrollment.EnrollmentID],
                            })
                          }
                        >
                          Mark failed
                        </button>
                      )}
                      {enrollment.Status !== 'Dropped' && (
                        <button
                          type="button"
                          className="btn btn-secondary btn-outline"
                          disabled={updateStatus.isLoading}
                          onClick={() =>
                            updateStatus.mutate({
                              enrollmentId: enrollment.EnrollmentID,
                              status: 'Dropped',
                            })
                          }
                        >
                          Mark dropped
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {enrollmentsQuery.data?.length === 0 && (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', color: 'var(--muted)' }}>
                      No enrollments found for this student.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
