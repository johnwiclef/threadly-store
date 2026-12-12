import { useEffect, useState } from 'react';
import { api, img, rupees } from '../api';
import { useApp } from '../context';

export default function Orders() {
  const { user } = useApp();
  const [orders, setOrders] = useState(null);
  useEffect(() => { api('/orders/mine', { token: user.token }).then(setOrders).catch(() => setOrders([])); }, [user.token]);
  if (!orders) return <div className="container empty">Loading…</div>;
  if (!orders.length) return <div className="container empty">No orders yet.</div>;

  return (
    <div className="container narrow">
      <h1 className="title">My orders</h1>
      {orders.map((o) => (
        <div className="order" key={o._id}>
          <div className="order-head">
            <span>#{o._id.slice(-6).toUpperCase()} · {new Date(o.createdAt).toLocaleDateString('en-IN')}</span>
            <span className={`status s-${o.status}`}>{o.status}</span>
          </div>
          {o.items.map((i, k) => (
            <div className="row" key={k}>
              <img src={img(i.image)} alt="" />
              <div className="grow"><b>{i.name}</b><small>{[i.size, i.color].filter(Boolean).join(' · ')} · Qty {i.qty}</small></div>
              <b>{rupees(i.price * i.qty)}</b>
            </div>
          ))}
          <div className="summary"><span>Total (COD)</span><b>{rupees(o.total)}</b></div>
        </div>
      ))}
    </div>
  );
}
