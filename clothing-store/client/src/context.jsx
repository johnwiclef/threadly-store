import { createContext, useContext, useEffect, useState } from 'react';
import { api } from './api';

const Ctx = createContext();
export const useApp = () => useContext(Ctx);
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };

export function AppProvider({ children }) {
  const [user, setUser] = useState(() => load('user', null));
  const [cart, setCart] = useState(() => load('cart', []));
  useEffect(() => localStorage.setItem('cart', JSON.stringify(cart)), [cart]);

  const saveUser = (u) => {
    setUser(u);
    u ? localStorage.setItem('user', JSON.stringify(u)) : localStorage.removeItem('user');
  };
  const login = async (email, password) => saveUser(await api('/auth/login', { method: 'POST', body: { email, password } }));
  const register = async (name, email, password) => saveUser(await api('/auth/register', { method: 'POST', body: { name, email, password } }));
  const logout = () => saveUser(null);

  const addToCart = (item) =>
    setCart((c) => {
      const key = `${item.product}|${item.size}|${item.color}`;
      const found = c.find((i) => i.key === key);
      if (found) return c.map((i) => (i.key === key ? { ...i, qty: Math.min(i.qty + item.qty, i.stock) } : i));
      return [...c, { ...item, key }];
    });
  const setQty = (key, qty) => setCart((c) => c.map((i) => (i.key === key ? { ...i, qty: Math.max(1, Math.min(qty, i.stock)) } : i)));
  const removeItem = (key) => setCart((c) => c.filter((i) => i.key !== key));
  const clearCart = () => setCart([]);
  const count = cart.reduce((s, i) => s + i.qty, 0);
  const total = cart.reduce((s, i) => s + i.qty * i.price, 0);

  return (
    <Ctx.Provider value={{ user, login, register, logout, cart, addToCart, setQty, removeItem, clearCart, count, total }}>
      {children}
    </Ctx.Provider>
  );
}
