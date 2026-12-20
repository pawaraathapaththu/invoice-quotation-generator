import { FileText, Printer, ArrowRightLeft, History, BookmarkPlus, RotateCcw } from 'lucide-react';

export default function Header({
  docType,
  setDocType,
  currency,
  setCurrency,
  onConvertToInvoice,
  onSaveBill,
  onNewBill,
  onOpenHistory,
  historyCount,
  onPrint,
}) {
  return (
    <header className="print:hidden sticky top-0 z-20 bg-white/90 backdrop-blur border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-slate-900 text-white flex items-center justify-center">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-semibold text-slate-900 leading-tight">
              Invoice &amp; Quotation Studio
            </h1>
            <p className="text-xs text-slate-500">Live preview &amp; print-ready export</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg bg-slate-100 p-1 text-sm">
            {['quotation', 'invoice'].map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setDocType(type)}
                className={`px-3 py-1 rounded-md capitalize transition ${
                  docType === type
                    ? 'bg-white text-slate-900 shadow-sm font-medium'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {type}
              </button>
            ))}
          </div>

          {docType === 'quotation' && (
            <button
              type="button"
              onClick={onConvertToInvoice}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 transition"
            >
              <ArrowRightLeft className="w-4 h-4" />
              Convert to Invoice
            </button>
          )}

          <button
            type="button"
            onClick={onSaveBill}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium bg-white text-slate-800 border border-slate-300 hover:bg-slate-50 transition"
          >
            <BookmarkPlus className="w-4 h-4" />
            Save Bill
          </button>

          <button
            type="button"
            onClick={onNewBill}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium bg-white text-slate-800 border border-slate-300 hover:bg-slate-50 transition"
          >
            <RotateCcw className="w-4 h-4" />
            New Bill
          </button>

          <button
            type="button"
            onClick={onOpenHistory}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium bg-slate-100 text-slate-800 hover:bg-slate-200 transition"
          >
            <History className="w-4 h-4" />
            History ({historyCount})
          </button>

          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg text-sm border border-slate-300 bg-white text-slate-800"
          >
            <option value="LKR">LKR (Rs.)</option>
            <option value="USD">USD ($)</option>
          </select>

          <button
            type="button"
            onClick={onPrint}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-sm font-medium bg-slate-900 text-white hover:bg-slate-800 transition"
          >
            <Printer className="w-4 h-4" />
            Save PDF / Print
          </button>
        </div>
      </div>
    </header>
  );
}
