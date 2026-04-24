import React from 'react';
import { Plus, Trash2 } from 'lucide-react';

const InvoiceForm = ({ data, onChange, onItemChange, onAddItem, onRemoveItem }) => {
  return (
    <div className="bg-white p-4 sm:p-6 rounded-lg sm:rounded-xl shadow-lg space-y-6">
      <h2 className="text-xl sm:text-2xl font-bold text-gray-800 mb-4">Invoice Details</h2>

      {/* Transaction Status */}
      <div className="space-y-4 border-b pb-6">
        <h3 className="text-lg font-semibold text-gray-700">Transaction Status</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <select
              name="status"
              value={data.status}
              onChange={onChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="Unpaid">Unpaid (Invoice)</option>
              <option value="Paid">Paid (Receipt)</option>
            </select>
          </div>
          {data.status === 'Paid' && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Payment Method</label>
                <input
                  type="text"
                  name="paymentMethod"
                  value={data.paymentMethod}
                  onChange={onChange}
                  placeholder="e.g. UPI, Cash, Bank Transfer"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Payment Date</label>
                <input
                  type="date"
                  name="paymentDate"
                  value={data.paymentDate}
                  onChange={onChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </>
          )}
        </div>
      </div>

      {/* Client Details */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-700">Client Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Client Name</label>
            <input
              type="text"
              name="clientName"
              value={data.clientName}
              onChange={onChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="Enter client name"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Client Address</label>
            <input
              type="text"
              name="clientAddress"
              value={data.clientAddress}
              onChange={onChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="Enter client address"
            />
          </div>
        </div>
      </div>

      {/* Invoice Details */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-700">Invoice Info</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Invoice Number</label>
            <input
              type="text"
              name="invoiceNumber"
              value={data.invoiceNumber}
              onChange={onChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
            <input
              type="date"
              name="date"
              value={data.date}
              onChange={onChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
            <input
              type="date"
              name="dueDate"
              value={data.dueDate}
              onChange={onChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>
      </div>

      {/* Items */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-700">Items</h3>
        <div className="space-y-2">
          {data.items.map((item, index) => (
            <div key={index} className="flex flex-col md:flex-row gap-2 items-end border-b pb-4 md:border-b-0 md:pb-0">
              <div className="flex-grow">
                <label className="block text-xs font-medium text-gray-500 mb-1 md:hidden">Description</label>
                <input
                  type="text"
                  value={item.description}
                  onChange={(e) => onItemChange(index, 'description', e.target.value)}
                  placeholder="Item description"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div className="w-full md:w-24">
                <label className="block text-xs font-medium text-gray-500 mb-1 md:hidden">Qty</label>
                <input
                  type="number"
                  value={item.quantity}
                  onChange={(e) => onItemChange(index, 'quantity', parseInt(e.target.value) || 0)}
                  placeholder="Qty"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div className="w-full md:w-32">
                 <label className="block text-xs font-medium text-gray-500 mb-1 md:hidden">Price</label>
                <input
                  type="number"
                  value={item.price}
                  onChange={(e) => onItemChange(index, 'price', parseFloat(e.target.value) || 0)}
                  placeholder="Price"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div className="w-full md:w-32 pt-2 md:pt-0 text-right md:text-left font-semibold text-gray-700">
                ₹{(item.quantity * item.price).toFixed(2)}
              </div>
              <button
                onClick={() => onRemoveItem(index)}
                className="p-2 text-red-500 hover:text-red-700 transition-colors"
                title="Remove Item"
              >
                <Trash2 size={20} />
              </button>
            </div>
          ))}
        </div>
        <button
          onClick={onAddItem}
          className="mt-2 flex items-center gap-2 text-blue-600 hover:text-blue-800 font-medium transition-colors"
        >
          <Plus size={20} /> Add Item
        </button>
      </div>

      {/* Footer Note */}
      <div className="space-y-2 border-t pt-6">
        <h3 className="text-lg font-semibold text-gray-700">Footer Note</h3>
        <textarea
          name="footerNote"
          value={data.footerNote}
          onChange={onChange}
          rows={3}
          placeholder="e.g. Thank you for your business! Payment is due within 15 days."
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-y"
        />
        <p className="text-xs text-gray-400">This message will appear at the bottom of your invoice.</p>
      </div>
    </div>
  );
};

export default InvoiceForm;
