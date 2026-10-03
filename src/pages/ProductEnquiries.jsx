import { useEffect, useState } from 'react';
import { BellRing, Check, Clock3 } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { errMsg } from '../utils/api';
import { useAuth } from '../context/AuthContext';

const dateLabel = value => new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value));
const money = value => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value || 0);

export default function ProductEnquiries() {
  const { logout } = useAuth();
  const [enquiries, setEnquiries] = useState([]);
  const [newCount, setNewCount] = useState(0);
  const [total, setTotal] = useState(0);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/product-enquiries', { params: filter ? { status: filter } : {} });
      setEnquiries(data.enquiries);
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

  const updateStatus = async (enquiry, status) => {
    try {
      await api.patch(`/product-enquiries/${enquiry._id}`, { status });
      toast.success(status === 'contacted' ? 'Enquiry marked as contacted.' : 'Enquiry closed.');
      await load();
      window.dispatchEvent(new Event('omnyx-product-enquiries-updated'));
    } catch (error) {
      toast.error(errMsg(error));
    }
  };

  return <main>
    <section className="grid gap-3 sm:grid-cols-2">
      <article className="admin-panel flex items-center justify-between p-4"><div><p className="text-xs font-semibold text-slate-500">New enquiries</p><p className="mt-1 text-2xl font-bold text-brand-dark">{newCount}</p></div><BellRing className="text-brand" size={20} /></article>
      <article className="admin-panel flex items-center justify-between p-4"><div><p className="text-xs font-semibold text-slate-500">All enquiries</p><p className="mt-1 text-2xl font-bold text-navy-950">{total}</p></div><Clock3 className="text-slate-400" size={20} /></article>
    </section>

    <section className="admin-panel mt-5 overflow-hidden">
      <div className="flex flex-col gap-3 border-b border-slate-200 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div><h2 className="text-sm font-bold text-navy-950">Dealer product enquiries</h2><p className="mt-1 text-xs text-slate-500">Product details and dealer contact information.</p></div>
        <label className="w-full sm:w-48"><span className="sr-only">Filter product enquiries</span><select className="input" value={filter} onChange={event => setFilter(event.target.value)}><option value="">All enquiries</option><option value="new">New</option><option value="contacted">Contacted</option><option value="closed">Closed</option></select></label>
      </div>
      <div className="overflow-x-auto">
        <table className="admin-table min-w-[900px]">
          <thead><tr>{['Product', 'Dealer', 'Business', 'Contact', 'Submitted', 'Status', 'Actions'].map(label => <th key={label}>{label}</th>)}</tr></thead>
          <tbody>
            {enquiries.map(enquiry => <tr key={enquiry._id}>
              <td><b className="text-slate-800">{enquiry.brand} {enquiry.productName}</b><span className="mt-0.5 block text-xs text-slate-500">{enquiry.model || 'Model not specified'} · Grade {enquiry.grade}</span><span className="mt-0.5 block text-xs text-slate-500">{money(enquiry.unitPrice)} each · {enquiry.stockAtEnquiry} in stock at enquiry</span></td>
              <td>{enquiry.dealerName}<span className="mt-0.5 block text-xs text-slate-500">{enquiry.dealerEmail}</span></td>
              <td>{enquiry.businessName}</td>
              <td><a className="font-medium text-brand-dark hover:underline" href={`tel:${enquiry.dealerMobile}`}>{enquiry.dealerMobile}</a></td>
              <td className="whitespace-nowrap text-xs text-slate-500">{dateLabel(enquiry.createdAt)}</td>
              <td><span className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${enquiry.status === 'new' ? 'bg-amber-50 text-amber-700' : enquiry.status === 'contacted' ? 'bg-blue-50 text-blue-700' : 'bg-slate-100 text-slate-600'}`}>{enquiry.status}</span></td>
              <td><div className="flex justify-end gap-1">{enquiry.status === 'new' && <button type="button" className="admin-icon-button text-emerald-700" title="Mark contacted" aria-label={`Mark ${enquiry.productName} enquiry contacted`} onClick={() => updateStatus(enquiry, 'contacted')}><Check size={16} /></button>}{enquiry.status !== 'closed' && <button type="button" className="btn border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-700 hover:bg-slate-50" onClick={() => updateStatus(enquiry, 'closed')}>Close</button>}</div></td>
            </tr>)}
            {!loading && !enquiries.length && <tr><td colSpan={7} className="p-10 text-center text-sm text-slate-500">No product enquiries found.</td></tr>}
            {loading && <tr><td colSpan={7} className="p-10 text-center text-sm text-slate-500">Loading product enquiries…</td></tr>}
          </tbody>
        </table>
      </div>
    </section>
  </main>;
}