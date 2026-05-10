import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { categoryAPI, quizAPI } from '../services/api';

export function QuizSelectPage() {
  const [categories, setCategories] = useState([]);
  const [selected, setSelected] = useState(null);
  const [numQuestions, setNumQuestions] = useState(10);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    categoryAPI.getAll().then(r => setCategories(r.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  const handleStart = async () => {
    setStarting(true);
    try {
      const res = await quizAPI.start({ categoryId: selected, numberOfQuestions: numQuestions });
      navigate('/quiz/play', { state: { quiz: res.data } });
    } catch (err) {
      alert('Failed to start quiz. Please try again.');
      setStarting(false);
    }
  };

  if (loading) return <div className="page centered"><div className="spinner"></div></div>;

  const icons = { 'Science':'🔬','Technology':'💻','History':'📜','General Knowledge':'🧩','Math':'🔢','Geography':'🌍' };

  return (
    <div className="page">
      <div className="container" style={{ maxWidth: '800px' }}>
        <div className="text-center mb-32 animate-in">
          <h1 style={{ fontSize: '2.2rem', marginBottom: '12px' }}>Choose Your Quiz</h1>
          <p className="text-muted">Pick a category and number of questions, then test your knowledge!</p>
        </div>

        <div className="card mb-24 animate-in-delay-1">
          <h3 style={{ marginBottom: '20px' }}>📁 Select Category</h3>
          <div className="grid-2">
            <div onClick={() => setSelected(null)} className="option-btn" style={{ cursor:'pointer', ...(selected===null?{borderColor:'var(--primary)',background:'rgba(108,59,255,0.15)'}:{}) }}>
              <span style={{ fontSize:'1.5rem' }}>🌐</span>
              <div><div style={{ fontWeight:600 }}>All Categories</div><div className="text-sm text-muted">Mixed questions</div></div>
            </div>
            {categories.map(cat => (
              <div key={cat.id} onClick={() => setSelected(cat.id)} className="option-btn" style={{ cursor:'pointer', ...(selected===cat.id?{borderColor:'var(--primary)',background:'rgba(108,59,255,0.15)'}:{}) }}>
                <span style={{ fontSize:'1.5rem' }}>{icons[cat.name]||'🧩'}</span>
                <div><div style={{ fontWeight:600 }}>{cat.name}</div><div className="text-sm text-muted">{cat.questionCount||0} questions</div></div>
              </div>
            ))}
          </div>
        </div>

        <div className="card mb-32 animate-in-delay-2">
          <h3 style={{ marginBottom:'20px' }}>🔢 Number of Questions</h3>
          <div style={{ display:'flex', gap:'12px', flexWrap:'wrap' }}>
            {[5,10,15,20].map(n => (
              <button key={n} onClick={() => setNumQuestions(n)} className="btn" style={{ background:numQuestions===n?'var(--primary)':'var(--bg-elevated)', color:'var(--text)', border:`1px solid ${numQuestions===n?'var(--primary)':'var(--border)'}`, fontWeight:numQuestions===n?700:400 }}>{n} Questions</button>
            ))}
          </div>
        </div>

        <div className="text-center animate-in-delay-3">
          <button onClick={handleStart} className="btn btn-primary btn-lg" disabled={starting}>
            {starting ? '⏳ Loading Quiz...' : '🚀 Start Quiz'}
          </button>
        </div>
      </div>
    </div>
  );
}

export function QuizPlayPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const quiz = location.state?.quiz;
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    if (!quiz) { navigate('/quiz'); return; }
    timerRef.current = setInterval(() => setTimeElapsed(t => t + 1), 1000);
    return () => clearInterval(timerRef.current);
  }, [quiz, navigate]);

  const handleAnswerSelect = useCallback((questionId, answer) => {
    setAnswers(prev => ({ ...prev, [questionId]: answer }));
  }, []);

  const handleSubmit = useCallback(async () => {
    if (!quiz) return;
    clearInterval(timerRef.current);
    setSubmitting(true);
    try {
      const res = await quizAPI.submit({ sessionId: quiz.sessionId, answers, timeTaken: timeElapsed });
      navigate('/results', { state: { result: res.data } });
    } catch {
      alert('Submit failed. Try again.');
      timerRef.current = setInterval(() => setTimeElapsed(t => t + 1), 1000);
      setSubmitting(false);
    }
  }, [quiz, answers, timeElapsed, navigate]);

  if (!quiz) return <div className="page centered"><div className="spinner"></div></div>;

  const questions = quiz.questions || [];
  const current = questions[currentIdx];
  if (!current) return <div className="page centered"><div className="spinner"></div></div>;

  const progress = ((currentIdx + 1) / questions.length) * 100;
  const answeredCount = Object.keys(answers).length;
  const formatTime = s => `${Math.floor(s/60)}:${(s%60).toString().padStart(2,'0')}`;
  const options = [
    { key:'A', text:current.optionA },
    { key:'B', text:current.optionB },
    { key:'C', text:current.optionC },
    { key:'D', text:current.optionD },
  ];
  const diffColors = { EASY:'badge-green', MEDIUM:'badge-yellow', HARD:'badge-red' };

  return (
    <div className="page">
      <div className="container" style={{ maxWidth:'720px' }}>
        <div className="flex justify-between items-center mb-16 animate-in">
          <span className="badge badge-purple">Question {currentIdx+1} / {questions.length}</span>
          <span className={`timer ${timeElapsed>300?'danger':timeElapsed>180?'warning':''}`}>⏱ {formatTime(timeElapsed)}</span>
        </div>
        <div className="progress-bar mb-32">
          <div className="progress-fill" style={{ width:`${progress}%` }}></div>
        </div>
        <div className="card mb-24 animate-in">
          <div className="flex items-center gap-8 mb-16">
            <span className="badge badge-purple">{current.categoryName||'General'}</span>
            <span className={`badge ${diffColors[current.difficulty]||'badge-yellow'}`}>{current.difficulty}</span>
          </div>
          <h2 style={{ fontSize:'1.25rem', lineHeight:1.6, fontFamily:'DM Sans' }}>{current.questionText}</h2>
        </div>
        <div className="animate-in-delay-1">
          {options.map(opt => (
            <button key={opt.key} className={`option-btn ${answers[current.id]===opt.key?'selected':''}`}
              onClick={() => handleAnswerSelect(current.id, opt.key)} disabled={submitting}>
              <span className="option-label">{opt.key}</span>
              <span style={{ flex:1, textAlign:'left' }}>{opt.text}</span>
            </button>
          ))}
        </div>
        <div className="flex justify-between items-center mt-24 animate-in-delay-2">
          <button className="btn btn-secondary" disabled={currentIdx===0||submitting} onClick={() => setCurrentIdx(i=>i-1)}>← Prev</button>
          <span className="text-sm text-muted">{answeredCount}/{questions.length} answered</span>
          {currentIdx < questions.length-1
            ? <button className="btn btn-primary" onClick={() => setCurrentIdx(i=>i+1)} disabled={submitting}>Next →</button>
            : <button className="btn btn-success" onClick={handleSubmit} disabled={submitting} style={{ background:'var(--accent-green)' }}>{submitting?'⏳ Submitting...':'✓ Submit Quiz'}</button>
          }
        </div>
        <div style={{ display:'flex', flexWrap:'wrap', gap:'8px', justifyContent:'center', marginTop:'32px' }}>
          {questions.map((q,i) => (
            <button key={i} onClick={() => setCurrentIdx(i)} style={{ width:'32px', height:'32px', borderRadius:'50%', border:i===currentIdx?'2px solid var(--primary)':'2px solid transparent', cursor:'pointer', fontWeight:700, fontSize:'0.75rem', background:i===currentIdx?'var(--primary)':answers[q.id]?'var(--accent-green)':'var(--bg-elevated)', color:'var(--text)', transition:'all 0.2s' }}>{i+1}</button>
          ))}
        </div>
        {answeredCount===questions.length && currentIdx<questions.length-1 && (
          <div className="text-center mt-24" style={{ padding:'16px', background:'rgba(16,185,129,0.08)', border:'1px solid rgba(16,185,129,0.3)', borderRadius:'12px' }}>
            <p className="text-sm" style={{ color:'var(--accent-green)', marginBottom:'12px' }}>✓ All answered! Ready to submit?</p>
            <button className="btn btn-success" onClick={handleSubmit} disabled={submitting} style={{ background:'var(--accent-green)' }}>{submitting?'Submitting...':'Submit Quiz Now'}</button>
          </div>
        )}
      </div>
    </div>
  );
}
