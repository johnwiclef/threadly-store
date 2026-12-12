import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { useApp } from './context';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Shop from './pages/Shop';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Orders from './pages/Orders';
import Auth from './pages/Auth';
import Admin from './pages/Admin';

function Private({ children, admin }) {
  const { user } = useApp();
  if (!user) return <Navigate to="/login" replace />;
  if (admin && user.role !== 'admin') return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  const { pathname } = useLocation();
  useEffect(() => window.scrollTo(0, 0), [pathname]);
  return (
    <>
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/product/:id" element={<ProductDetail />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Private><Checkout /></Private>} />
          <Route path="/orders" element={<Private><Orders /></Private>} />
          <Route path="/admin" element={<Private admin><Admin /></Private>} />
          <Route path="/login" element={<Auth mode="login" />} />
          <Route path="/register" element={<Auth mode="register" />} />
          <Route path="*" element={<div className="container empty">Page not found 🧵</div>} />
        </Routes>
      </main>
            <footer className="footer">
        <div className="container">
          <strong>JJ_HOUSE OF FASHION</strong> · Colourful fashion for everyone · Cash on delivery across India
          <div style={{ marginTop: 8, fontSize: '.8rem', opacity: 0.8 }}>
            © {new Date().getFullYear()} WICLEF TECH. All rights reserved.
          </div>
        </div>
      </footer>
    </>
  );
}
