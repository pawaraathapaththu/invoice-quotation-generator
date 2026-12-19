import { useEffect, useMemo, useState } from 'react';
import Header from './components/Header';
import InvoiceForm from './components/InvoiceForm';
import InvoicePreview from './components/InvoicePreview';
import HistoryDrawer from './components/HistoryDrawer';

const STORAGE_KEY = 'invoice_studio_react_v3';
const HISTORY_KEY = 'invoice_studio_history_v1';

const pad = (n) => String(n).padStart(2, '0');

const toISO = (date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

const addDaysISO = (isoStr, days) => {
  const base = isoStr ? new Date(`${isoStr}T00:00:00`) : new Date();
  if (Number.isNaN(base.getTime())) return toISO(new Date());
  base.setDate(base.getDate() + days);
  return toISO(base);
};

const DEFAULT_NOTES = {
  quotation: 'This quotation is valid for 14 days.',
  invoice: 'Payment is due within 14 days.',
};

const switchPrefix = (docNumber, nextType) => {
  const prefix = nextType === 'invoice' ? 'INV' : 'QUO';
  const trimmed = (docNumber || '').trim();
  if (!trimmed) return `${prefix}-1001`;
  const match = trimmed.match(/^(?:QUO|QT|INV)[-_ ]?(\d+)$/i);
  if (match) return `${prefix}-${match[1]}`;
  return trimmed.replace(/^(?:QUO|QT|INV)/i, prefix);
};

const createInitialData = (docType = 'quotation') => {
  const today = toISO(new Date());
  return {
    docNumber: docType === 'invoice' ? 'INV-1001' : 'QUO-1001',
    issueDate: today,
    dueDate: addDaysISO(today, 14),
    dueEdited: false,
    logo: '',
    senderName: '',
    senderContact: '',
    clientName: '',
    clientContact: '',
    items: [{ id: 'init-1', name: '', qty: 1, rate: 0 }],
    discountPct: 0,
    taxPct: 0,
    notes: DEFAULT_NOTES[docType],
    notesEdited: false,
  };
};

export default function App() {
  const [docType, setDocType] = useState('quotation');
  const [currency, setCurrency] = useState('LKR');
  const [printWarning, setPrintWarning] = useState('');
  const [historyOpen, setHistoryOpen] = useState(false);

  const [data, setData] = useState(() => {
    const fallback = createInitialData('quotation');
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      const savedType = saved?.docType === 'invoice' ? 'invoice' : 'quotation';
      const base = createInitialData(savedType);
      const merged = saved?.data ? { ...base, ...saved.data } : base;

      return {
        ...merged,
        docNumber:
          (merged.docNumber || '').trim() ||
          (savedType === 'invoice' ? 'INV-1001' : 'QUO-1001'),
        issueDate: merged.issueDate || fallback.issueDate,
        dueDate:
          merged.dueDate || addDaysISO(merged.issueDate || fallback.issueDate, 14),
        notes: merged.notesEdited
          ? merged.notes ?? ''
          : DEFAULT_NOTES[savedType],
        items:
          Array.isArray(merged.items) && merged.items.length > 0
            ? merged.items.map((item, idx) => ({
                id: item.id || `item-${idx + 1}`,
                name: String(item.name || ''),
                qty: Math.max(0, Number(item.qty) || 0),
                rate: Math.max(0, Number(item.rate) || 0),
              }))
            : base.items,
      };
    } catch {
      return fallback;
    }
  });

  const [history, setHistory] = useState(() => {
    try {
      const raw = JSON.parse(localStorage.getItem(HISTORY_KEY));
      return Array.isArray(raw) ? raw : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ docType, currency, data }));
    } catch {
      // Ignore storage quota issues
    }
  }, [docType, currency, data]);

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    } catch {
      // Ignore storage quota issues
    }
  }, [history]);

  const changeDocType = (nextType, isConvert = false) => {
    const prevType = docType;
    setDocType(nextType);
    setData((prev) => {
      const shouldUpdateNote =
        !prev.notesEdited || prev.notes === DEFAULT_NOTES[prevType] || isConvert;
      return {
        ...prev,
        docNumber: switchPrefix(prev.docNumber, nextType),
        notes: shouldUpdateNote ? DEFAULT_NOTES[nextType] : prev.notes,
        notesEdited: isConvert ? false : prev.notesEdited,
      };
    });
  };

  const totals = useMemo(() => {
    const validItems = data.items.filter((item) => (item.name || '').trim().length > 0);
    const subtotal = validItems.reduce(
      (sum, item) =>
        sum + Math.max(0, Number(item.qty) || 0) * Math.max(0, Number(item.rate) || 0),
      0
    );
    const discountPct = Math.min(100, Math.max(0, Number(data.discountPct) || 0));
    const taxPct = Math.min(100, Math.max(0, Number(data.taxPct) || 0));

    const discount = subtotal * (discountPct / 100);
    const afterDiscount = Math.max(0, subtotal - discount);
    const tax = afterDiscount * (taxPct / 100);
    const total = afterDiscount + tax;

    return { subtotal, discount, tax, total, discountPct, taxPct };
  }, [data.items, data.discountPct, data.taxPct]);

  const handlePrint = () => {
    const missing = [];
    if (!(data.senderName || '').trim()) missing.push('Business Name');
    if (!(data.clientName || '').trim()) missing.push('Client Name');

    if (missing.length > 0) {
      const msg = `Please fill in ${missing.join(' and ')} before saving PDF or printing.`;
      setPrintWarning(msg);
      alert(msg);
      return;
    }

    setPrintWarning('');
    window.print();
  };

  const handleSaveBill = () => {
    const { logo, ...snapshotData } = data;
    const entry = {
      id: crypto.randomUUID(),
      docType,
      currency,
      docNumber: data.docNumber,
      clientName: data.clientName,
      issueDate: data.issueDate,
      total: totals.total,
      savedAt: new Date().toISOString(),
      data: snapshotData,
    };
    setHistory((prev) => {
      const withoutSameDoc = prev.filter(
        (item) => !(item.docType === docType && item.docNumber === data.docNumber)
      );
      return [entry, ...withoutSameDoc].slice(0, 50);
    });
    setHistoryOpen(true);
  };

  const handleLoadBill = (bill) => {
    setDocType(bill.docType === 'invoice' ? 'invoice' : 'quotation');
    setCurrency(bill.currency === 'USD' ? 'USD' : 'LKR');
    setData((prev) => ({
      ...prev,
      ...bill.data,
      logo: prev.logo,
    }));
    setPrintWarning('');
    setHistoryOpen(false);
  };

  const handleDuplicateBill = (bill) => {
    const nextDoc = (bill.docNumber || '').replace(/(\d+)$/, (n) =>
      String(Number(n) + 1)
    );
    setDocType(bill.docType === 'invoice' ? 'invoice' : 'quotation');
    setCurrency(bill.currency === 'USD' ? 'USD' : 'LKR');
    setData((prev) => ({
      ...prev,
      ...bill.data,
      docNumber: nextDoc || bill.docNumber,
      logo: prev.logo,
    }));
    setPrintWarning('');
    setHistoryOpen(false);
  };

  const handleDeleteBill = (id) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 print:bg-white">
      <Header
        docType={docType}
        setDocType={(type) => changeDocType(type, false)}
        currency={currency}
        setCurrency={setCurrency}
        onConvertToInvoice={() => changeDocType('invoice', true)}
        onSaveBill={handleSaveBill}
        onOpenHistory={() => setHistoryOpen(true)}
        historyCount={history.length}
        onPrint={handlePrint}
      />

      <main className="max-w-7xl mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-2 gap-6 items-start print:block print:p-0 print:max-w-none">
        <InvoiceForm
          docType={docType}
          data={data}
          setData={setData}
          addDaysISO={addDaysISO}
          clearWarning={() => setPrintWarning('')}
        />
        <InvoicePreview
          docType={docType}
          currency={currency}
          data={data}
          totals={totals}
          printWarning={printWarning}
        />
      </main>

      <HistoryDrawer
        isOpen={historyOpen}
        onClose={() => setHistoryOpen(false)}
        bills={history}
        onLoadBill={handleLoadBill}
        onDuplicateBill={handleDuplicateBill}
        onDeleteBill={handleDeleteBill}
      />
    </div>
  );
}
