import { X } from 'lucide-react';
import { useState } from 'react';
import { fmtDate } from '../utils/format';
export default function DealerModal({ dealer, onClose, onUpdate }) {
  const [note, setNote] = useState(dealer.adminNote || '');
  const [portalPassword, setPortalPassword] = useState('');
  const rows = [['Name', dealer.fullName], ['Mobile', dealer.mobile], ['Email', dealer.email], ['Business', dealer.businessName], ['City', dealer.city], ['State', dealer.state], ['Pincode', dealer.pincode], ['GST', dealer.gstNumber || '-'], ['Monthly volume', dealer.monthlyVolume || '-'], ['Portal password', dealer.hasPortalPassword ? 'Set' : 'Not set'], ['Source', dealer.source || 'online'], ['Registered', fmtDate(dealer.createdAt)]];
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-lg bg-white p-5" onClick={e => e.stopPropagation()}>
        <div className="mb-3 flex justify-between"><h3 className="font-bold">Dealer details</h3><button onClick={onClose} aria-label="Close"><X /></button></div>
        <dl className="space-y-1.5 text-sm">{rows.map(([k, v]) => <div key={k} className="flex"><dt className="w-28 text-slate-500">{k}</dt><dd className="font-medium">{v}</dd></div>)}</dl>
        <div className="mt-3 rounded-md bg-slate-50 p-3"><h4 className="text-xs font-semibold text-slate-500">Additional message</h4><p className="mt-1 whitespace-pre-wrap text-sm text-slate-800">{dealer.message || 'No additional message provided.'}</p></div>
        <textarea value={note} onChange={e => setNote(e.target.value)} placeholder="Admin note" className="input mt-3" rows={2} />
        <label className="mt-3 block text-xs font-semibold text-slate-600">Set/reset dealer portal password<input type="password" autoComplete="new-password" minLength={8} value={portalPassword} onChange={e => setPortalPassword(e.target.value)} placeholder={dealer.hasPortalPassword ? 'Leave empty to keep the current password' : 'Create a password for this dealer'} className="input mt-1.5" /><span className="mt-1 block font-normal">Minimum 8 characters. Share the new password with the dealer securely.</span></label>
        <div className="mt-3 flex gap-2">
          {['approved', 'rejected', 'pending'].map(s => <button key={s} className="btn-primary flex-1 capitalize" onClick={() => onUpdate(dealer._id, s, note, portalPassword)}>{s}</button>)}
        </div>
      </div>
    </div>
  );
}
