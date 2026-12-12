import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context';
import { img, rupees } from '../api';

export default function Cart() {
  const { cart, setQty, removeItem, total, user } = useApp();
  const nav = useNavigate();
  if (!cart.length) return <div className="container empty">Your bag is empty 🛍️<br /><Link to="/shop" className="btn btn-primary">Start shopping</Link></div>;

  return (
    <div className="container narrow">
      <h1 className="title">Your bag</h1>
      {cart.map((i) => (
        <div className="row" key={i.key}>
          <img src={img(i.image)} alt="" />
          <div className="grow">
            <Link to={`/product/${i.product}`}><b>{i.name}</b></Link>
            <small>{[i.size && `Size ${i.size}`, i.color].filter(Boolean).join(' · ')}</small>
            <div className="qty sm"><button onClick={() => setQty(i.key, i.qty - 1)}>−</button><span>{i.qty}</span><button onClick={() => setQty(i.key, i.qty + 1)}>+</button></div>
          </div>
          <div className="right"><b>{rupees(i.price * i.qty)}</b><button className="link-btn" onClick={() => removeItem(i.key)}>Remove</button></div>
        </div>
      ))}
      <div className="summary"><span>Total (COD)</span><b>{rupees(total)}</b></div>
      <button className="btn btn-primary wide" onClick={() => nav(user ? '/checkout' : '/login')}>{user ? 'Proceed to checkout' : 'Login to checkout'}</button>
    </div>
  );
}
