import { useEffect, useState, useCallback } from 'react';
import { Search, Trash2, Eye } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { errMsg } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import DealerModal from '../components/DealerModal';
import { fmtDate, statusStyle } from '../utils/format';

export default function Dealers() {
  const { logout } = useAuth();
  const [data, setData] = useState({ dealers: [], pages: 1, stats: {}, total: 0 });
  const [q, setQ] = useState(''); const [status, setStatus] = useState(''); const [page, setPage] = useState(1);
  const [sel, setSel] = useState(null);

  const load = useCallback(async () => {
    try { const { data } = await api.get('/dealers', { params: { q, status, page } }); setData(data); }
    catch (e) { if (e.response?.status === 401) logout(); else toast.error(errMsg(e)); }
  }, [q, status, page, logout]);
  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t); }, [load]);

  const update = async (id, st, adminNote, password) => {
    try {
      await api.patch(`/dealers/${id}`, { status: st, adminNote, ...(password ? { password } : {}) });
      toast.success(password ? `Marked ${st}; portal password updated` : `Marked ${st}`);
      setSel(null);
      load();
    }
    catch (e) { toast.error(errMsg(e)); }
  };
  const remove = async id => {
    if (!confirm('Delete this dealer?')) return;
    try { await api.delete(`/dealers/${id}`); toast.success('Deleted'); load(); } catch (e) { toast.error(errMsg(e)); }
  };
  const s = data.stats || {};

  return (
    <main>
        <section aria-label="Dealer application summary" className="grid gap-3 sm:grid-cols-3">
          {[['Pending', s.pending || 0, 'text-amber-600'], ['Approved', s.approved || 0, 'text-green-600'], ['Rejected', s.rejected || 0, 'text-red-600']].map(([l, n, c]) => (
            <div key={l} className="admin-panel flex items-center justify-between p-4"><div><p className="text-xs font-semibold text-slate-500">{l} dealers</p><p className={`mt-1 text-2xl font-bold ${c}`}>{n || 0}</p></div><span className={`h-9 w-1 rounded-full ${l === 'Pending' ? 'bg-amber-400' : l === 'Approved' ? 'bg-emerald-500' : 'bg-red-400'}`} /></div>))}
        </section>
        <section className="admin-panel mt-5 p-4 sm:p-5">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"><div><h2 className="text-sm font-bold text-navy-950">Applications</h2><p className="mt-1 text-xs text-slate-500">Search a dealer or filter by review status.</p></div><p className="text-xs font-medium text-slate-500">{data.total} total applications</p></div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <label className="relative min-w-0 flex-1"><span className="sr-only">Search dealer applications</span><Search size={16} className="absolute left-3 top-3 text-slate-400" />
            <input className="input pl-9" placeholder="Name, business, mobile or city" value={q} onChange={e => { setQ(e.target.value); setPage(1); }} /></label>
          <label className="w-full sm:w-48"><span className="sr-only">Filter by status</span><select className="input" value={status} onChange={e => { setStatus(e.target.value); setPage(1); }}>
            <option value="">All status</option><option value="pending">Pending</option><option value="approved">Approved</option><option value="rejected">Rejected</option></select>
          </label>
        </div>
        <div className="mt-4 overflow-x-auto rounded-md border border-slate-200">
          <table className="admin-table min-w-[780px]">
            <thead><tr>{['Dealer', 'Business', 'Location', 'Mobile', 'Date', 'Status', 'Actions'].map(h => <th key={h}>{h}</th>)}</tr></thead>
            <tbody>
              {data.dealers.map(d => (
                <tr key={d._id}>
                  <td><b className="text-slate-800">{d.fullName}</b><span className="mt-0.5 block text-xs text-slate-500">{d.email}</span></td>
                  <td className="font-medium text-slate-700">{d.businessName}</td><td>{d.city}, {d.state}</td>
                  <td className="whitespace-nowrap">{d.mobile}</td><td className="whitespace-nowrap text-xs text-slate-500">{fmtDate(d.createdAt)}</td>
                  <td><span className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${statusStyle[d.status]}`}>{d.status}</span></td>
                  <td><div className="flex justify-end gap-1"><button className="admin-icon-button" onClick={() => setSel(d)} aria-label={`View ${d.fullName}`} title="View application"><Eye size={17} /></button><button className="admin-icon-button hover:bg-red-50 hover:text-red-600" onClick={() => remove(d._id)} aria-label={`Delete ${d.fullName}`} title="Delete application"><Trash2 size={17} /></button></div></td>
                </tr>))}
              {!data.dealers.length && <tr><td colSpan={7} className="p-10 text-center text-sm text-slate-500">No dealers found. New registrations from the website will appear here.</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="mt-4 flex flex-col items-start justify-between gap-3 text-sm sm:flex-row sm:items-center">
          <span className="text-xs text-slate-500">Showing page {page} of {data.pages || 1}</span>
          <div className="flex items-center gap-2"><button className="btn border border-slate-300 bg-white text-slate-700 hover:bg-slate-50" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
            <button className="btn border border-slate-300 bg-white text-slate-700 hover:bg-slate-50" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>Next</button></div>
        </div>
        </section>
      {sel && <DealerModal dealer={sel} onClose={() => setSel(null)} onUpdate={update} />}
    </main>
  );
}
