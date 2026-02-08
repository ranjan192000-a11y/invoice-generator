import React, { forwardRef } from 'react';

const InvoicePreview = forwardRef(({ data }, ref) => {
  const subtotal = data.items.reduce((sum, item) => sum + (item.quantity * item.price), 0);
  const total = subtotal; // Can add tax logic here later

  return (
    <div className="w-full max-w-[210mm] mx-auto bg-white shadow-2xl overflow-hidden" style={{ minHeight: '297mm' }}>
      <div ref={ref} className="p-8 md:p-12 bg-white" id="invoice-preview">
        {/* Header */}
        <div className="flex justify-between items-start mb-12">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">INVOICE</h1>
            <p className="text-gray-500 text-sm">#{data.invoiceNumber}</p>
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
        <div className="mt-auto pt-8 border-t border-gray-200 text-center text-gray-500 text-sm">
          <p>Thank you for your business!</p>
          <p className="mt-2">Payment is due within 15 days.</p>
        </div>
      </div>
    </div>
  );
});

InvoicePreview.displayName = 'InvoicePreview';

export default InvoicePreview;
