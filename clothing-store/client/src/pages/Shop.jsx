import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api';
import ProductCard from '../components/ProductCard';

const GENDERS = ['Men', 'Women', 'Kids', 'Unisex'];

export default function Shop() {
  const [sp, setSp] = useSearchParams();
  const [data, setData] = useState({ products: [], total: 0, pages: 1 });
  const [meta, setMeta] = useState({ sizes: [], colors: [], minPrice: 0, maxPrice: 0 });
  const [cats, setCats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    api('/products/filters').then(setMeta).catch(() => {});
    api('/categories').then(setCats).catch(() => {});
  }, []);
  useEffect(() => {
    setLoading(true);
    api(`/products?${sp.toString()}&limit=12`).then(setData).catch(() => {}).finally(() => setLoading(false));
  }, [sp]);

  const get = (k) => sp.get(k) || '';
  const list = (k) => (get(k) ? get(k).split(',') : []);
  const set = (k, v) => {
    const n = new URLSearchParams(sp);
    v ? n.set(k, v) : n.delete(k);
    if (k !== 'page') n.delete('page');
    setSp(n);
  };
  const toggle = (k, v) => { const l = list(k); set(k, (l.includes(v) ? l.filter((x) => x !== v) : [...l, v]).join(',')); };
  const active = [...sp.keys()].filter((k) => !['sort', 'page'].includes(k)).length;
  const page = Number(get('page')) || 1;

  return (
    <div className="container shop">
      <div className="shop-top">
        <div>
          <h1 className="title">{get('search') ? `Results for “${get('search')}”` : 'All clothing'}</h1>
          <small>{data.total} products</small>
        </div>
        <div className="shop-actions">
          <button className="btn btn-outline filter-toggle" onClick={() => setOpen(!open)}>🎛 Filters {active > 0 && `(${active})`}</button>
          <select value={get('sort') || 'newest'} onChange={(e) => set('sort', e.target.value)}>
            <option value="newest">Newest first</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
            <option value="name">Name A–Z</option>
          </select>
        </div>
      </div>

      <div className="shop-layout">
        <aside className={`filters ${open ? 'open' : ''}`}>
          <div className="f-head">
            <b>Filters</b>
            {active > 0 && <button className="link-btn" onClick={() => setSp(get('sort') ? { sort: get('sort') } : {})}>Clear all</button>}
          </div>

          <div className="f-group"><h4>Category</h4>
            {cats.map((c) => (
              <label key={c._id}><input type="checkbox" checked={list('category').includes(c.slug)} onChange={() => toggle('category', c.slug)} /> {c.name} <small>({c.productCount})</small></label>
            ))}
          </div>

          <div className="f-group"><h4>For</h4>
            {GENDERS.map((g) => (
              <label key={g}><input type="checkbox" checked={list('gender').includes(g)} onChange={() => toggle('gender', g)} /> {g}</label>
            ))}
          </div>

          <div className="f-group"><h4>Price (₹)</h4>
            <div className="price-row">
              <input type="number" min="0" placeholder={meta.minPrice} key={'a' + get('minPrice')} defaultValue={get('minPrice')} onBlur={(e) => set('minPrice', e.target.value)} />
              <span>–</span>
              <input type="number" min="0" placeholder={meta.maxPrice} key={'b' + get('maxPrice')} defaultValue={get('maxPrice')} onBlur={(e) => set('maxPrice', e.target.value)} />
            </div>
            <div className="chips">
              {[[0, 999], [1000, 1999], [2000, 99999]].map(([a, b]) => (
                <button key={a} className="chip" onClick={() => { const n = new URLSearchParams(sp); n.set('minPrice', a); b < 99999 ? n.set('maxPrice', b) : n.delete('maxPrice'); n.delete('page'); setSp(n); }}>
                  {b >= 99999 ? `₹${a}+` : `₹${a}–${b}`}
                </button>
              ))}
            </div>
          </div>

          <div className="f-group"><h4>Size</h4>
            <div className="chips">
              {meta.sizes.map((s) => <button key={s} className={`chip ${list('sizes').includes(s) ? 'on' : ''}`} onClick={() => toggle('sizes', s)}>{s}</button>)}
            </div>
          </div>

          <div className="f-group"><h4>Colour</h4>
            <div className="swatches">
              {meta.colors.map((c) => (
                <button key={c.name} title={c.name} className={`swatch ${list('colors').includes(c.name) ? 'on' : ''}`} style={{ background: c.hex }} onClick={() => toggle('colors', c.name)} />
              ))}
            </div>
          </div>

          <div className="f-group">
            <label><input type="checkbox" checked={get('inStock') === 'true'} onChange={(e) => set('inStock', e.target.checked ? 'true' : '')} /> In stock only</label>
          </div>
        </aside>

        <section className="shop-results">
          {loading ? <div className="empty">Loading…</div> : data.products.length === 0 ? (
            <div className="empty">No clothes match these filters 😕</div>
          ) : (
            <div className="grid grid-3">{data.products.map((p) => <ProductCard key={p._id} p={p} />)}</div>
          )}
          {data.pages > 1 && (
            <div className="pager">
              <button className="btn btn-outline" disabled={page <= 1} onClick={() => set('page', page - 1)}>← Prev</button>
              <span>Page {page} of {data.pages}</span>
              <button className="btn btn-outline" disabled={page >= data.pages} onClick={() => set('page', page + 1)}>Next →</button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
