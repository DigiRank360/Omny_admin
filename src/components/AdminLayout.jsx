import { useEffect, useState } from 'react';
import { Archive, BellRing, ClipboardPlus, LayoutDashboard, LogOut, Menu, Package, Truck, X, Image } from 'lucide-react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

export default function AdminLayout({ children }) {
  const { logout } = useAuth();
  const { pathname } = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [newSalesRequests, setNewSalesRequests] = useState(0);
  const [newProductEnquiries, setNewProductEnquiries] = useState(0);
  const [notifications, setNotifications] = useState([]);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const page = pathname === '/products'
    ? { title: 'Products', description: 'Manage inventory, pricing, availability and dealer-facing product details.' }
    : pathname === '/categories'
      ? { title: 'Categories', description: 'Organize products into clear groups that dealers can browse.' }
      : pathname === '/banners'
      ? { title: 'Banners', description: 'Upload and manage homepage and campaign banners with responsive sizes.' }
      : pathname === '/vendor-registration'
        ? { title: 'Vendor Registration', description: 'Register a supplier and record company, stock, contact and payment details.' }
      : pathname === '/vendors'
      ? { title: 'Vendor applications', description: 'Review supplier companies, stock offers, documents and payment details.' }
      : pathname === '/sales-requests'
        ? { title: 'Sales requests', description: 'Follow up on product and quantity requests submitted by dealer partners.' }
      : pathname === '/product-enquiries'
        ? { title: 'Product enquiries', description: 'Follow up on product enquiries submitted by dealer partners.' }
    : { title: 'Dealer applications', description: 'Review new partner registrations and manage onboarding.' };

  useEffect(() => {
    const loadNotifications = () => Promise.all([
      api.get('/sales-requests', { params: { status: 'new' } }),
      api.get('/product-enquiries', { params: { status: 'new' } }),
    ])
      .then(([salesResponse, enquiryResponse]) => {
        setNewSalesRequests(salesResponse.data.newCount || 0);
        setNewProductEnquiries(enquiryResponse.data.newCount || 0);
        setNotifications([
          ...(salesResponse.data.requests || []).map(item => ({ ...item, type: 'sales', href: '/sales-requests' })),
          ...(enquiryResponse.data.enquiries || []).map(item => ({ ...item, type: 'enquiry', href: '/product-enquiries' })),
        ].sort((first, second) => new Date(second.createdAt) - new Date(first.createdAt)));
      })
      .catch(() => {});
    loadNotifications();
    const interval = window.setInterval(loadNotifications, 30000);
    window.addEventListener('omnyx-sales-requests-updated', loadNotifications);
    window.addEventListener('omnyx-product-enquiries-updated', loadNotifications);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener('omnyx-sales-requests-updated', loadNotifications);
      window.removeEventListener('omnyx-product-enquiries-updated', loadNotifications);
    };
  }, []);

  const toggleNotifications = () => {
    setNotificationsOpen(open => !open);
    Promise.all([
      api.get('/sales-requests', { params: { status: 'new' } }),
      api.get('/product-enquiries', { params: { status: 'new' } }),
    ])
      .then(([salesResponse, enquiryResponse]) => {
        setNewSalesRequests(salesResponse.data.newCount || 0);
        setNewProductEnquiries(enquiryResponse.data.newCount || 0);
        setNotifications([
          ...(salesResponse.data.requests || []).map(item => ({ ...item, type: 'sales', href: '/sales-requests' })),
          ...(enquiryResponse.data.enquiries || []).map(item => ({ ...item, type: 'enquiry', href: '/product-enquiries' })),
        ].sort((first, second) => new Date(second.createdAt) - new Date(first.createdAt)));
      })
      .catch(() => {});
  };

  const navGroups = [
    {
      label: 'Partners',
      items: [
        { to: '/', label: 'Dealer applications', Icon: LayoutDashboard, end: true },
        { to: '/vendors', label: 'Vendor Applications', Icon: Truck },
        { to: '/vendor-registration', label: 'Vendor Registration', Icon: ClipboardPlus },
      ],
    },
    {
      label: 'Dealer Activity',
      items: [
        { to: '/product-enquiries', label: 'Product Enquiries', Icon: BellRing },
        { to: '/sales-requests', label: 'Sales Requests', Icon: BellRing },
      ],
    },
    {
      label: 'Content',
      items: [
        { to: '/banners', label: 'Banners', Icon: Image },
      ],
    },
    {
      label: 'Catalog',
      items: [
        { to: '/products', label: 'Products', Icon: Package },
        { to: '/categories', label: 'Categories', Icon: Archive },
      ],
    },
  ];

  const navigation = <>
    <div className="border-b border-slate-200 px-6 py-6">
      <NavLink to="/" aria-label="OMNYX admin home" className="inline-flex items-center">
        <img src="/logo.png" alt="OMNYX" className="h-10 w-auto object-contain" />
      </NavLink>
      <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">Operations console</p>
    </div>
    <div className="flex-1 overflow-y-auto px-4 py-6">
      <nav className="space-y-6" aria-label="Admin workspace">
        {navGroups.map(({ label, items }) => <div key={label}>
          <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">{label}</p>
          <div className="space-y-1">
            {items.map(({ to, label: itemLabel, Icon, end }) => <NavLink key={to} to={to} end={end} onClick={() => setMobileOpen(false)} className={({ isActive }) => `group flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-semibold transition ${isActive ? 'bg-blue-50 text-brand-dark' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950'}`}>
              <Icon size={18} className="shrink-0" />{itemLabel}{to === '/sales-requests' && newSalesRequests > 0 && <span className="ml-auto rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold text-red-700">{newSalesRequests}</span>}{to === '/product-enquiries' && newProductEnquiries > 0 && <span className="ml-auto rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold text-red-700">{newProductEnquiries}</span>}
            </NavLink>)}
          </div>
        </div>)}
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
              <div className="relative">
                <button type="button" aria-label={`Notifications, ${newSalesRequests + newProductEnquiries} new items`} aria-expanded={notificationsOpen} title="Notifications" onClick={toggleNotifications} className="relative flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 text-slate-600 transition hover:bg-slate-50 hover:text-brand-dark">
                  <BellRing size={18} />
                  {newSalesRequests + newProductEnquiries > 0 && <span className="absolute -right-1.5 -top-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold leading-none text-white">{newSalesRequests + newProductEnquiries > 99 ? '99+' : newSalesRequests + newProductEnquiries}</span>}
                </button>
                {notificationsOpen && <div role="region" aria-label="New sales request notifications" className="absolute right-0 top-full z-50 mt-2 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xl">
                  <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                    <div><h2 className="text-sm font-bold text-navy-950">Notifications</h2><p className="mt-0.5 text-xs text-slate-500">{newSalesRequests} sales requests · {newProductEnquiries} enquiries</p></div>
                    <Link to="/sales-requests" onClick={() => setNotificationsOpen(false)} className="text-xs font-semibold text-brand-dark hover:underline">View all</Link>
                  </div>
                  <div className="max-h-80 overflow-y-auto">
                    {notifications.slice(0, 8).map(request => <Link key={`${request.type}-${request._id}`} to={request.href} onClick={() => setNotificationsOpen(false)} className="block border-b border-slate-100 px-4 py-3 transition hover:bg-slate-50 last:border-b-0">
                      <div className="flex items-start justify-between gap-3"><p className="min-w-0 truncate text-sm font-semibold text-slate-800">{request.brand} {request.productName}</p><span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${request.type === 'sales' ? 'bg-blue-50 text-blue-700' : 'bg-amber-50 text-amber-700'}`}>{request.type === 'sales' ? `Sales · ${request.quantity}` : 'Enquiry'}</span></div>
                      <p className="mt-1 text-xs text-slate-600">{request.dealerName} · {request.businessName}</p>
                    </Link>)}
                    {!notifications.length && <p className="px-4 py-8 text-center text-sm text-slate-500">No new dealer activity.</p>}
                  </div>
                </div>}
              </div>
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