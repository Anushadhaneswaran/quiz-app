import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { quizAPI } from '../services/api';

export default function DashboardPage() {
  const { user } = useAuth();
  const [history, setHistory] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    quizAPI.getHistory()
      .then(r => setHistory(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const formatTime = (seconds) => {
    if (!seconds) return '—';
    const m = Math.floor(seconds / 60), s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const getScoreBadge = (score) => {
    if (score >= 80) return 'badge-green';
    if (score >= 50) return 'badge-yellow';
    return 'badge-red';
  };

  return (
    <div className="page">
      <div className="container">
        <div className="flex justify-between items-center mb-32 animate-in">
          <div>
            <h1 style={{ fontSize: '2rem', marginBottom: '4px' }}>
              Hey, {user?.username} 👋
            </h1>
            <p className="text-muted">Here's your quiz activity at a glance.</p>
          </div>
          <Link to="/quiz" className="btn btn-primary">+ New Quiz</Link>
        </div>

        {loading ? (
          <div className="centered" style={{ height: '200px' }}>
            <div className="spinner"></div>
          </div>
        ) : (
          <>
            <div className="grid-4 mb-32 animate-in-delay-1">
              <div className="stat-card">
                <div className="stat-value">{history?.totalQuizzes || 0}</div>
                <div className="stat-label">Quizzes Taken</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">
                  {history?.averageScore ? `${history.averageScore.toFixed(1)}%` : '—'}
                </div>
                <div className="stat-label">Average Score</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">
                  {history?.sessions?.[0]?.score ? `${history.sessions[0].score.toFixed(1)}%` : '—'}
                </div>
                <div className="stat-label">Latest Score</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">
                  {history?.sessions?.reduce((best, s) => Math.max(best, s.score || 0), 0).toFixed(0)}%
                </div>
                <div className="stat-label">Best Score</div>
              </div>
            </div>

            <div className="card animate-in-delay-2">
              <div className="flex justify-between items-center mb-24">
                <h2 style={{ fontSize: '1.2rem' }}>Quiz History</h2>
                <span className="badge badge-purple">{history?.totalQuizzes || 0} total</span>
              </div>

              {!history?.sessions?.length ? (
                <div className="text-center" style={{ padding: '48px 0' }}>
                  <div style={{ fontSize: '3rem', marginBottom: '16px' }}>🎯</div>
                  <h3 style={{ marginBottom: '8px' }}>No quizzes yet!</h3>
                  <p className="text-muted mb-24">Take your first quiz to see results here.</p>
                  <Link to="/quiz" className="btn btn-primary">Take a Quiz</Link>
                </div>
              ) : (
                <div className="table-wrapper">
                  <table>
                    <thead>
                      <tr>
                        <th>Category</th>
                        <th>Score</th>
                        <th>Correct</th>
                        <th>Time</th>
                        <th>Date</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {history.sessions.map(s => (
                        <tr key={s.id}>
                          <td>{s.categoryName}</td>
                          <td>
                            <span className={`badge ${getScoreBadge(s.score)}`}>
                              {s.score?.toFixed(1)}%
                            </span>
                          </td>
                          <td className="text-muted">{s.correctAnswers}/{s.totalQuestions}</td>
                          <td className="text-muted">{formatTime(s.timeTaken)}</td>
                          <td className="text-muted text-sm">
                            {new Date(s.completedAt).toLocaleDateString()}
                          </td>
                          <td>
                            <Link to={`/results/${s.id}`} className="btn btn-secondary btn-sm">
                              Review
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
