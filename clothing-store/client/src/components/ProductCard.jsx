import { Link } from 'react-router-dom';
import { img, rupees, discount } from '../api';

export default function ProductCard({ p }) {
  const off = discount(p);
  const soldOut = p.stock <= 0;
  return (
    <Link to={`/product/${p._id}`} className="card">
      <div className="card-img">
        <img src={img(p.images[0])} alt={p.name} loading="lazy" />
        {p.images[1] && <img src={img(p.images[1])} alt="" className="alt" loading="lazy" />}
        {off > 0 && !soldOut && <span className="tag tag-off">{off}% OFF</span>}
        {soldOut && <span className="tag tag-out">Sold out</span>}
      </div>
      <div className="card-body">
        <small>{p.brand || p.category?.name}</small>
        <h3>{p.name}</h3>
        <div className="price">
          <b>{rupees(p.price)}</b>
          {off > 0 && <s>{rupees(p.mrp)}</s>}
        </div>
        <div className="dots">
          {p.colors.slice(0, 5).map((c) => <i key={c.name} title={c.name} style={{ background: c.hex }} />)}
        </div>
      </div>
    </Link>
  );
}
