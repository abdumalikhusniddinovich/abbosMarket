import React, { useState } from 'react';

type Product = {
  id: string;
  title: string;
  price: number;
  category: string;
  desc: string;
};

const PRODUCTS: Product[] = [
  { id: 'p1', title: 'Non-sticky jam 500g', price: 8.5, category: 'Food', desc: 'Homemade jam' },
  { id: 'p2', title: 'Cotton T-shirt', price: 12.0, category: 'Clothing', desc: 'Premium cotton' },
  { id: 'p3', title: 'LED Bulb 9W', price: 3.75, category: 'Household', desc: 'Energy saver' },
  { id: 'p4', title: 'Olive oil 1L', price: 15.0, category: 'Food', desc: 'Cold pressed' },
  { id: 'p5', title: 'Kids toy car', price: 6.25, category: 'Toys', desc: 'Safe plastic' },
];

const CATEGORIES: string[] = ['All', ...Array.from(new Set(PRODUCTS.map(p => p.category)))];

export default function App() {
  const [products] = useState<Product[]>(PRODUCTS);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [cart, setCart] = useState<Record<string, number>>({});
  const [openCart, setOpenCart] = useState(false);

  const filtered = products
    .filter(p => category === 'All' || p.category === category)
    .filter(p => p.title.toLowerCase().includes(query.toLowerCase()) || p.desc.toLowerCase().includes(query.toLowerCase()));

  const cartItems = Object.entries(cart)
    .map(([id, qty]) => {
      const prod = products.find(p => p.id === id);
      return prod ? { ...prod, qty } : null;
    })
    .filter(Boolean) as (Product & { qty: number })[];

  const total = cartItems.reduce((s, i) => s + i.price * i.qty, 0);

  function addToCart(id: string) { setCart(prev => ({ ...prev, [id]: (prev[id] || 0) + 1 })); }
  function removeFromCart(id: string) { setCart(prev => { const next={...prev}; delete next[id]; return next; }); }
  function changeQty(id: string, qty: number) { setCart(prev => { const next={...prev}; if(qty<=0) delete next[id]; else next[id]=qty; return next; }); }
  function clearCart(){ setCart({}); }

  function checkout() {
    const order = { items: cartItems, total, ts: new Date().toISOString() };
    if((window as any).Telegram?.WebApp) (window as any).Telegram.WebApp.sendData(JSON.stringify(order));
    else alert('Order JSON: ' + JSON.stringify(order, null, 2));
    clearCart(); setOpenCart(false);
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <header className="max-w-5xl mx-auto flex items-center justify-between mb-4">
        <h1 className="text-2xl font-semibold">Bozor katalogi</h1>
        <div className="flex items-center gap-2">
          <input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Qidirish..." className="px-3 py-2 rounded border" />
          <button onClick={()=>setOpenCart(true)} className="px-3 py-2 rounded bg-blue-600 text-white">Savatcha ({cartItems.length})</button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-4">
        <aside className="md:col-span-1 bg-white p-4 rounded shadow-sm">
          <h3 className="font-medium mb-2">Kategoriyalar</h3>
          <div className="flex flex-col gap-2">
            {CATEGORIES.map(cat => (
              <button key={cat} onClick={()=>setCategory(cat)} className={`text-left px-3 py-2 rounded ${category===cat?'bg-blue-100':''}`}>{cat}</button>
            ))}
          </div>
        </aside>

        <section className="md:col-span-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map(p=>(
              <div key={p.id} className="bg-white p-4 rounded shadow-sm flex flex-col">
                <div className="h-36 bg-gray-100 rounded mb-3 flex items-center justify-center">Rasm yo'q</div>
                <h4 className="font-medium">{p.title}</h4>
                <p className="text-sm text-gray-600 flex-1">{p.desc}</p>
                <div className="mt-3 flex items-center justify-between">
                  <div className="font-semibold">${p.price.toFixed(2)}</div>
                  <button onClick={()=>addToCart(p.id)} className="px-3 py-1 rounded border">Qo'shish</button>
                </div>
              </div>
            ))}
            {filtered.length===0 && <div className="col-span-full bg-white p-6 rounded text-center">Hech narsa topilmadi.</div>}
          </div>
        </section>
      </main>

      {openCart && (
        <div className="fixed inset-0 z-50 flex">
          <div className="flex-1" onClick={()=>setOpenCart(false)} />
          <div className="w-full max-w-md bg-white p-4 shadow-lg">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-medium">Savatcha</h3>
              <button onClick={()=>setOpenCart(false)}>✕</button>
            </div>
            <div className="space-y-3">
              {cartItems.length===0 && <div className="text-gray-600">Savatcha bo'sh</div>}
              {cartItems.map(item=>(
                <div key={item.id} className="flex items-center justify-between">
                  <div>
                    <div className="font-medium">{item.title}</div>
                    <div className="text-sm text-gray-500">${item.price.toFixed(2)} x {item.qty}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <input type="number" value={item.qty} min={0} onChange={e=>changeQty(item.id, Number(e.target.value))} className="w-16 px-2 py-1 border rounded" />
                    <button onClick={()=>removeFromCart(item.id)} className="px-2 py-1">🗑</button>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 border-t pt-3">
              <div className="flex items-center justify-between font-semibold mb-3"><span>Jami</span><span>${total.toFixed(2)}</span></div>
              <div className="flex gap-2">
                <button onClick={checkout} disabled={cartItems.length===0} className="flex-1 px-3 py-2 rounded bg-green-600 text-white">Buyurtma yuborish</button>
                <button onClick={clearCart} className="px-3 py-2 rounded border">Tozalash</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// import { useState } from 'react'
// import reactLogo from './assets/react.svg'
// import viteLogo from '/vite.svg'
// import './App.css'

// function App() {
//   const [count, setCount] = useState(0)

//   return (
//     <>
//       <div>
//         <a href="https://vite.dev" target="_blank">
//           <img src={viteLogo} className="logo" alt="Vite logo" />
//         </a>
//         <a href="https://react.dev" target="_blank">
//           <img src={reactLogo} className="logo react" alt="React logo" />
//         </a>
//       </div>
//       <h1>Vite + React</h1>
//       <div className="card">
//         <button onClick={() => setCount((count) => count + 1)}>
//           count is {count}
//         </button>
//         <p>
//           Edit <code>src/App.tsx</code> and save to test HMR
//         </p>
//       </div>
//       <p className="read-the-docs">
//         Click on the Vite and React logos to learn more
//       </p>
//     </>
//   )
// }

// export default App
