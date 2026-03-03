import React from 'react';
import { FileText, FileSignature, Calendar, Users, QrCode } from 'lucide-react';

const docTypes = [
  { id: 'invoice', label: 'Invoice / Receipt', icon: FileText },
  { id: 'agreement', label: 'Project Agreement', icon: FileSignature },
  { id: 'timeline', label: 'Project Timeline', icon: Calendar },
  { id: 'leadsheet', label: 'Lead Sheet', icon: Users },
  { id: 'qrcard', label: 'QR Code Card', icon: QrCode },
];

export default function DocumentTypeSelector({ current, onChange }) {
  return (
    <div className="flex flex-wrap gap-2">
      {docTypes.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          type="button"
          onClick={() => onChange(id)}
          className={`flex items-center gap-1.5 sm:gap-2 px-3 py-2 sm:px-4 sm:py-2.5 rounded-lg font-medium text-sm sm:text-base transition-all touch-ignore ${
            current === id
              ? 'bg-emerald-600 text-white shadow-md'
              : 'bg-white text-gray-700 border border-gray-200 hover:border-emerald-400 hover:bg-emerald-50'
          }`}
        >
          <Icon size={18} className="sm:w-5 sm:h-5 shrink-0" />
          {label}
        </button>
      ))}
    </div>
  );
}
