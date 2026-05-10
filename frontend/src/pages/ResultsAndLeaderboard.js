import React, { useState, useEffect } from 'react';
import { Link, useLocation, useParams, useNavigate } from 'react-router-dom';
import { quizAPI } from '../services/api';

export function ResultsPage() {
  const location = useLocation();
  const { id } = useParams();
  const navigate = useNavigate();
  const [result, setResult] = useState(location.state?.result || null);
  const [loading, setLoading] = useState(!location.state?.result);
  const [activeTab, setActiveTab] = useState('summary');

  useEffect(() => {
    if (!result && id) {
      quizAPI.getSession(id)
        .then(r => setResult(r.data))
        .catch(() => navigate('/dashboard'))
        .finally(() => setLoading(false));
    }
  }, [id, result, navigate]);

  if (loading) return <div className="page centered"><div className="spinner"></div></div>;
  if (!result) return null;

  const percentage = Number(result.score || 0).toFixed(1);
  const getGrade = s => {
    if (s >= 90) return { label:'🏆 Excellent!', color:'var(--accent-green)' };
    if (s >= 70) return { label:'⭐ Great Job!', color:'#A78BFA' };
    if (s >= 50) return { label:'👍 Good Effort!', color:'var(--accent)' };
    return { label:'💪 Keep Practicing!', color:'var(--accent-red)' };
  };
  const grade = getGrade(result.score || 0);
  const formatTime = s => !s ? '0:00' : `${Math.floor(s/60)}:${(s%60).toString().padStart(2,'0')}`;

  return (
    <div className="page">
      <div className="container" style={{ maxWidth:'800px' }}>
        <div className="card card-glow text-center mb-32 animate-in" style={{ background:'radial-gradient(ellipse at 50% 0%, rgba(108,59,255,0.15), transparent 70%)' }}>
          <div style={{ fontSize:'4rem', fontFamily:'Syne', fontWeight:800, color:grade.color, marginBottom:'8px' }}>{percentage}%</div>
          <h2 style={{ fontSize:'1.5rem', marginBottom:'8px' }}>{grade.label}</h2>
          <p className="text-muted">{result.categoryName} • {new Date(result.completedAt).toLocaleDateString()}</p>
        </div>

        <div className="grid-4 mb-32 animate-in-delay-1">
          {[
            { value:result.correctAnswers, label:'Correct', color:'var(--accent-green)' },
            { value:(result.totalQuestions-result.correctAnswers), label:'Incorrect', color:'var(--accent-red)' },
            { value:result.totalQuestions, label:'Total', color:null },
            { value:formatTime(result.timeTaken), label:'Time', small:true },
          ].map((s,i) => (
            <div className="stat-card" key={i}>
              <div className="stat-value" style={{ ...(s.color?{color:s.color}:{}), ...(s.small?{fontSize:'1.8rem'}:{}) }}>{s.value}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          ))}
        </div>

        <div className="flex gap-8 mb-24">
          {['summary','review'].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)} className="btn" style={{ background:activeTab===tab?'var(--primary)':'var(--bg-elevated)', color:'var(--text)', border:`1px solid ${activeTab===tab?'var(--primary)':'var(--border)'}` }}>
              {tab==='summary' ? '📊 Summary' : '📝 Review Answers'}
            </button>
          ))}
        </div>

        {activeTab === 'summary' && (
          <div className="card animate-in">
            <h3 style={{ marginBottom:'16px' }}>Performance Summary</h3>
            <div style={{ display:'flex', flexDirection:'column', gap:'12px' }}>
              <div className="flex justify-between" style={{ padding:'12px', background:'var(--bg-elevated)', borderRadius:'8px' }}>
                <span className="text-muted">Category</span><strong>{result.categoryName || 'Mixed'}</strong>
              </div>
              <div className="flex justify-between" style={{ padding:'12px', background:'var(--bg-elevated)', borderRadius:'8px' }}>
                <span className="text-muted">Score</span><strong style={{ color:grade.color }}>{percentage}%</strong>
              </div>
              <div className="flex justify-between" style={{ padding:'12px', background:'var(--bg-elevated)', borderRadius:'8px' }}>
                <span className="text-muted">Correct Answers</span><strong>{result.correctAnswers} / {result.totalQuestions}</strong>
              </div>
              <div className="flex justify-between" style={{ padding:'12px', background:'var(--bg-elevated)', borderRadius:'8px' }}>
                <span className="text-muted">Time Taken</span><strong>{formatTime(result.timeTaken)}</strong>
              </div>
              <div className="flex justify-between" style={{ padding:'12px', background:'var(--bg-elevated)', borderRadius:'8px' }}>
                <span className="text-muted">Completed</span><strong>{new Date(result.completedAt).toLocaleString()}</strong>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'review' && result.answers && (
          <div className="animate-in">
            {result.answers.map((a, i) => (
              <div key={i} className="card mb-16" style={{ borderColor:a.isCorrect?'rgba(16,185,129,0.3)':'rgba(239,68,68,0.3)' }}>
                <div className="flex justify-between items-center mb-12">
                  <span className="text-sm text-muted">Question {i+1}</span>
                  <span className={`badge ${a.isCorrect?'badge-green':'badge-red'}`}>{a.isCorrect?'✓ Correct':'✗ Wrong'}</span>
                </div>
                <p style={{ marginBottom:'16px', fontWeight:500, lineHeight:1.5 }}>{a.questionText}</p>
                {['A','B','C','D'].map(key => {
                  const text = a[`option${key}`];
                  const isSelected = a.selectedAnswer === key;
                  const isCorrect = a.correctAnswer === key;
                  return (
                    <div key={key} style={{ padding:'10px 16px', borderRadius:'8px', marginBottom:'8px',
                      border:`1px solid ${isCorrect?'rgba(16,185,129,0.5)':isSelected&&!isCorrect?'rgba(239,68,68,0.5)':'var(--border)'}`,
                      background:isCorrect?'rgba(16,185,129,0.08)':isSelected&&!isCorrect?'rgba(239,68,68,0.08)':'var(--bg-elevated)',
                      display:'flex', alignItems:'center', gap:'12px', fontSize:'0.9rem' }}>
                      <strong style={{ width:'20px' }}>{key}.</strong>
                      <span style={{ flex:1 }}>{text}</span>
                      {isCorrect && <span style={{ color:'var(--accent-green)' }}>✓</span>}
                      {isSelected && !isCorrect && <span style={{ color:'var(--accent-red)' }}>✗</span>}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        )}

        <div className="flex justify-center gap-16 mt-32 animate-in-delay-2" style={{ flexWrap:'wrap' }}>
          <Link to="/quiz" className="btn btn-primary">🔄 New Quiz</Link>
          <Link to="/dashboard" className="btn btn-secondary">📊 Dashboard</Link>
          <Link to="/leaderboard" className="btn btn-secondary">🏆 Leaderboard</Link>
        </div>
      </div>
    </div>
  );
}

export function LeaderboardPage() {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    quizAPI.getLeaderboard().then(r => setEntries(r.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  const medals = ['🥇','🥈','🥉'];

  if (loading) return <div className="page centered"><div className="spinner"></div></div>;

  return (
    <div className="page">
      <div className="container" style={{ maxWidth:'800px' }}>
        <div className="text-center mb-32 animate-in">
          <h1 style={{ fontSize:'2.2rem', marginBottom:'12px' }}>🏆 Leaderboard</h1>
          <p className="text-muted">Top performers across all quizzes</p>
        </div>
        <div className="card animate-in-delay-1">
          {!entries.length ? (
            <div className="text-center" style={{ padding:'48px 0' }}>
              <div style={{ fontSize:'3rem', marginBottom:'16px' }}>🏆</div>
              <p className="text-muted">No scores yet. Be the first to play!</p>
            </div>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr><th>Rank</th><th>Player</th><th>Score</th><th>Result</th><th>Category</th><th>Date</th></tr>
                </thead>
                <tbody>
                  {entries.map((e,i) => (
                    <tr key={i}>
                      <td><span style={{ fontSize:i<3?'1.3rem':'0.9rem' }}>{i<3?medals[i]:`#${i+1}`}</span></td>
                      <td style={{ fontWeight:i<3?700:400, fontFamily:i<3?'Syne':'inherit' }}>{e.username}</td>
                      <td><span className={`badge ${e.score>=80?'badge-green':e.score>=50?'badge-yellow':'badge-red'}`}>{Number(e.score||0).toFixed(1)}%</span></td>
                      <td className="text-muted text-sm">{e.correctAnswers}/{e.totalQuestions}</td>
                      <td className="text-muted text-sm">{e.categoryName}</td>
                      <td className="text-muted text-sm">{new Date(e.completedAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
        <div className="text-center mt-32">
          <Link to="/quiz" className="btn btn-primary">Take a Quiz →</Link>
        </div>
      </div>
    </div>
  );
}
