import { useState } from 'react';
import { Archive, LayoutDashboard, LogOut, Menu, Package, Truck, X } from 'lucide-react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AdminLayout({ children }) {
  const { logout } = useAuth();
  const { pathname } = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const page = pathname === '/products'
    ? { title: 'Products', description: 'Manage inventory, pricing, availability and dealer-facing product details.' }
    : pathname === '/categories'
      ? { title: 'Categories', description: 'Organize products into clear groups that dealers can browse.' }
      : pathname === '/vendors'
      ? { title: 'Vendor applications', description: 'Review supplier companies, stock offers, documents and payment details.' }
    : { title: 'Dealer applications', description: 'Review new partner registrations and manage onboarding.' };

  const navItems = [
    { to: '/', label: 'Dealer applications', Icon: LayoutDashboard, end: true },
    { to: '/vendors', label: 'Vendor applications', Icon: Truck },
    { to: '/products', label: 'Products', Icon: Package },
    { to: '/categories', label: 'Categories', Icon: Archive },
  ];

  const navigation = <>
    <div className="border-b border-slate-200 px-6 py-6">
      <NavLink to="/" aria-label="OMNYX admin home" className="inline-flex items-center">
        <img src="/logo.png" alt="OMNYX" className="h-10 w-auto object-contain" />
      </NavLink>
      <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">Operations console</p>
    </div>
    <div className="px-4 py-6">
      <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">Workspace</p>
      <nav className="space-y-1">
        {navItems.map(({ to, label, Icon, end }) => <NavLink key={to} to={to} end={end} onClick={() => setMobileOpen(false)} className={({ isActive }) => `group flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-semibold transition ${isActive ? 'bg-blue-50 text-brand-dark' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950'}`}>
          <Icon size={18} className="shrink-0" />{label}
        </NavLink>)}
      </nav>
    </div>
    <div className="mt-auto border-t border-slate-200 p-4">
      <div className="mb-3 rounded-md bg-slate-50 px-3 py-3">
        <p className="text-xs font-semibold text-slate-800">OMNYX Admin</p>
        <p className="mt-1 text-[11px] text-slate-500">Catalog &amp; partner management</p>
      </div>
      <button onClick={logout} className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-red-50 hover:text-red-700"><LogOut size={17} />Sign out</button>
    </div>
  </>;

  return (
    <div className="min-h-screen bg-slate-50 lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-screen flex-col border-r border-slate-200 bg-white lg:flex">{navigation}</aside>

      {mobileOpen && <div className="fixed inset-0 z-50 lg:hidden">
        <button aria-label="Close navigation" className="absolute inset-0 h-full w-full bg-slate-950/50" onClick={() => setMobileOpen(false)} />
        <aside className="relative flex h-full w-[min(84vw,300px)] flex-col border-r border-slate-200 bg-white text-slate-800 shadow-2xl">
          <button aria-label="Close menu" onClick={() => setMobileOpen(false)} className="absolute right-4 top-5 rounded p-1 text-slate-300 hover:bg-white/10 hover:text-white"><X size={20} /></button>
          {navigation}
        </aside>
      </div>}

      <div className="min-w-0">
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
          <div className="mx-auto flex min-h-[76px] max-w-screen-2xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button aria-label="Open navigation" onClick={() => setMobileOpen(true)} className="rounded-md border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden"><Menu size={19} /></button>
              <div className="min-w-0">
                <p className="hidden text-[10px] font-bold uppercase tracking-[0.12em] text-brand sm:block">OMNYX admin</p>
                <h1 className="truncate text-base font-bold text-navy-950 sm:mt-0.5 sm:text-lg">{page.title}</h1>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-3">
              <div className="hidden text-right sm:block"><p className="text-xs font-semibold text-slate-800">Administrator</p><p className="text-[11px] text-slate-500">OMNYX workspace</p></div>
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-50 text-xs font-bold text-brand ring-1 ring-inset ring-brand/10">OA</div>
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-screen-2xl px-4 pb-8 pt-6 sm:px-6 lg:px-8">
          <p className="mb-5 max-w-3xl text-sm leading-6 text-slate-500">{page.description}</p>
          {children}
        </div>
      </div>
    </div>
  );
}