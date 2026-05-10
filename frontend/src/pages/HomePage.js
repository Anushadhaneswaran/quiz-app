import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function HomePage() {
  const { isAuthenticated } = useAuth();

  const features = [
    { icon: '🧠', title: 'Multiple Categories', desc: 'From Science to History — test yourself across dozens of topics.' },
    { icon: '⏱️', title: 'Timed Quizzes', desc: 'Challenge yourself with countdown timers to sharpen your speed.' },
    { icon: '📊', title: 'Instant Results', desc: 'See your score, review every answer, and understand what you missed.' },
    { icon: '🏆', title: 'Leaderboard', desc: 'Compete with others and climb the global rankings.' },
    { icon: '🔐', title: 'Secure Auth', desc: 'JWT-powered authentication keeps your progress safe.' },
    { icon: '⚙️', title: 'Admin Panel', desc: 'Easily manage questions and categories from a powerful admin dashboard.' },
  ];

  return (
    <>
      <div className="hero">
        <div className="container">
          <div className="animate-in">
            <span className="badge badge-purple mb-16" style={{ margin: '0 auto 24px', display: 'inline-flex' }}>
              🎯 Interactive Quiz Platform
            </span>
            <h1>
              Test Your Knowledge.<br />
              <span style={{ background: 'linear-gradient(135deg, #A78BFA, #F59E0B)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                Climb the Leaderboard.
              </span>
            </h1>
            <p>A full-stack quiz application built with React, Spring Boot & MySQL. Take quizzes, track your progress, and compete with others.</p>
            <div className="flex justify-center gap-16">
              {isAuthenticated ? (
                <Link to="/quiz" className="btn btn-primary btn-lg">Start a Quiz →</Link>
              ) : (
                <>
                  <Link to="/register" className="btn btn-primary btn-lg">Get Started Free</Link>
                  <Link to="/login" className="btn btn-secondary btn-lg">Log In</Link>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="container" style={{ paddingBottom: '80px' }}>
        <div className="text-center mb-32 animate-in-delay-2">
          <h2 style={{ fontSize: '2rem', marginBottom: '12px' }}>Everything you need to quiz</h2>
          <p className="text-muted">Packed with features for learners and admins alike.</p>
        </div>
        <div className="grid-3">
          {features.map((f, i) => (
            <div className="card animate-in" key={i} style={{ animationDelay: `${i * 0.08}s` }}>
              <div style={{ fontSize: '2.5rem', marginBottom: '16px' }}>{f.icon}</div>
              <h3 style={{ marginBottom: '8px', fontSize: '1.1rem' }}>{f.title}</h3>
              <p className="text-muted text-sm">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
