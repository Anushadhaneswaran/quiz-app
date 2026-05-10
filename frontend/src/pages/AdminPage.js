import React, { useState, useEffect } from 'react';
import { categoryAPI, questionAPI } from '../services/api';

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState('questions');
  const [categories, setCategories] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);

  // Question form state
  const [qForm, setQForm] = useState({
    categoryId: '', questionText: '', optionA: '', optionB: '',
    optionC: '', optionD: '', correctAnswer: 'A', difficulty: 'MEDIUM'
  });
  const [editQId, setEditQId] = useState(null);
  const [qSaving, setQSaving] = useState(false);

  // Category form state
  const [cForm, setCForm] = useState({ name: '', description: '' });
  const [editCId, setEditCId] = useState(null);
  const [cSaving, setCSaving] = useState(false);

  const [message, setMessage] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [catRes, qRes] = await Promise.all([categoryAPI.getAll(), questionAPI.getAll()]);
      setCategories(catRes.data);
      setQuestions(qRes.data);
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  useEffect(() => { loadData(); }, []);

  const showMessage = (msg) => {
    setMessage(msg);
    setTimeout(() => setMessage(''), 3000);
  };

  // =================== QUESTION CRUD ===================
  const handleQSubmit = async (e) => {
    e.preventDefault();
    setQSaving(true);
    try {
      if (editQId) {
        await questionAPI.update(editQId, qForm);
        showMessage('✓ Question updated successfully');
      } else {
        await questionAPI.create(qForm);
        showMessage('✓ Question created successfully');
      }
      resetQForm();
      loadData();
    } catch (err) { showMessage('✗ Failed to save question'); }
    setQSaving(false);
  };

  const resetQForm = () => {
    setQForm({ categoryId: '', questionText: '', optionA: '', optionB: '',
      optionC: '', optionD: '', correctAnswer: 'A', difficulty: 'MEDIUM' });
    setEditQId(null);
  };

  const editQuestion = (q) => {
    setQForm({
      categoryId: q.categoryId || '',
      questionText: q.questionText,
      optionA: q.optionA, optionB: q.optionB,
      optionC: q.optionC, optionD: q.optionD,
      correctAnswer: q.correctAnswer, difficulty: q.difficulty,
    });
    setEditQId(q.id);
    setActiveTab('questions');
    window.scrollTo(0, 0);
  };

  const deleteQuestion = async (id) => {
    if (!window.confirm('Delete this question?')) return;
    try {
      await questionAPI.delete(id);
      showMessage('✓ Question deleted');
      loadData();
    } catch { showMessage('✗ Failed to delete'); }
  };

  // =================== CATEGORY CRUD ===================
  const handleCSubmit = async (e) => {
    e.preventDefault();
    setCSaving(true);
    try {
      if (editCId) {
        await categoryAPI.update(editCId, cForm);
        showMessage('✓ Category updated');
      } else {
        await categoryAPI.create(cForm);
        showMessage('✓ Category created');
      }
      setCForm({ name: '', description: '' }); setEditCId(null);
      loadData();
    } catch (err) { showMessage('✗ Failed to save category'); }
    setCSaving(false);
  };

  const deleteCategory = async (id) => {
    if (!window.confirm('Delete this category?')) return;
    try {
      await categoryAPI.delete(id);
      showMessage('✓ Category deleted');
      loadData();
    } catch { showMessage('✗ Failed to delete'); }
  };

  return (
    <div className="page">
      <div className="container">
        <div className="flex justify-between items-center mb-32 animate-in">
          <div>
            <h1 style={{ fontSize: '2rem', marginBottom: '4px' }}>⚙️ Admin Panel</h1>
            <p className="text-muted">Manage questions and categories</p>
          </div>
          <div className="flex gap-8">
            <span className="badge badge-purple">{questions.length} Questions</span>
            <span className="badge badge-yellow">{categories.length} Categories</span>
          </div>
        </div>

        {message && (
          <div className="animate-in" style={{
            padding: '12px 20px', borderRadius: '8px', marginBottom: '24px',
            background: message.startsWith('✓') ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)',
            border: `1px solid ${message.startsWith('✓') ? 'rgba(16,185,129,0.3)' : 'rgba(239,68,68,0.3)'}`,
            color: message.startsWith('✓') ? 'var(--accent-green)' : 'var(--accent-red)',
          }}>
            {message}
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-8 mb-32">
          {['questions', 'categories'].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)} className="btn"
              style={{
                background: activeTab === tab ? 'var(--primary)' : 'var(--bg-elevated)',
                color: 'var(--text)', border: `1px solid ${activeTab === tab ? 'var(--primary)' : 'var(--border)'}`,
                textTransform: 'capitalize',
              }}>
              {tab === 'questions' ? '❓ Questions' : '📁 Categories'}
            </button>
          ))}
        </div>

        {/* ===== QUESTIONS TAB ===== */}
        {activeTab === 'questions' && (
          <div className="grid-2" style={{ alignItems: 'start' }}>
            {/* Form */}
            <div className="card animate-in">
              <h3 style={{ marginBottom: '20px' }}>{editQId ? 'Edit Question' : 'Add New Question'}</h3>
              <form onSubmit={handleQSubmit}>
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select className="form-select" value={qForm.categoryId}
                    onChange={e => setQForm({...qForm, categoryId: e.target.value})} required>
                    <option value="">Select category</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Question</label>
                  <textarea className="form-textarea" value={qForm.questionText}
                    onChange={e => setQForm({...qForm, questionText: e.target.value})} required />
                </div>
                {['A','B','C','D'].map(opt => (
                  <div className="form-group" key={opt}>
                    <label className="form-label">Option {opt}</label>
                    <input className="form-input" value={qForm[`option${opt}`]}
                      onChange={e => setQForm({...qForm, [`option${opt}`]: e.target.value})} required />
                  </div>
                ))}
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Correct Answer</label>
                    <select className="form-select" value={qForm.correctAnswer}
                      onChange={e => setQForm({...qForm, correctAnswer: e.target.value})}>
                      {['A','B','C','D'].map(o => <option key={o} value={o}>{o}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Difficulty</label>
                    <select className="form-select" value={qForm.difficulty}
                      onChange={e => setQForm({...qForm, difficulty: e.target.value})}>
                      {['EASY','MEDIUM','HARD'].map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </div>
                </div>
                <div className="flex gap-8 mt-16">
                  <button type="submit" className="btn btn-primary" disabled={qSaving}>
                    {qSaving ? 'Saving...' : editQId ? 'Update Question' : 'Add Question'}
                  </button>
                  {editQId && <button type="button" className="btn btn-secondary" onClick={resetQForm}>Cancel</button>}
                </div>
              </form>
            </div>

            {/* Question list */}
            <div className="card animate-in-delay-1" style={{ maxHeight: '80vh', overflowY: 'auto' }}>
              <h3 style={{ marginBottom: '20px' }}>All Questions ({questions.length})</h3>
              {loading ? <div className="centered" style={{ height: '100px' }}><div className="spinner"></div></div> : (
                questions.map(q => (
                  <div key={q.id} style={{
                    padding: '16px', borderRadius: '8px', marginBottom: '12px',
                    background: 'var(--bg-elevated)', border: '1px solid var(--border)',
                  }}>
                    <div className="flex justify-between items-center mb-8">
                      <span className="badge badge-purple text-sm">{q.categoryName}</span>
                      <span className={`badge ${q.difficulty === 'EASY' ? 'badge-green' : q.difficulty === 'HARD' ? 'badge-red' : 'badge-yellow'}`}>
                        {q.difficulty}
                      </span>
                    </div>
                    <p className="text-sm mb-12" style={{ lineHeight: 1.5 }}>{q.questionText}</p>
                    <div className="text-sm text-muted mb-12">
                      ✓ Answer: <strong style={{ color: 'var(--accent-green)' }}>{q.correctAnswer}</strong>
                    </div>
                    <div className="flex gap-8">
                      <button className="btn btn-secondary btn-sm" onClick={() => editQuestion(q)}>Edit</button>
                      <button className="btn btn-danger btn-sm" onClick={() => deleteQuestion(q.id)}>Delete</button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* ===== CATEGORIES TAB ===== */}
        {activeTab === 'categories' && (
          <div className="grid-2" style={{ alignItems: 'start' }}>
            <div className="card animate-in">
              <h3 style={{ marginBottom: '20px' }}>{editCId ? 'Edit Category' : 'Add Category'}</h3>
              <form onSubmit={handleCSubmit}>
                <div className="form-group">
                  <label className="form-label">Name</label>
                  <input className="form-input" value={cForm.name}
                    onChange={e => setCForm({...cForm, name: e.target.value})} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Description</label>
                  <textarea className="form-textarea" value={cForm.description}
                    onChange={e => setCForm({...cForm, description: e.target.value})} />
                </div>
                <div className="flex gap-8">
                  <button type="submit" className="btn btn-primary" disabled={cSaving}>
                    {cSaving ? 'Saving...' : editCId ? 'Update' : 'Add Category'}
                  </button>
                  {editCId && (
                    <button type="button" className="btn btn-secondary"
                      onClick={() => { setCForm({ name: '', description: '' }); setEditCId(null); }}>
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </div>
            <div className="card animate-in-delay-1">
              <h3 style={{ marginBottom: '20px' }}>All Categories</h3>
              {categories.map(c => (
                <div key={c.id} style={{
                  padding: '16px', borderRadius: '8px', marginBottom: '12px',
                  background: 'var(--bg-elevated)', border: '1px solid var(--border)',
                }}>
                  <div className="flex justify-between items-center mb-8">
                    <strong>{c.name}</strong>
                    <span className="badge badge-purple">{c.questionCount} Q</span>
                  </div>
                  <p className="text-sm text-muted mb-12">{c.description || 'No description'}</p>
                  <div className="flex gap-8">
                    <button className="btn btn-secondary btn-sm"
                      onClick={() => { setCForm({ name: c.name, description: c.description || '' }); setEditCId(c.id); }}>
                      Edit
                    </button>
                    <button className="btn btn-danger btn-sm" onClick={() => deleteCategory(c.id)}>Delete</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
