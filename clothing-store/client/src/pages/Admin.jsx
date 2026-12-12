import { useCallback, useEffect, useState } from 'react';
import { api, img, rupees } from '../api';
import { useApp } from '../context';

const STATUSES = ['Placed', 'Packed', 'Shipped', 'Delivered', 'Cancelled'];
const empty = { name: '', description: '', brand: '', price: '', mrp: '', category: '', gender: 'Unisex', sizes: 'S, M, L, XL', colors: 'Black:#111111, White:#ffffff', stock: 10, featured: false, images: [] };

const parseColors = (s) => s.split(',').map((x) => x.trim()).filter(Boolean).map((x) => { const [name, hex] = x.split(':'); return { name: name.trim(), hex: (hex || '#cccccc').trim() }; });
const parseList = (s) => s.split(',').map((x) => x.trim()).filter(Boolean);

export default function Admin() {
  const { user } = useApp();
  const token = user.token;
  const [tab, setTab] = useState('products');
  const [cats, setCats] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [note, setNote] = useState('');
  const [form, setForm] = useState(null); // product form (null = hidden)
  const [editId, setEditId] = useState(null);
  const [url, setUrl] = useState('');
  const [catForm, setCatForm] = useState({ name: '', image: '' });

  const refresh = useCallback(() => {
    api('/categories').then(setCats);
    api('/products?limit=100').then((d) => setProducts(d.products));
    api('/orders', { token }).then(setOrders);
  }, [token]);
  useEffect(() => { refresh(); }, [refresh]);

  const flash = (m) => { setNote(m); setTimeout(() => setNote(''), 3500); };
  const run = async (fn, ok) => { try { await fn(); flash('✅ ' + ok); refresh(); } catch (e) { flash('⚠️ ' + e.message); } };

  const startEdit = (p) => {
    setEditId(p._id);
    setForm({ ...p, category: p.category?._id || p.category, sizes: p.sizes.join(', '), colors: p.colors.map((c) => `${c.name}:${c.hex}`).join(', '), mrp: p.mrp || '' });
  };
  const upload = async (files) => {
    const fd = new FormData();
    [...files].forEach((f) => fd.append('images', f));
    try { const { urls } = await api('/products/upload', { method: 'POST', body: fd, form: true, token }); setForm((f) => ({ ...f, images: [...f.images, ...urls] })); }
    catch (e) { flash('⚠️ ' + e.message); }
  };
  const move = (k, d) => setForm((f) => { const im = [...f.images]; const j = k + d; if (j < 0 || j >= im.length) return f; [im[k], im[j]] = [im[j], im[k]]; return { ...f, images: im }; });

  const saveProduct = (e) => {
    e.preventDefault();
    if (!form.images.length) return flash('⚠️ Add at least one image');
    const body = { ...form, price: Number(form.price), mrp: form.mrp ? Number(form.mrp) : undefined, stock: Number(form.stock), sizes: parseList(form.sizes), colors: parseColors(form.colors) };
    ['_id', '__v', 'createdAt', 'updatedAt'].forEach((k) => delete body[k]);
    run(async () => {
      await api(editId ? `/products/${editId}` : '/products', { method: editId ? 'PUT' : 'POST', body, token });
      setForm(null); setEditId(null);
    }, 'Product saved');
  };

  return (
    <div className="container">
      <h1 className="title">Admin dashboard</h1>
      <div className="tabs">{['products', 'categories', 'orders'].map((t) => <button key={t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>{t}</button>)}</div>
      {note && <div className="note">{note}</div>}

      {tab === 'products' && (
        <>
          {!form && <button className="btn btn-primary" onClick={() => { setEditId(null); setForm({ ...empty, category: cats[0]?._id || '' }); }}>+ New product</button>}
          {form && (
            <form className="panel" onSubmit={saveProduct}>
              <h3>{editId ? 'Edit product' : 'New product'}</h3>
              <div className="form-grid">
                <label>Name<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
                <label>Brand<input value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} /></label>
                <label>Category<select required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>{cats.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}</select></label>
                <label>For<select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>{['Men', 'Women', 'Kids', 'Unisex'].map((g) => <option key={g}>{g}</option>)}</select></label>
                <label>Price (₹)<input type="number" min="0" required value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} /></label>
                <label>MRP (₹, optional)<input type="number" min="0" value={form.mrp} onChange={(e) => setForm({ ...form, mrp: e.target.value })} /></label>
                <label>Sizes (comma separated)<input value={form.sizes} onChange={(e) => setForm({ ...form, sizes: e.target.value })} /></label>
                <label>Colours (Name:#hex, …)<input value={form.colors} onChange={(e) => setForm({ ...form, colors: e.target.value })} /></label>
                <label>Stock<input type="number" min="0" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} /></label>
                <label className="check"><input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} /> Featured on home page</label>
                <label className="full">Description<textarea rows="3" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
              </div>

              <h4>Images ({form.images.length}/8) – first one is the cover</h4>
              <div className="img-edit">
                {form.images.map((u, k) => (
                  <div key={k}><img src={img(u)} alt="" />
                    <span><button type="button" onClick={() => move(k, -1)}>←</button><button type="button" onClick={() => move(k, 1)}>→</button><button type="button" onClick={() => setForm({ ...form, images: form.images.filter((_, j) => j !== k) })}>✕</button></span>
                  </div>
                ))}
              </div>
              <div className="img-add">
                <input type="file" accept="image/*" multiple onChange={(e) => { upload(e.target.files); e.target.value = ''; }} />
                <input placeholder="…or paste an image URL" value={url} onChange={(e) => setUrl(e.target.value)} />
                <button type="button" className="btn btn-outline" onClick={() => { if (url.trim()) { setForm({ ...form, images: [...form.images, url.trim()] }); setUrl(''); } }}>Add URL</button>
              </div>
              <div className="actions"><button className="btn btn-primary">Save product</button><button type="button" className="btn btn-outline" onClick={() => { setForm(null); setEditId(null); }}>Cancel</button></div>
            </form>
          )}
          <table className="table">
            <thead><tr><th></th><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th></th></tr></thead>
            <tbody>{products.map((p) => (
              <tr key={p._id}>
                <td><img src={img(p.images[0])} alt="" /></td><td>{p.name}{p.featured && ' ⭐'}</td><td>{p.category?.name}</td><td>{rupees(p.price)}</td><td>{p.stock}</td>
                <td><button className="link-btn" onClick={() => startEdit(p)}>Edit</button> <button className="link-btn danger" onClick={() => confirm('Delete this product?') && run(() => api(`/products/${p._id}`, { method: 'DELETE', token }), 'Product deleted')}>Delete</button></td>
              </tr>
            ))}</tbody>
          </table>
        </>
      )}

      {tab === 'categories' && (
        <>
          <form className="panel inline" onSubmit={(e) => { e.preventDefault(); run(async () => { await api('/categories', { method: 'POST', body: catForm, token }); setCatForm({ name: '', image: '' }); }, 'Category added'); }}>
            <input required placeholder="Category name" value={catForm.name} onChange={(e) => setCatForm({ ...catForm, name: e.target.value })} />
            <input placeholder="Image URL (optional)" value={catForm.image} onChange={(e) => setCatForm({ ...catForm, image: e.target.value })} />
            <button className="btn btn-primary">Add</button>
          </form>
          <table className="table"><thead><tr><th>Name</th><th>Slug</th><th>Products</th><th></th></tr></thead>
            <tbody>{cats.map((c) => (
              <tr key={c._id}><td>{c.name}</td><td>{c.slug}</td><td>{c.productCount}</td>
                <td><button className="link-btn danger" onClick={() => confirm('Delete category?') && run(() => api(`/categories/${c._id}`, { method: 'DELETE', token }), 'Category deleted')}>Delete</button></td></tr>
            ))}</tbody></table>
        </>
      )}

      {tab === 'orders' && (
        <table className="table"><thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th></tr></thead>
          <tbody>{orders.map((o) => (
            <tr key={o._id}>
              <td>#{o._id.slice(-6).toUpperCase()}<br /><small>{new Date(o.createdAt).toLocaleDateString('en-IN')}</small></td>
              <td>{o.user?.name}<br /><small>{o.shippingAddress?.phone}, {o.shippingAddress?.city}</small></td>
              <td>{o.items.map((i) => `${i.name} ×${i.qty}`).join(', ')}</td>
              <td>{rupees(o.total)}</td>
              <td><select value={o.status} onChange={(e) => run(() => api(`/orders/${o._id}/status`, { method: 'PUT', body: { status: e.target.value }, token }), 'Order updated')}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select></td>
            </tr>
          ))}</tbody></table>
      )}
    </div>
  );
}
