import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { api } from '../../api/http';

export function AdminLab() {
  const [isolationLevel, setIsolationLevel] = useState('READ_COMMITTED');
  const [sectionId, setSectionId] = useState(3);

  const run = useMutation({
    mutationFn: () =>
      api('/api/admin/test-concurrency', {
        method: 'POST',
        body: { isolationLevel, sectionId: Number(sectionId) },
      }),
  });

  return (
    <div className="page">
      <h2>Concurrency lab</h2>
      <p style={{ color: 'var(--muted)', maxWidth: 640 }}>
        Runs <code>sp_TestConcurrency</code> to compare read consistency under different isolation levels. Results are
        also inserted into <code>QueryMetrics</code>.
      </p>
      <div className="card" style={{ marginTop: 16, maxWidth: 480 }}>
        <div className="field">
          <label htmlFor="iso">Isolation level</label>
          <select id="iso" value={isolationLevel} onChange={(e) => setIsolationLevel(e.target.value)}>
            <option value="READ_COMMITTED">READ COMMITTED</option>
            <option value="READ_UNCOMMITTED">READ UNCOMMITTED</option>
            <option value="SERIALIZABLE">SERIALIZABLE</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="sid">Section ID</label>
          <input id="sid" type="number" value={sectionId} onChange={(e) => setSectionId(e.target.value)} />
        </div>
        <button type="button" className="btn btn-primary" disabled={run.isPending} onClick={() => run.mutate()}>
          {run.isPending ? 'Running…' : 'Run test'}
        </button>
      </div>
      {run.isError && <div className="alert alert-error" style={{ marginTop: 16 }}>{run.error.message}</div>}
      {run.data && (
        <pre
          className="card"
          style={{
            marginTop: 16,
            overflow: 'auto',
            fontSize: '0.85rem',
            background: '#0f172a',
            color: '#e2e8f0',
            border: 'none',
          }}
        >
          {JSON.stringify(run.data, null, 2)}
        </pre>
      )}
    </div>
  );
}
