import { useEffect, useState } from 'react';
import { BellRing, Check, Clock3 } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { errMsg } from '../utils/api';
import { useAuth } from '../context/AuthContext';

const dateLabel = value => new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value));
const money = value => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value || 0);

export default function SalesRequests() {
  const { logout } = useAuth();
  const [requests, setRequests] = useState([]);
  const [newCount, setNewCount] = useState(0);
  const [total, setTotal] = useState(0);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/sales-requests', { params: filter ? { status: filter } : {} });
      setRequests(data.requests);
      setNewCount(data.newCount);
      setTotal(data.total);
    } catch (error) {
      if (error.response?.status === 401) logout();
      else toast.error(errMsg(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [filter]);

  const updateStatus = async (request, status) => {
    try {
      await api.patch(`/sales-requests/${request._id}`, { status });
      toast.success(status === 'contacted' ? 'Request marked as contacted.' : 'Request closed.');
      await load();
      window.dispatchEvent(new Event('omnyx-sales-requests-updated'));
    } catch (error) {
      toast.error(errMsg(error));
    }
  };

  return <main>
    <section className="grid gap-3 sm:grid-cols-2">
      <article className="admin-panel flex items-center justify-between p-4"><div><p className="text-xs font-semibold text-slate-500">New requests</p><p className="mt-1 text-2xl font-bold text-brand-dark">{newCount}</p></div><BellRing className="text-brand" size={20} /></article>
      <article className="admin-panel flex items-center justify-between p-4"><div><p className="text-xs font-semibold text-slate-500">All requests</p><p className="mt-1 text-2xl font-bold text-navy-950">{total}</p></div><Clock3 className="text-slate-400" size={20} /></article>
    </section>

    <section className="admin-panel mt-5 overflow-hidden">
      <div className="flex flex-col gap-3 border-b border-slate-200 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div><h2 className="text-sm font-bold text-navy-950">Dealer product requests</h2><p className="mt-1 text-xs text-slate-500">Product, requested quantity and dealer contact details.</p></div>
        <label className="w-full sm:w-48"><span className="sr-only">Filter sales requests</span><select className="input" value={filter} onChange={event => setFilter(event.target.value)}><option value="">All requests</option><option value="new">New</option><option value="contacted">Contacted</option><option value="closed">Closed</option></select></label>
      </div>
      <div className="overflow-x-auto">
        <table className="admin-table min-w-[900px]">
          <thead><tr>{['Product', 'Quantity', 'Dealer', 'Business', 'Contact', 'Submitted', 'Status', 'Actions'].map(label => <th key={label}>{label}</th>)}</tr></thead>
          <tbody>
            {requests.map(request => <tr key={request._id}>
              <td><b className="text-slate-800">{request.brand} {request.productName}</b><span className="mt-0.5 block text-xs text-slate-500">{request.model || 'Model not specified'} · Grade {request.grade}</span><span className="mt-0.5 block text-xs text-slate-500">{money(request.unitPrice)} each · {request.stockAtRequest} in stock at request</span></td>
              <td className="font-bold">{request.quantity}</td>
              <td>{request.dealerName}<span className="mt-0.5 block text-xs text-slate-500">{request.dealerEmail}</span></td>
              <td>{request.businessName}</td>
              <td><a className="font-medium text-brand-dark hover:underline" href={`tel:${request.dealerMobile}`}>{request.dealerMobile}</a></td>
              <td className="whitespace-nowrap text-xs text-slate-500">{dateLabel(request.createdAt)}</td>
              <td><span className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${request.status === 'new' ? 'bg-amber-50 text-amber-700' : request.status === 'contacted' ? 'bg-blue-50 text-blue-700' : 'bg-slate-100 text-slate-600'}`}>{request.status}</span></td>
              <td><div className="flex justify-end gap-1">{request.status === 'new' && <button type="button" className="admin-icon-button text-emerald-700" title="Mark contacted" aria-label={`Mark ${request.productName} request contacted`} onClick={() => updateStatus(request, 'contacted')}><Check size={16} /></button>}{request.status !== 'closed' && <button type="button" className="btn border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-700 hover:bg-slate-50" onClick={() => updateStatus(request, 'closed')}>Close</button>}</div></td>
            </tr>)}
            {!loading && !requests.length && <tr><td colSpan={8} className="p-10 text-center text-sm text-slate-500">No sales requests found.</td></tr>}
            {loading && <tr><td colSpan={8} className="p-10 text-center text-sm text-slate-500">Loading sales requests…</td></tr>}
          </tbody>
        </table>
      </div>
    </section>
  </main>;
}