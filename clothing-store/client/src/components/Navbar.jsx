import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useApp } from '../context';

export default function Navbar() {
  const { user, logout, count } = useApp();
  const [q, setQ] = useState('');
  const nav = useNavigate();
  const search = (e) => { e.preventDefault(); nav(`/shop?search=${encodeURIComponent(q)}`); };

  return (
    <header className="nav">
      <div className="container nav-inner">
        <Link to="/" className="logo">JJ_<span> HOUSE OF FASHION </span></Link>
        <nav className="links">
          <NavLink to="/shop">Shop</NavLink>
          <NavLink to="/shop?gender=Men">Men</NavLink>
          <NavLink to="/shop?gender=Women">Women</NavLink>
          <NavLink to="/shop?gender=Kids">Kids</NavLink>
        </nav>
        <form className="nav-search" onSubmit={search}>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search clothes, brands…" />
        </form>
        <div className="nav-right">
          {user?.role === 'admin' && <Link to="/admin" className="pill">Admin</Link>}
          {user ? (
            <>
              <Link to="/orders">Orders</Link>
              <button className="link-btn" onClick={logout}>Logout</button>
            </>
          ) : (
            <Link to="/login">Login</Link>
          )}
          <Link to="/cart" className="cart-link">🛍️{count > 0 && <b className="badge">{count}</b>}</Link>
        </div>
      </div>
    </header>
  );
}
