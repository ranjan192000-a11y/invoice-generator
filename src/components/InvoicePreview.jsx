import React, { forwardRef, useEffect, useState } from 'react';
import QRCode from 'qrcode'; // Import default export from 'qrcode' library

const InvoicePreview = forwardRef(({ data }, ref) => {
  const subtotal = data.items.reduce((sum, item) => sum + (item.quantity * item.price), 0);
  const total = subtotal; // Can add tax logic here later
  const [qrCodeUrl, setQrCodeUrl] = useState('');

  useEffect(() => {
    if (data.invoiceType === 'Postpaid' && data.upiId) {
      const upiUrl = `upi://pay?pa=${data.upiId}&pn=${encodeURIComponent(data.companyName)}&am=${total.toFixed(2)}&cu=INR`;
      QRCode.toDataURL(upiUrl, { 
        width: 128,
        margin: 1, 
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        }
      }, (err, url) => {
        if (!err) {
          setQrCodeUrl(url);
        }
      });
    } else {
      setQrCodeUrl('');
    }
  }, [data.invoiceType, data.upiId, data.companyName, total]);

  return (
    <div className="w-full max-w-[210mm] mx-auto bg-white shadow-2xl overflow-hidden" style={{ minHeight: '297mm' }}>
      <div ref={ref} className="p-8 md:p-12 bg-white" id="invoice-preview">
        {/* Header */}
        <div className="flex justify-between items-start mb-12">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">INVOICE</h1>
            <div className="flex items-center gap-3">
              <p className="text-gray-500 text-sm">#{data.invoiceNumber}</p>
              <span className={`px-2 py-0.5 rounded text-xs font-bold uppercase ${
                data.invoiceType === 'Prepaid' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'
              }`}>
                {data.invoiceType}
              </span>
            </div>
          </div>
          <div className="text-right">
            <h2 className="text-xl font-bold text-gray-800">{data.companyName}</h2>
            <p className="text-gray-600 text-sm">{data.founderName}</p>
            <p className="text-gray-600 text-sm">{data.address}</p>
            <p className="text-gray-600 text-sm">Mobile: {data.mobileNumber}</p>
            <p className="text-gray-600 text-sm">MSME: {data.msmeNumber}</p>
          </div>
        </div>

        {/* Client & Date Info */}
        <div className="flex justify-between mb-12 border-b border-gray-200 pb-8">
          <div>
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">Bill To</h3>
            <p className="text-lg font-bold text-gray-900">{data.clientName || 'Client Name'}</p>
            <p className="text-gray-600 max-w-xs">{data.clientAddress || 'Client Address'}</p>
          </div>
          <div className="text-right">
            <div className="mb-2">
              <span className="text-sm font-semibold text-gray-500 uppercase tracking-wider mr-4">Date:</span>
              <span className="text-gray-900">{data.date}</span>
            </div>
            <div>
              <span className="text-sm font-semibold text-gray-500 uppercase tracking-wider mr-4">Due Date:</span>
              <span className="text-gray-900">{data.dueDate}</span>
            </div>
          </div>
        </div>

        {/* Items Table */}
        <table className="w-full mb-12">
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

        {/* Totals */}
        <div className="flex justify-end mb-12">
          <div className="w-64">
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
        {/* Additional Info & Signature */}
        <div className="grid grid-cols-2 gap-8 mb-8 border-t border-gray-200 pt-8" style={{ pageBreakInside: 'avoid' }}>
          <div className="text-left">
            <div className="flex justify-between items-start gap-12 mb-8 bg-gray-50/50 p-6 rounded-lg border border-gray-100">
              <div className="flex-1">
                <h4 className="font-semibold text-gray-500 text-xs uppercase tracking-wider mb-3">Bank Details</h4>
                <div className="text-gray-900 text-sm leading-relaxed whitespace-pre-line font-medium border-l-2 border-blue-500 pl-4">
                  {data.paymentMethod}
                </div>
              </div>

              {data.invoiceType === 'Postpaid' && data.upiId && qrCodeUrl && (
                <div className="flex-none">
                  <h4 className="font-semibold text-gray-500 text-xs uppercase tracking-wider mb-3 text-center">Scan & Pay</h4>
                  <div className="bg-white p-2 rounded-lg border border-gray-200 shadow-sm block w-fit">
                    <img src={qrCodeUrl} alt="UPI QR Code" style={{ width: '100%', height: 'auto', maxWidth: '96px', display: 'block' }} />
                  </div>
                  <p className="text-gray-500 text-[10px] mt-2 text-center font-mono">{data.upiId}</p>
                </div>
              )}
            </div>
            
            {data.notes && (
              <div className="mb-6">
                <h4 className="font-bold text-gray-800 mb-2">Notes</h4>
                <p className="text-gray-600 text-sm whitespace-pre-line">{data.notes}</p>
              </div>
            )}
            
            {data.terms && (
              <div>
                <h4 className="font-bold text-gray-800 mb-2">Terms & Conditions</h4>
                <p className="text-gray-600 text-sm whitespace-pre-line">{data.terms}</p>
              </div>
            )}
          </div>
          
          <div className="flex flex-col justify-end items-end">
            <div className="text-center">
              <div className="mb-2 text-xl font-medium text-gray-800 italic capitalize" style={{ fontFamily: '"Great Vibes", cursive' }}>
                {data.signatory}
              </div>
              <div className="border-t border-gray-800 w-48 pt-2">
                <p className="text-sm font-semibold text-gray-800">Authorized Signatory</p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-auto pt-4 text-center text-gray-500 text-xs border-t border-gray-100">
          <p>This is a computer-generated invoice and requires no signature.</p>
        </div>
      </div>
    </div>
  );
});

InvoicePreview.displayName = 'InvoicePreview';

export default InvoicePreview;
