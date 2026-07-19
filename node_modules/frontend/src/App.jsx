import { useState } from 'react';

export default function App() {
  const [oldCode, setOldCode] = useState('');
  const [newCode, setNewCode] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleReview = async () => {
    setLoading(true);
    try {
      const response = await fetch('/review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ oldCode, newCode })
      });
      const data = await response.json();
      setResult(data);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-shell">
      <h1>Reviewer Agent</h1>
      <p>Paste the previous and updated code to review it.</p>

      <div className="grid">
        <label>
          <span>Old code</span>
          <textarea value={oldCode} onChange={(e) => setOldCode(e.target.value)} placeholder="Paste old code here" />
        </label>
        <label>
          <span>New code</span>
          <textarea value={newCode} onChange={(e) => setNewCode(e.target.value)} placeholder="Paste new code here" />
        </label>
      </div>

      <button onClick={handleReview} disabled={loading}>
        {loading ? 'Reviewing…' : 'Review'}
      </button>

      {result && (
        <section className="results">
          <div className="summary">
            <div>
              <strong>Quality score</strong>
              <div>{result.score}/100</div>
            </div>
            <div>
              <strong>Status</strong>
              <div className={`status ${result.status.toLowerCase()}`}>{result.status}</div>
            </div>
          </div>

          <div>
            <strong>Findings</strong>
            {result.findings.length === 0 ? (
              <p>No issues found.</p>
            ) : (
              <ul>
                {result.findings.map((finding, index) => (
                  <li key={`${finding.message}-${index}`}>{finding.message}</li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
