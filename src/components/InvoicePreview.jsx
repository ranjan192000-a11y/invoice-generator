import React, { forwardRef } from 'react';
import { QRCodeCanvas } from 'qrcode.react';

const InvoicePreview = forwardRef(({ company, data }, ref) => {
  const subtotal = data.items.reduce((sum, item) => sum + (item.quantity * item.price), 0);
  const total = subtotal; // Can add tax logic here later

  // QR content: UPI payment link if UPI ID set, else invoice summary for verification.
  // Always ensure non-empty value so the QR library never receives empty string.
  const qrValue = (() => {
    const upiId = (company.upiId || '').trim();
    if (upiId && data.status !== 'Paid') {
      try {
        const pn = encodeURIComponent((company.founderName || company.companyName || 'Merchant').replace(/\s+/g, ' ').trim());
        const am = total.toFixed(2);
        const tn = encodeURIComponent(`Invoice ${data.invoiceNumber}`);
        return `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${pn}&am=${am}&tn=${tn}`;
      } catch {
        // fallback to plain text if URL build fails
      }
    }
    return `INVOICE ${data.invoiceNumber}\nAmount: ₹${total.toFixed(2)}\nDate: ${data.date}\n${company.companyName || ''}`;
  })();

  const safeQrValue = qrValue && String(qrValue).trim() ? qrValue : `INVOICE ${data.invoiceNumber}\nAmount: ₹${total.toFixed(2)}`;

  return (
    <div
      className="bg-white shadow-2xl overflow-hidden relative mx-auto"
      style={{ width: '210mm', minWidth: '210mm', minHeight: '297mm' }}
    >
      <div ref={ref} className="p-4 sm:p-6 md:p-8 lg:p-12 bg-white relative" id="invoice-preview">
        
        {/* PAID Stamp */}
        {data.status === 'Paid' && (
          <div className="absolute top-1/3 left-1/2 transform -translate-x-1/2 -translate-y-1/2 border-4 border-red-600 text-red-600 text-6xl font-black px-4 py-2 opacity-50 rotate-[-15deg] pointer-events-none z-10">
            PAID
          </div>
        )}

        {/* Header */}
        <div className="flex justify-between items-start mb-12">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">INVOICE</h1>
            <p className="text-gray-500 text-sm">#{data.invoiceNumber}</p>
          </div>
          <div className="text-right">
            <h2 className="text-xl font-bold text-gray-800">{company.companyName}</h2>
            <p className="text-gray-600 text-sm">{company.founderName}</p>
            <p className="text-gray-600 text-sm">{company.address}</p>
            <p className="text-gray-600 text-sm">Mobile: {company.mobileNumber}</p>
            <p className="text-gray-600 text-sm">MSME: {company.msmeNumber}</p>
          </div>
        </div>

        {/* Client & Date Info */}
        <div className="flex justify-between mb-12 border-b border-gray-200 pb-8">
          <div>
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">Bill To</h3>
            <p className="text-lg font-bold text-gray-900">{data.clientName || 'Client Name'}</p>
            <p className="text-gray-600 max-w-xs">{data.clientAddress || 'Client Address'}</p>
          </div>
          <div className="text-right space-y-2">
            <div>
              <span className="text-sm font-semibold text-gray-500 uppercase tracking-wider mr-4">Date:</span>
              <span className="text-gray-900">{data.date}</span>
            </div>
            <div>
              <span className="text-sm font-semibold text-gray-500 uppercase tracking-wider mr-4">Due Date:</span>
              <span className="text-gray-900">{data.dueDate}</span>
            </div>
            {data.status === 'Paid' && (
              <div className="pt-2">
                <div>
                    <span className="text-sm font-semibold text-gray-500 uppercase tracking-wider mr-4">Status:</span>
                    <span className="text-green-600 font-bold uppercase">PAID</span>
                </div>
                 {data.paymentMethod && (
                    <div>
                        <span className="text-sm font-semibold text-gray-500 uppercase tracking-wider mr-4">Method:</span>
                        <span className="text-gray-900">{data.paymentMethod}</span>
                    </div>
                 )}
                 {data.paymentDate && (
                    <div>
                        <span className="text-sm font-semibold text-gray-500 uppercase tracking-wider mr-4">Paid On:</span>
                        <span className="text-gray-900">{data.paymentDate}</span>
                    </div>
                 )}
              </div>
            )}
          </div>
        </div>

        {/* Items Table */}
        <table className="w-full mb-4">
          <thead>
            <tr className="border-b-2 border-gray-800">
              <th className="text-left py-3 text-sm font-semibold text-gray-800 uppercase tracking-wider">Description</th>
              <th className="text-right py-3 text-sm font-semibold text-gray-800 uppercase tracking-wider">Qty</th>
              <th className="text-right py-3 text-sm font-semibold text-gray-800 uppercase tracking-wider">Price</th>
              <th className="text-right py-3 text-sm font-semibold text-gray-800 uppercase tracking-wider">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {data.items.map((item, index) => (
              <tr key={index}>
                <td className="py-4 text-gray-700">{item.description}</td>
                <td className="py-4 text-right text-gray-700">{item.quantity}</td>
                <td className="py-4 text-right text-gray-700">₹{item.price.toFixed(2)}</td>
                <td className="py-4 text-right font-medium text-gray-900">₹{(item.quantity * item.price).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* QR (left) + Totals (right) - same row, just below items */}
        <div className="flex justify-between items-start gap-6 mb-12">
          <div className="border border-gray-200 rounded-lg p-3 bg-gray-50/80 shrink-0">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
              {company.upiId && data.status !== 'Paid' ? 'Quick pay via UPI' : 'Invoice verification'}
            </p>
            <div className="flex gap-3 items-center">
              <div className="bg-white p-1.5 rounded border border-gray-200" style={{ width: 88, height: 88 }}>
                <QRCodeCanvas value={safeQrValue} size={88} level="M" style={{ width: 88, height: 88, display: 'block' }} />
              </div>
              <div className="text-xs text-gray-700 space-y-1 min-w-0">
                <p className="font-semibold text-gray-900">Amount: ₹{total.toFixed(2)}</p>
                {company.upiId && data.status !== 'Paid' && (
                  <p className="text-gray-600 break-all">UPI: {company.upiId}</p>
                )}
                <p className="text-gray-500">
                  {company.upiId && data.status !== 'Paid'
                    ? 'Scan with UPI app to pay'
                    : `Scan to verify #${data.invoiceNumber}`}
                </p>
              </div>
            </div>
          </div>
          <div className="w-64 shrink-0">
            <div className="flex justify-between py-2 border-b border-gray-200">
              <span className="text-gray-600">Subtotal</span>
              <span className="font-medium text-gray-900">₹{subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between py-2 border-b-2 border-gray-800 mt-2">
              <span className="text-lg font-bold text-gray-900">Total</span>
              <span className="text-lg font-bold text-gray-900">₹{total.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        {data.footerNote && (
          <div className="mt-auto pt-8 p-4 text-center text-gray-500 text-sm">
            {data.footerNote.split('\n').map((line, i) => (
              <p key={i} className={i > 0 ? 'mt-2' : ''}>{line}</p>
            ))}
          </div>
        )}
      </div>
    </div>
  );
});

InvoicePreview.displayName = 'InvoicePreview';

export default InvoicePreview;
