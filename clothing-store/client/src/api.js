const BASE = import.meta.env.VITE_API_URL || '';

// Works for full URLs and for server-uploaded files (/uploads/xyz.jpg)
export const img = (u) => (!u ? '' : u.startsWith('http') ? u : BASE + u);
export const rupees = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');
export const discount = (p) => (p.mrp && p.mrp > p.price ? Math.round(((p.mrp - p.price) / p.mrp) * 100) : 0);

export async function api(path, { method = 'GET', body, token, form } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body && !form) headers['Content-Type'] = 'application/json';
  const res = await fetch(`${BASE}/api${path}`, {
    method,
    headers,
    body: body ? (form ? body : JSON.stringify(body)) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
}
