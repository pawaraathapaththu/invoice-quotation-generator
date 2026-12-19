import { useMemo, useState } from 'react';
import { Copy, FolderOpen, Search, Trash2, X } from 'lucide-react';
import { formatCurrency } from '../utils/formatCurrency';

export default function HistoryDrawer({
  isOpen,
  onClose,
  bills,
  onLoadBill,
  onDuplicateBill,
  onDeleteBill,
}) {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return bills;
    return bills.filter(
      (b) =>
        (b.docNumber || '').toLowerCase().includes(q) ||
        (b.clientName || '').toLowerCase().includes(q) ||
        (b.docType || '').toLowerCase().includes(q)
    );
  }, [bills, query]);

  if (!isOpen) return null;

  return (
    <div className="print:hidden fixed inset-0 z-40 flex justify-end bg-slate-900/40">
      <aside className="w-full max-w-md bg-white h-full shadow-xl border-l border-slate-200 flex flex-col">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-slate-900">Bill History</h2>
            <p className="text-xs text-slate-500">{bills.length} saved locally</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
            aria-label="Close history"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-3 border-b border-slate-100">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by QUO / INV or client..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
          {filtered.length === 0 ? (
            <p className="text-center text-sm text-slate-400 py-10">
              No saved bills match. Click &ldquo;Save Bill&rdquo; to store a snapshot.
            </p>
          ) : (
            filtered.map((bill) => (
              <div
                key={bill.id}
                className="rounded-xl border border-slate-200 p-3.5 hover:border-slate-300 transition space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                      {bill.docType}
                    </span>
                    <p className="font-semibold text-slate-900 mt-1">
                      {bill.docNumber || 'Untitled'}
                    </p>
                    <p className="text-xs text-slate-500">
                      {bill.clientName || 'No client'} · {bill.issueDate || '-'}
                    </p>
                  </div>
                  <p className="text-sm font-bold text-slate-900 shrink-0">
                    {formatCurrency(bill.total, bill.currency)}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => onLoadBill(bill)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-900 text-white hover:bg-slate-800"
                  >
                    <FolderOpen className="w-3.5 h-3.5" /> Load
                  </button>
                  <button
                    type="button"
                    onClick={() => onDuplicateBill(bill)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 text-slate-800 hover:bg-slate-200"
                  >
                    <Copy className="w-3.5 h-3.5" /> Duplicate
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteBill(bill.id)}
                    className="ml-auto inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </aside>
    </div>
  );
}
