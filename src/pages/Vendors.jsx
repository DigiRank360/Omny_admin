import { useCallback, useEffect, useState } from 'react';
import { Eye, FileDown, Search, Trash2, X } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { errMsg } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { fmtDate, statusStyle } from '../utils/format';

function VendorDetails({ vendor, onClose, onUpdate }) {
  const [note, setNote] = useState(vendor.adminNote || '');
  const rows = [
    ['Company', vendor.companyName], ['Business type', vendor.businessType], ['GST', vendor.gstNumber || 'Not provided'],
    ['Address', vendor.address], ['Location', [vendor.city, vendor.state, vendor.pincode].filter(Boolean).join(', ')],
    ['Contact person', vendor.contactName], ['Designation', vendor.designation], ['Mobile', vendor.mobile],
    ['Alternate mobile', vendor.alternateMobile || 'Not provided'], ['Email', vendor.email || 'Not provided'],
    ['Bank', vendor.bankName || 'Not provided'], ['Branch', vendor.bankBranch || 'Not provided'],
    ['Account holder', vendor.accountHolderName || 'Not provided'], ['Account number', vendor.accountNumber || 'Not provided'],
    ['IFSC', vendor.ifscCode || 'Not provided'], ['Registered', fmtDate(vendor.createdAt)],
  ];
  const attachments = Object.entries(vendor.attachments || {}).filter(([, file]) => file?.data);

  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 sm:p-6" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
    <section role="dialog" aria-modal="true" aria-labelledby="vendor-detail-title" className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-lg bg-white shadow-2xl">
      <header className="sticky top-0 z-10 flex items-start justify-between border-b border-slate-200 bg-white px-5 py-4 sm:px-7">
        <div><p className="text-xs font-semibold uppercase tracking-wide text-brand">Vendor application</p><h2 id="vendor-detail-title" className="mt-1 text-xl font-bold text-navy-950">{vendor.companyName}</h2></div>
        <button type="button" onClick={onClose} aria-label="Close details" className="rounded-md p-2 text-slate-500 hover:bg-slate-100"><X size={19} /></button>
      </header>
      <div className="space-y-7 p-5 sm:p-7">
        <section><h3 className="mb-3 text-sm font-bold text-navy-950">Company &amp; contact details</h3><dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">{rows.map(([label, value]) => <div key={label} className="min-w-0"><dt className="text-xs text-slate-500">{label}</dt><dd className="mt-0.5 break-words text-sm font-medium text-slate-800">{value || 'Not provided'}</dd></div>)}</dl></section>
        <section><h3 className="mb-3 text-sm font-bold text-navy-950">Supply profile</h3><p className="text-sm text-slate-700">{vendor.productCategories?.length ? vendor.productCategories.join(', ') : 'No product categories selected'}</p>
          <div className="mt-3 overflow-x-auto rounded-md border border-slate-200"><table className="w-full min-w-[480px] text-left text-sm"><thead className="bg-slate-50 text-xs text-slate-500"><tr>{['Brand', 'Model', 'Quantity', 'Expected rate'].map(item => <th key={item} className="px-3 py-2.5">{item}</th>)}</tr></thead><tbody>{vendor.stockOffers?.length ? vendor.stockOffers.map((offer, index) => <tr key={`${offer.brand}-${offer.model}-${index}`} className="border-t border-slate-100"><td className="px-3 py-2.5">{offer.brand}</td><td className="px-3 py-2.5">{offer.model}</td><td className="px-3 py-2.5">{offer.quantity}</td><td className="px-3 py-2.5">{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(offer.expectedRate || 0)}</td></tr>) : <tr><td colSpan={4} className="px-3 py-4 text-center text-slate-500">No stock offers supplied</td></tr>}</tbody></table></div>
        </section>
        <section><h3 className="mb-3 text-sm font-bold text-navy-950">Attachments</h3>{attachments.length ? <div className="flex flex-wrap gap-2">{attachments.map(([key, file]) => <a key={key} href={file.data} download={file.name || `${key}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-md border border-slate-200 px-3 py-2 text-sm font-medium text-brand-dark hover:bg-blue-50"><FileDown size={16} />{key === 'cancelledCheque' ? 'Cancelled cheque' : 'Registration document'}<span className="max-w-36 truncate text-xs text-slate-500">{file.name}</span></a>)}</div> : <p className="text-sm text-slate-500">No files attached.</p>}</section>
        <section><label className="block text-sm font-semibold text-slate-700">Internal review note<textarea className="input mt-2 min-h-20 resize-y" value={note} onChange={event => setNote(event.target.value)} placeholder="Add a note for the procurement team" /></label></section>
      </div>
      <footer className="flex flex-wrap gap-2 border-t border-slate-200 bg-slate-50 px-5 py-4 sm:px-7">{['pending', 'approved', 'rejected'].map(status => <button key={status} type="button" onClick={() => onUpdate(vendor._id, status, note)} className={`btn flex-1 capitalize ${status === 'approved' ? 'bg-emerald-600 text-white hover:bg-emerald-700' : status === 'rejected' ? 'bg-red-600 text-white hover:bg-red-700' : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100'}`}>{status === vendor.status ? `Current: ${status}` : `Mark ${status}`}</button>)}</footer>
    </section>
  </div>;
}

export default function Vendors() {
  const { logout } = useAuth();
  const [data, setData] = useState({ vendors: [], pages: 1, stats: {}, total: 0 });
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingDetails, setLoadingDetails] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await api.get('/vendors', { params: { q: query, status, page } });
      setData(response.data);
    } catch (error) {
      if (error.response?.status === 401) logout();
      else toast.error(errMsg(error));
    } finally { setLoading(false); }
  }, [query, status, page, logout]);

  useEffect(() => { const timer = setTimeout(load, 200); return () => clearTimeout(timer); }, [load]);

  const openVendor = async vendor => {
    setLoadingDetails(true);
    try {
      const response = await api.get(`/vendors/${vendor._id}`);
      setSelected(response.data);
    } catch (error) { toast.error(errMsg(error)); }
    finally { setLoadingDetails(false); }
  };

  const update = async (id, nextStatus, adminNote) => {
    try {
      const response = await api.patch(`/vendors/${id}`, { status: nextStatus, adminNote });
      setSelected(response.data);
      toast.success(`Vendor marked ${nextStatus}`);
      await load();
    } catch (error) { toast.error(errMsg(error)); }
  };

  const remove = async vendor => {
    if (!window.confirm(`Delete vendor application from ${vendor.companyName}?`)) return;
    try { await api.delete(`/vendors/${vendor._id}`); toast.success('Vendor application deleted'); setSelected(null); await load(); }
    catch (error) { toast.error(errMsg(error)); }
  };

  const stats = data.stats || {};
  return <main>
    <section aria-label="Vendor application summary" className="grid gap-3 sm:grid-cols-3">{[['Pending', stats.pending, 'text-amber-700', 'bg-amber-400'], ['Approved', stats.approved, 'text-emerald-700', 'bg-emerald-500'], ['Rejected', stats.rejected, 'text-red-700', 'bg-red-400']].map(([label, count, color, accent]) => <article key={label} className="admin-panel flex items-center justify-between p-4"><div><p className="text-xs font-semibold text-slate-500">{label} vendors</p><p className={`mt-1 text-2xl font-bold ${color}`}>{count || 0}</p></div><span className={`h-9 w-1 rounded-full ${accent}`} /></article>)}</section>
    <section className="admin-panel mt-5 p-4 sm:p-5">
    <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"><div><h2 className="text-sm font-bold text-navy-950">Applications</h2><p className="mt-1 text-xs text-slate-500">Review supplier details, documents and stock offers.</p></div><p className="text-xs font-medium text-slate-500">{data.total} total applications</p></div>
    <div className="flex flex-col gap-3 sm:flex-row"><label className="relative min-w-0 flex-1"><span className="sr-only">Search vendor applications</span><Search size={16} className="absolute left-3 top-3 text-slate-400" /><input className="input pl-9" placeholder="Company, contact, GST or mobile" value={query} onChange={event => { setQuery(event.target.value); setPage(1); }} /></label><label className="w-full sm:w-48"><span className="sr-only">Filter by status</span><select className="input" value={status} onChange={event => { setStatus(event.target.value); setPage(1); }}><option value="">All statuses</option><option value="pending">Pending</option><option value="approved">Approved</option><option value="rejected">Rejected</option></select></label></div>
    <div className="mt-4 overflow-x-auto rounded-md border border-slate-200"><table className="admin-table min-w-[760px]"><thead><tr>{['Company / contact', 'Business type', 'Location', 'Stock offers', 'Submitted', 'Status', 'Actions'].map(label => <th key={label}>{label}</th>)}</tr></thead><tbody>
      {data.vendors.map(vendor => <tr key={vendor._id}><td><b className="text-slate-800">{vendor.companyName}</b><span className="mt-0.5 block text-xs text-slate-500">{vendor.contactName} · {vendor.mobile}</span></td><td>{vendor.businessType}</td><td>{vendor.city}, {vendor.state}</td><td>{vendor.stockOffers?.length || 0} offers</td><td className="whitespace-nowrap text-xs text-slate-500">{fmtDate(vendor.createdAt)}</td><td><span className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${statusStyle[vendor.status]}`}>{vendor.status}</span></td><td><div className="flex justify-end gap-1"><button type="button" aria-label={`View ${vendor.companyName}`} title="Review application" onClick={() => openVendor(vendor)} className="admin-icon-button"><Eye size={17} /></button><button type="button" aria-label={`Delete ${vendor.companyName}`} title="Delete application" onClick={() => remove(vendor)} className="admin-icon-button hover:bg-red-50 hover:text-red-600"><Trash2 size={17} /></button></div></td></tr>)}
      {!loading && !data.vendors.length && <tr><td colSpan={7} className="p-10 text-center text-sm text-slate-500">No vendor applications found.</td></tr>}{loading && <tr><td colSpan={7} className="p-10 text-center text-sm text-slate-500">Loading vendor applications…</td></tr>}
    </tbody></table></div>
    <div className="mt-4 flex flex-col items-start justify-between gap-3 text-sm text-slate-600 sm:flex-row sm:items-center"><span className="text-xs text-slate-500">Showing page {page} of {data.pages || 1}</span><div className="flex items-center gap-2"><button className="btn border border-slate-300 bg-white text-slate-700 hover:bg-slate-50" disabled={page <= 1} onClick={() => setPage(value => value - 1)}>Previous</button><button className="btn border border-slate-300 bg-white text-slate-700 hover:bg-slate-50" disabled={page >= data.pages} onClick={() => setPage(value => value + 1)}>Next</button></div></div>
    </section>
    {loadingDetails && <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4"><p className="rounded-md bg-white px-5 py-4 text-sm font-semibold text-slate-700 shadow-xl">Loading vendor documents…</p></div>}
    {selected && <VendorDetails vendor={selected} onClose={() => setSelected(null)} onUpdate={update} />}
  </main>;
}
