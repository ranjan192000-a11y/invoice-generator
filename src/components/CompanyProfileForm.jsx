import React from 'react';

const fields = [
  { key: 'companyName', label: 'Company Name' },
  { key: 'founderName', label: 'Founder / Contact Name' },
  { key: 'msmeNumber', label: 'MSME Number' },
  { key: 'address', label: 'Address' },
  { key: 'mobileNumber', label: 'Mobile Number' },
  { key: 'upiId', label: 'UPI ID (for payment QR)', placeholder: 'e.g. 6207464174@paytm' },
];

export default function CompanyProfileForm({ company, onChange }) {
  return (
    <div className="bg-white p-4 sm:p-6 rounded-xl shadow-lg border border-gray-100">
      <h2 className="text-lg sm:text-xl font-bold text-gray-800 mb-3 sm:mb-4">Your Business Profile</h2>
      <p className="text-xs sm:text-sm text-gray-500 mb-3 sm:mb-4">
        This info is used across all documents. Edit once, use everywhere.
      </p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {fields.map(({ key, label, placeholder }) => (
          <div key={key}>
            <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
            <input
              type="text"
              value={company[key] || ''}
              onChange={(e) => onChange({ [key]: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              placeholder={placeholder || label}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
