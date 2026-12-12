import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context';

export default function Auth({ mode }) {
  const { login, register } = useApp();
  const nav = useNavigate();
  const isLogin = mode === 'login';
  const [f, setF] = useState({ name: '', email: '', password: '' });
  const [err, setErr] = useState('');

  const submit = async (e) => {
    e.preventDefault(); setErr('');
    try { isLogin ? await login(f.email, f.password) : await register(f.name, f.email, f.password); nav('/'); }
    catch (e2) { setErr(e2.message); }
  };

  return (
    <form className="auth" onSubmit={submit}>
      <h1>{isLogin ? 'Welcome back 👋' : 'Join Threadly 🎉'}</h1>
      {!isLogin && <label>Name<input required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>}
      <label>Email<input type="email" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></label>
      <label>Password<input type="password" required minLength={6} value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></label>
      {err && <p className="warn">{err}</p>}
      <button className="btn btn-primary wide">{isLogin ? 'Login' : 'Create account'}</button>
      <p>{isLogin ? <>New here? <Link to="/register">Create an account</Link></> : <>Have an account? <Link to="/login">Login</Link></>}</p>
    </form>
  );
}
