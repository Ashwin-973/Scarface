import { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export default function Auth() {
  const [params] = useSearchParams();
  const [isSignup, setIsSignup] = useState(params.get('mode') === 'signup');
  const [form, setForm] = useState({ email: '', password: '', username: '' });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const { signIn, signUp } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      if (isSignup) {
        const { error } = await signUp(form.email, form.password, form.username);
        if (error) throw error;
        setError({ type: 'success', msg: 'Check your email to confirm your account!' });
      } else {
        const { error } = await signIn(form.email, form.password);
        if (error) throw error;
        navigate('/home');
      }
    } catch (err) {
      setError({ type: 'error', msg: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden"
      style={{ background: '#0e0e0e' }}>
      {/* Background glow */}
      <div className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(ellipse at 50% 0%, rgba(239,108,51,0.15) 0%, transparent 60%)`,
        }} />

      {/* Back link */}
      <Link to="/" className="absolute top-8 left-8 text-xs uppercase tracking-widest transition-colors"
        style={{ fontFamily: 'Epilogue', color: '#a78b80' }}
        onMouseOver={e => e.target.style.color = '#ffb599'}
        onMouseOut={e => e.target.style.color = '#a78b80'}>
        ← Scarface
      </Link>

      <div className="w-full max-w-md px-6">
        {/* Title */}
        <div className="text-center mb-10">
          <h1 className="text-4xl font-black uppercase tracking-tighter mb-2"
            style={{ fontFamily: 'Epilogue', color: '#ffb599' }}>
            {isSignup ? 'Join Scarface' : 'Welcome Back'}
          </h1>
          <p className="text-sm" style={{ fontFamily: 'Inter', color: '#a78b80' }}>
            {isSignup ? 'Begin your digital auteur journey.' : 'The lobby awaits.'}
          </p>
        </div>

        {/* Card */}
        <div className="p-8"
          style={{
            background: 'rgba(28,27,27,0.8)',
            backdropFilter: 'blur(20px)',
            borderRadius: '0.5rem',
            border: '1px solid rgba(88,66,57,0.2)',
          }}>
          <form onSubmit={handleSubmit} className="space-y-5">
            {isSignup && (
              <InputField label="Username" name="username" type="text"
                value={form.username} onChange={handleChange} placeholder="e.g. alex_auteur" />
            )}
            <InputField label="Email" name="email" type="email"
              value={form.email} onChange={handleChange} placeholder="your@email.com" />
            <InputField label="Password" name="password" type="password"
              value={form.password} onChange={handleChange} placeholder="••••••••" />

            {error && (
              <p className="text-xs px-3 py-2 rounded"
                style={{
                  fontFamily: 'Inter',
                  color: error.type === 'success' ? '#ffb599' : '#ffb4ab',
                  background: error.type === 'success' ? 'rgba(255,181,153,0.1)' : 'rgba(255,180,171,0.1)',
                }}>
                {error.msg}
              </p>
            )}

            <button type="submit" disabled={loading}
              className="w-full py-4 font-black uppercase tracking-widest text-sm transition-all hover:scale-102 active:scale-98 disabled:opacity-50"
              style={{
                fontFamily: 'Epilogue',
                background: 'linear-gradient(135deg,#ffb599,#ef6c33)',
                color: '#5a1c00',
                boxShadow: '0 0 25px rgba(239,108,51,0.35)',
                borderRadius: '0.125rem',
              }}>
              {loading ? '...' : isSignup ? 'Create Account' : 'Enter the Lobby'}
            </button>
          </form>

          <p className="text-center mt-6 text-sm" style={{ fontFamily: 'Inter', color: '#a78b80' }}>
            {isSignup ? 'Already a member? ' : 'New here? '}
            <button onClick={() => { setIsSignup(s => !s); setError(null); }}
              className="font-bold transition-colors"
              style={{ color: '#ffb599' }}>
              {isSignup ? 'Sign In' : 'Create Account'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

function InputField({ label, name, type, value, onChange, placeholder }) {
  return (
    <div>
      <label className="block text-[10px] uppercase tracking-widest mb-2"
        style={{ fontFamily: 'Space Grotesk', color: '#a78b80' }}>
        {label}
      </label>
      <input
        name={name} type={type} value={value} onChange={onChange}
        placeholder={placeholder} required
        className="w-full px-4 py-3 text-sm outline-none transition-all"
        style={{
          background: '#0e0e0e',
          color: '#e5e2e1',
          fontFamily: 'Inter',
          borderRadius: '0.125rem',
          border: '1px solid rgba(88,66,57,0.2)',
        }}
        onFocus={e => e.target.style.borderColor = 'rgba(255,181,153,0.5)'}
        onBlur={e => e.target.style.borderColor = 'rgba(88,66,57,0.2)'}
      />
    </div>
  );
}
