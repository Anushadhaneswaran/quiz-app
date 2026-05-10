import React from 'react';
import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="page centered" style={{ minHeight: '100vh', flexDirection: 'column', gap: '24px' }}>
      <div style={{ fontSize: '6rem' }}>🔍</div>
      <h1 style={{ fontSize: '3rem', fontFamily: 'Syne' }}>404</h1>
      <p className="text-muted">Oops — this page doesn't exist.</p>
      <Link to="/" className="btn btn-primary">Go Home</Link>
    </div>
  );
}
