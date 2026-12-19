import { useEffect, useMemo, useState } from 'react';
import Header from './components/Header';
import InvoiceForm from './components/InvoiceForm';
import InvoicePreview from './components/InvoicePreview';

const STORAGE_KEY = 'invoice_studio_draft_v2';

const getOffsetDate = (daysOffset = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  return d.toISOString().slice(0, 10);
};

const NOTES_BY_TYPE = {
  quotation: 'This quotation is valid for 14 days.',
  invoice: 'Payment due within 14 days.',
};

const DEFAULT_DOC_BY_TYPE = {
  quotation: 'QUO-1001',
  invoice: 'INV-1001',
};

const createInitialData = (docType = 'quotation') => ({
  docNumber: DEFAULT_DOC_BY_TYPE[docType],
  issueDate: getOffsetDate(0),
  dueDate: getOffsetDate(14),
  logo: '',
  senderName: '',
  senderContact: '',
  clientName: '',
  clientContact: '',
  items: [{ id: 'init-1', name: '', qty: 1, rate: 0 }],
  discountPct: 0,
  taxPct: 0,
  notes: NOTES_BY_TYPE[docType],
  notesCustomized: false,
});

export default function App() {
  const [docType, setDocType] = useState('quotation');
  const [currency, setCurrency] = useState('LKR');
  const [data, setData] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      const savedType = saved?.docType === 'invoice' ? 'invoice' : 'quotation';
      const base = createInitialData(savedType);
      const merged = saved?.data ? { ...base, ...saved.data } : base;

      return {
        ...merged,
        docNumber: merged.docNumber?.trim()
          ? merged.docNumber
          : DEFAULT_DOC_BY_TYPE[savedType],
        issueDate: merged.issueDate || getOffsetDate(0),
        dueDate: merged.dueDate || getOffsetDate(14),
        notes: merged.notesCustomized
          ? merged.notes
          : merged.notes?.trim()
            ? merged.notes
            : NOTES_BY_TYPE[savedType],
        items:
          Array.isArray(merged.items) && merged.items.length > 0
            ? merged.items.map((item) => ({
                ...item,
                qty: Number(item.qty) > 0 ? Number(item.qty) : 1,
              }))
            : base.items,
      };
    } catch {
      return createInitialData('quotation');
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ docType, currency, data }));
    } catch {
      // Ignore storage quota errors (e.g., large logo image)
    }
  }, [docType, currency, data]);

  const handleDocTypeChange = (nextType) => {
    if (nextType === docType) return;
    setDocType(nextType);
    setData((prev) => {
      const currentTrimmed = (prev.docNumber || '').trim();
      let nextDocNumber = currentTrimmed;

      if (!currentTrimmed || /^(QUO|QT)-1001$/i.test(currentTrimmed) || /^INV-1001$/i.test(currentTrimmed)) {
        nextDocNumber = DEFAULT_DOC_BY_TYPE[nextType];
      } else if (nextType === 'invoice') {
        nextDocNumber = currentTrimmed.replace(/^(QUO|QT)-/i, 'INV-');
      } else {
        nextDocNumber = currentTrimmed.replace(/^INV-/i, 'QUO-');
      }

      const prevDefaultNote = NOTES_BY_TYPE[docType];
      const shouldUpdateNote =
        !prev.notesCustomized ||
        !(prev.notes || '').trim() ||
        prev.notes === prevDefaultNote;

      return {
        ...prev,
        docNumber: nextDocNumber,
        notes: shouldUpdateNote ? NOTES_BY_TYPE[nextType] : prev.notes,
      };
    });
  };

  const totals = useMemo(() => {
    const validItems = data.items.filter((item) => (item.name || '').trim().length > 0);
    const subtotal = validItems.reduce(
      (sum, item) => sum + (Number(item.qty) || 0) * (Number(item.rate) || 0),
      0
    );
    const discount = subtotal * ((Number(data.discountPct) || 0) / 100);
    const taxable = Math.max(0, subtotal - discount);
    const tax = taxable * ((Number(data.taxPct) || 0) / 100);
    return { subtotal, discount, tax, total: taxable + tax };
  }, [data.items, data.discountPct, data.taxPct]);

  const handleConvertToInvoice = () => {
    setDocType('invoice');
    setData((prev) => {
      const currentTrimmed = (prev.docNumber || '').trim();
      const converted = currentTrimmed
        ? currentTrimmed.replace(/^(QUO|QT)-/i, 'INV-')
        : DEFAULT_DOC_BY_TYPE.invoice;
      const shouldUpdateNote =
        !prev.notesCustomized ||
        !(prev.notes || '').trim() ||
        prev.notes === NOTES_BY_TYPE.quotation;

      return {
        ...prev,
        docNumber: converted.startsWith('INV-') ? converted : `INV-${converted}`,
        notes: shouldUpdateNote ? NOTES_BY_TYPE.invoice : prev.notes,
      };
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Header
        docType={docType}
        setDocType={handleDocTypeChange}
        currency={currency}
        setCurrency={setCurrency}
        onConvertToInvoice={handleConvertToInvoice}
        onPrint={() => window.print()}
      />

      <main className="max-w-7xl mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <InvoiceForm data={data} setData={setData} docType={docType} />
        <InvoicePreview docType={docType} currency={currency} data={data} totals={totals} />
      </main>
    </div>
  );
}
