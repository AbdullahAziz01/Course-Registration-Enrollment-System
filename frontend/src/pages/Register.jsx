import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function Register() {
  const [form, setForm] = useState({
    username: '',
    password: '',
    role: 'Student',
    enrollmentNo: '',
    studentName: '',
    email: '',
    phone: '',
    department: '',
    semester: '',
    cgpa: '',

    instructorName: '',
    designation: '',
  });
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');
  const [busy, setBusy] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  function set(k, v) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    setOk('');
    setBusy(true);
    try {
      const body = {
        username: form.username,
        password: form.password,
        role: form.role,
        enrollmentNo: form.role === 'Student' ? form.enrollmentNo || null : null,

        studentName: form.role === 'Student' ? form.studentName || null : null,
        email: form.role !== 'Admin' ? form.email || null : null,
        phone: form.role === 'Student' ? form.phone || null : null,
        department: form.role !== 'Admin' ? form.department || null : null,
        semester: form.role === 'Student' ? form.semester || null : null,
        cgpa: form.role === 'Student' ? form.cgpa || null : null,

        instructorName: form.role === 'Instructor' ? form.instructorName || null : null,
        designation: form.role === 'Instructor' ? form.designation || null : null,
      };
      await register(body);
      setOk('Account created. You can sign in now.');
      setTimeout(() => navigate('/login'), 1200);
    } catch (err) {
      setError(err.message || 'Registration failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card card">
        <h1 style={{ marginBottom: '0.25rem' }}>Create account</h1>
        <p style={{ margin: '0 0 1.25rem', color: 'var(--muted)', fontSize: '0.9rem' }}>
          Student and instructor accounts are stored in the database (not just demo users).
        </p>
        {error && <div className="alert alert-error" style={{ marginBottom: 16 }}>{error}</div>}
        {ok && <div className="alert alert-success" style={{ marginBottom: 16 }}>{ok}</div>}
        <form onSubmit={onSubmit}>
          <div className="field">
            <label htmlFor="username">Username</label>
            <input id="username" value={form.username} onChange={(e) => set('username', e.target.value)} required />
          </div>
          <div className="field">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={form.password}
              onChange={(e) => set('password', e.target.value)}
              required
              minLength={6}
            />
          </div>
          <div className="field">
            <label htmlFor="role">Role</label>
            <select id="role" value={form.role} onChange={(e) => set('role', e.target.value)}>
              <option value="Student">Student</option>
              <option value="Instructor">Instructor</option>
              <option value="Admin">Admin</option>
            </select>
          </div>
          {form.role === 'Student' && (
            <>
              <div className="field">
                <label htmlFor="eno">Enrollment number</label>
                <input
                  id="eno"
                  placeholder="e.g. FA21-BCS-001"
                  value={form.enrollmentNo}
                  onChange={(e) => set('enrollmentNo', e.target.value)}
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="sname">Student name</label>
                <input
                  id="sname"
                  placeholder="e.g. Ali Ahmed"
                  value={form.studentName}
                  onChange={(e) => set('studentName', e.target.value)}
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="semail">Email</label>
                <input
                  id="semail"
                  type="email"
                  placeholder="name@example.com"
                  value={form.email}
                  onChange={(e) => set('email', e.target.value)}
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="dept">Department</label>
                <input
                  id="dept"
                  placeholder="e.g. Computer Science"
                  value={form.department}
                  onChange={(e) => set('department', e.target.value)}
                />
              </div>
              <div className="grid grid-2" style={{ gap: 12 }}>
                <div className="field">
                  <label htmlFor="sem">Semester</label>
                  <input
                    id="sem"
                    type="number"
                    min={1}
                    max={8}
                    placeholder="1-8"
                    value={form.semester}
                    onChange={(e) => set('semester', e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="cgpa">CGPA</label>
                  <input
                    id="cgpa"
                    type="number"
                    step="0.01"
                    min={0}
                    max={4}
                    placeholder="0.00-4.00"
                    value={form.cgpa}
                    onChange={(e) => set('cgpa', e.target.value)}
                  />
                </div>
              </div>
              <div className="field">
                <label htmlFor="phone">Phone (optional)</label>
                <input
                  id="phone"
                  placeholder="03xx-xxxxxxx"
                  value={form.phone}
                  onChange={(e) => set('phone', e.target.value)}
                />
              </div>
            </>
          )}
          {form.role === 'Instructor' && (
            <>
              <div className="field">
                <label htmlFor="iname">Instructor name</label>
                <input
                  id="iname"
                  placeholder="e.g. Dr. Sana Fatima"
                  value={form.instructorName}
                  onChange={(e) => set('instructorName', e.target.value)}
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="iemail">Email</label>
                <input
                  id="iemail"
                  type="email"
                  placeholder="name@example.com"
                  value={form.email}
                  onChange={(e) => set('email', e.target.value)}
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="idept">Department</label>
                <input
                  id="idept"
                  placeholder="e.g. Computer Science"
                  value={form.department}
                  onChange={(e) => set('department', e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="desig">Designation (optional)</label>
                <input
                  id="desig"
                  placeholder="e.g. Lecturer"
                  value={form.designation}
                  onChange={(e) => set('designation', e.target.value)}
                />
              </div>
            </>
          )}
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={busy}>
            {busy ? 'Creating…' : 'Register'}
          </button>
        </form>
        <p style={{ marginTop: '1.25rem', textAlign: 'center' }}>
          <Link to="/login">Back to sign in</Link>
        </p>
      </div>
      <style>{`
        .auth-page {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 1.5rem;
          background: var(--bg);
        }
        .auth-card { max-width: 440px; width: 100%; }
      `}</style>
    </div>
  );
}
