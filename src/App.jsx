import { useEffect, useMemo, useState } from 'react';
import Header from './components/Header';
import InvoiceForm from './components/InvoiceForm';
import InvoicePreview from './components/InvoicePreview';

const STORAGE_KEY = 'invoice_studio_draft_v1';
const today = new Date().toISOString().slice(0, 10);

const initialData = {
  docNumber: 'QT-1001',
  issueDate: today,
  dueDate: today,
  logo: '',
  senderName: '',
  senderContact: '',
  clientName: '',
  clientContact: '',
  items: [{ id: 'init-1', name: 'Web Development Service', qty: 1, rate: 25000 }],
  discountPct: 0,
  taxPct: 0,
  notes: 'Thank you for your business. Payment due within 14 days.',
};

export default function App() {
  const [docType, setDocType] = useState('quotation');
  const [currency, setCurrency] = useState('LKR');
  const [data, setData] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (!saved?.data) return initialData;
      return { ...initialData, ...saved.data };
    } catch {
      return initialData;
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ docType, currency, data }));
  }, [docType, currency, data]);

  const totals = useMemo(() => {
    const subtotal = data.items.reduce(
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
    setData((prev) => ({
      ...prev,
      docNumber: prev.docNumber.replace(/^QT-/i, 'INV-') || 'INV-1001',
    }));
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Header
        docType={docType}
        setDocType={setDocType}
        currency={currency}
        setCurrency={setCurrency}
        onConvertToInvoice={handleConvertToInvoice}
        onPrint={() => window.print()}
      />

      <main className="max-w-7xl mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <InvoiceForm data={data} setData={setData} />
        <InvoicePreview docType={docType} currency={currency} data={data} totals={totals} />
      </main>
    </div>
  );
}
