import { formatCurrency } from '../utils/formatCurrency';

export default function InvoicePreview({ docType, currency, data, totals }) {
  return (
    <section className="bg-white rounded-xl border border-slate-200 p-8 shadow-sm print:shadow-none print:border-none print:p-0">
      <div className="flex items-start justify-between border-b border-slate-200 pb-6 gap-4">
        <div className="flex items-start gap-4">
          {data.logo && (
            <img
              src={data.logo}
              alt="Company logo"
              className="w-16 h-16 object-contain rounded-lg"
            />
          )}
          <div>
            <span className="inline-block text-xs font-semibold uppercase tracking-widest text-slate-500">
              {docType}
            </span>
            <h2 className="text-2xl font-bold text-slate-900 mt-1">
              {data.senderName || 'Your Business Name'}
            </h2>
            <p className="text-sm text-slate-500 mt-1">{data.senderContact}</p>
          </div>
        </div>

        <div className="text-right text-sm space-y-1 shrink-0">
          <p className="font-semibold text-slate-900">{data.docNumber}</p>
          <p className="text-slate-500">Issued: {data.issueDate || '-'}</p>
          <p className="text-slate-500">
            {docType === 'quotation' ? 'Valid Until' : 'Due'}: {data.dueDate || '-'}
          </p>
        </div>
      </div>

      <div className="py-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Bill To
        </p>
        <p className="font-semibold text-slate-900 mt-1">
          {data.clientName || 'Client Name'}
        </p>
        <p className="text-sm text-slate-500">{data.clientContact}</p>
      </div>

      <table className="w-full text-sm border-collapse">
        <thead>
          <tr className="border-y border-slate-200 text-left text-slate-500">
            <th className="py-2.5 font-medium">Item</th>
            <th className="py-2.5 font-medium text-right">Qty</th>
            <th className="py-2.5 font-medium text-right">Rate</th>
            <th className="py-2.5 font-medium text-right">Amount</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {data.items.map((item) => (
            <tr key={item.id}>
              <td className="py-3 text-slate-800">{item.name || 'Untitled item'}</td>
              <td className="py-3 text-right text-slate-600">{item.qty}</td>
              <td className="py-3 text-right text-slate-600">
                {formatCurrency(item.rate, currency)}
              </td>
              <td className="py-3 text-right font-medium text-slate-900">
                {formatCurrency((item.qty || 0) * (item.rate || 0), currency)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="mt-6 flex justify-end">
        <div className="w-full max-w-xs space-y-2 text-sm">
          <div className="flex justify-between text-slate-600">
            <span>Subtotal</span>
            <span>{formatCurrency(totals.subtotal, currency)}</span>
          </div>
          {totals.discount > 0 && (
            <div className="flex justify-between text-emerald-700">
              <span>Discount ({data.discountPct}%)</span>
              <span>-{formatCurrency(totals.discount, currency)}</span>
            </div>
          )}
          {totals.tax > 0 && (
            <div className="flex justify-between text-slate-600">
              <span>Tax ({data.taxPct}%)</span>
              <span>+{formatCurrency(totals.tax, currency)}</span>
            </div>
          )}
          <div className="flex justify-between border-t border-slate-300 pt-2.5 text-base font-bold text-slate-900">
            <span>Total</span>
            <span>{formatCurrency(totals.total, currency)}</span>
          </div>
        </div>
      </div>

      {data.notes && (
        <div className="mt-8 border-t border-slate-100 pt-4 text-xs text-slate-500">
          <p className="font-semibold text-slate-700 mb-1">Notes & Terms</p>
          <p className="whitespace-pre-line">{data.notes}</p>
        </div>
      )}
    </section>
  );
}
