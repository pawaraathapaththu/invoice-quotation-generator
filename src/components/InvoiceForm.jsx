import { Plus, Trash2, Upload, X } from 'lucide-react';

export default function InvoiceForm({
  docType,
  data,
  setData,
  addDaysISO,
  clearWarning,
}) {
  const updateField = (field, value) => {
    clearWarning?.();
    setData((prev) => ({ ...prev, [field]: value }));
  };

  const handleIssueDateChange = (nextIssueDate) => {
    clearWarning?.();
    setData((prev) => ({
      ...prev,
      issueDate: nextIssueDate,
      dueDate: prev.dueEdited ? prev.dueDate : addDaysISO(nextIssueDate, 14),
    }));
  };

  const handleDueDateChange = (nextDueDate) => {
    clearWarning?.();
    setData((prev) => ({
      ...prev,
      dueDate: nextDueDate,
      dueEdited: true,
    }));
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      alert('Logo image should be smaller than 2MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => updateField('logo', String(reader.result || ''));
    reader.readAsDataURL(file);
  };

  const updateItem = (id, field, value) => {
    setData((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      ),
    }));
  };

  const addItem = () => {
    setData((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        { id: crypto.randomUUID(), name: '', qty: 1, rate: 0 },
      ],
    }));
  };

  const removeItem = (id) => {
    setData((prev) => ({
      ...prev,
      items:
        prev.items.length > 1 ? prev.items.filter((i) => i.id !== id) : prev.items,
    }));
  };

  return (
    <section className="print:hidden bg-white rounded-xl border border-slate-200 p-5 space-y-6">
      <div className="flex items-center gap-4">
        {data.logo ? (
          <div className="relative w-16 h-16 rounded-lg border border-slate-200 p-1 bg-white flex items-center justify-center">
            <img
              src={data.logo}
              alt="Company logo"
              className="max-w-full max-h-full object-contain"
            />
            <button
              type="button"
              onClick={() => updateField('logo', '')}
              className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-0.5 hover:bg-red-600"
              aria-label="Remove logo"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <div className="w-16 h-16 rounded-lg border border-dashed border-slate-300 bg-slate-50 flex items-center justify-center text-xs text-slate-400">
            Logo
          </div>
        )}

        <div>
          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium bg-slate-100 text-slate-800 hover:bg-slate-200 cursor-pointer transition">
            <Upload className="w-4 h-4" />
            {data.logo ? 'Change Logo' : 'Upload Company Logo'}
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/svg+xml"
              onChange={handleLogoUpload}
              className="hidden"
            />
          </label>
          <p className="text-xs text-slate-400 mt-1">PNG, JPG, WebP or SVG (max 2MB)</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Document #</label>
          <input
            type="text"
            value={data.docNumber}
            onChange={(e) => updateField('docNumber', e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Issue Date</label>
          <input
            type="date"
            value={data.issueDate}
            onChange={(e) => handleIssueDateChange(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            {docType === 'invoice' ? 'Due Date' : 'Valid Until'}
          </label>
          <input
            type="date"
            value={data.dueDate}
            onChange={(e) => handleDueDateChange(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2.5">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            From (Your Business)
          </h2>
          <input
            type="text"
            placeholder="Business / Freelancer Name"
            value={data.senderName}
            onChange={(e) => updateField('senderName', e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="Email or Phone"
            value={data.senderContact}
            onChange={(e) => updateField('senderContact', e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div className="space-y-2.5">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Bill To (Client)
          </h2>
          <input
            type="text"
            placeholder="Client Name / Company"
            value={data.clientName}
            onChange={(e) => updateField('clientName', e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="Client Email or Address"
            value={data.clientContact}
            onChange={(e) => updateField('clientContact', e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Line Items
          </h2>
          <button
            type="button"
            onClick={addItem}
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-900 bg-slate-100 hover:bg-slate-200 px-2.5 py-1.5 rounded-lg"
          >
            <Plus className="w-3.5 h-3.5" /> Add Item
          </button>
        </div>

        <div className="grid grid-cols-12 gap-2 text-[11px] font-medium text-slate-500 px-0.5">
          <span className="col-span-5">Description</span>
          <span className="col-span-2">Qty</span>
          <span className="col-span-2">Rate</span>
          <span className="col-span-2 text-right">Amount</span>
          <span className="col-span-1" />
        </div>

        <div className="space-y-2">
          {data.items.map((item) => {
            const amount =
              Math.max(0, Number(item.qty) || 0) * Math.max(0, Number(item.rate) || 0);
            return (
              <div key={item.id} className="grid grid-cols-12 gap-2 items-center">
                <input
                  type="text"
                  placeholder="Description"
                  value={item.name}
                  onChange={(e) => updateItem(item.id, 'name', e.target.value)}
                  className="col-span-5 rounded-lg border border-slate-300 px-2.5 py-2 text-sm"
                />
                <input
                  type="number"
                  min="0"
                  placeholder="Qty"
                  value={item.qty}
                  onChange={(e) =>
                    updateItem(item.id, 'qty', Math.max(0, Number(e.target.value) || 0))
                  }
                  className="col-span-2 rounded-lg border border-slate-300 px-2 py-2 text-sm"
                />
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="Rate"
                  value={item.rate}
                  onChange={(e) =>
                    updateItem(item.id, 'rate', Math.max(0, Number(e.target.value) || 0))
                  }
                  className="col-span-2 rounded-lg border border-slate-300 px-2 py-2 text-sm"
                />
                <div className="col-span-2 text-right text-xs font-medium text-slate-700 pr-1">
                  {amount.toFixed(2)}
                </div>
                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  className="col-span-1 flex justify-center text-slate-400 hover:text-red-600"
                  aria-label="Remove item"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Discount (%)</label>
          <input
            type="number"
            min="0"
            max="100"
            value={data.discountPct}
            onChange={(e) =>
              updateField(
                'discountPct',
                Math.min(100, Math.max(0, Number(e.target.value) || 0))
              )
            }
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Tax / VAT (%)</label>
          <input
            type="number"
            min="0"
            max="100"
            value={data.taxPct}
            onChange={(e) =>
              updateField(
                'taxPct',
                Math.min(100, Math.max(0, Number(e.target.value) || 0))
              )
            }
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-slate-600 mb-1">Notes / Terms</label>
        <textarea
          rows="2"
          value={data.notes}
          onChange={(e) =>
            setData((prev) => ({
              ...prev,
              notes: e.target.value,
              notesEdited: true,
            }))
          }
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
      </div>
    </section>
  );
}
