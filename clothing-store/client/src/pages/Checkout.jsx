import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, rupees } from '../api';
import { useApp } from '../context';

const FIELDS = [['fullName', 'Full name'], ['phone', 'Phone'], ['address', 'Address'], ['city', 'City'], ['state', 'State'], ['pincode', 'Pincode']];

export default function Checkout() {
  const { cart, user, total, clearCart } = useApp();
  const nav = useNavigate();
  const [a, setA] = useState({ fullName: user.name, phone: '', address: '', city: '', state: '', pincode: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  if (!cart.length) return <div className="container empty">Your bag is empty.</div>;

  const place = async (e) => {
    e.preventDefault(); setBusy(true); setErr('');
    try {
      await api('/orders', { method: 'POST', token: user.token, body: { items: cart.map(({ product, name, qty, size, color }) => ({ product, name, qty, size, color })), shippingAddress: a } });
      clearCart(); nav('/orders');
    } catch (e2) { setErr(e2.message); } finally { setBusy(false); }
  };

  return (
    <form className="container narrow" onSubmit={place}>
      <h1 className="title">Checkout</h1>
      <div className="form-grid">
        {FIELDS.map(([k, label]) => (
          <label key={k} className={k === 'address' ? 'full' : ''}>{label}
            <input required value={a[k]} onChange={(e) => setA({ ...a, [k]: e.target.value })} />
          </label>
        ))}
      </div>
      <div className="summary"><span>💵 Cash on delivery · {cart.length} item(s)</span><b>{rupees(total)}</b></div>
      {err && <p className="warn">{err}</p>}
      <button className="btn btn-primary wide" disabled={busy}>{busy ? 'Placing order…' : 'Place order'}</button>
    </form>
  );
}
