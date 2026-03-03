import React, { forwardRef } from 'react';

const statusColors = {
  Pending: 'bg-gray-200 text-gray-700',
  'In Progress': 'bg-amber-100 text-amber-800',
  Review: 'bg-blue-100 text-blue-800',
  Done: 'bg-emerald-100 text-emerald-800',
};

const TimelinePreview = forwardRef(({ company, data }, ref) => {
  return (
    <div
      className="mx-auto bg-white shadow-2xl overflow-hidden"
      style={{ width: '210mm', minWidth: '210mm', minHeight: '297mm' }}
    >
      <div ref={ref} className="p-4 sm:p-6 md:p-8 lg:p-12 bg-white">
        <div className="flex justify-between items-start mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">PROJECT TIMELINE</h1>
            <p className="text-gray-600 font-medium">{data.projectName || 'Project Name'}</p>
          </div>
          <div className="text-right text-sm">
            <p className="font-semibold text-gray-800">{company.companyName}</p>
            <p className="text-gray-600">{company.founderName}</p>
            <p className="text-gray-600">{company.mobileNumber}</p>
          </div>
        </div>

        <div className="border-b border-gray-200 pb-4 mb-6">
          <div className="flex flex-wrap gap-6 text-sm">
            <div>
              <span className="text-gray-500">Client:</span>{' '}
              <span className="font-medium text-gray-800">{data.clientName || '—'}</span>
            </div>
            {data.clientAddress && (
              <div>
                <span className="text-gray-500">Address:</span>{' '}
                <span className="text-gray-700">{data.clientAddress}</span>
              </div>
            )}
            {(data.startDate || data.endDate) && (
              <div>
                <span className="text-gray-500">Period:</span>{' '}
                <span className="text-gray-800">{data.startDate || '—'} to {data.endDate || '—'}</span>
              </div>
            )}
          </div>
        </div>

        <table className="w-full">
          <thead>
            <tr className="border-b-2 border-gray-800">
              <th className="text-left py-3 text-xs font-semibold text-gray-800 uppercase">Phase</th>
              <th className="text-left py-3 text-xs font-semibold text-gray-800 uppercase">Description</th>
              <th className="text-right py-3 text-xs font-semibold text-gray-800 uppercase">Due Date</th>
              <th className="text-right py-3 text-xs font-semibold text-gray-800 uppercase">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {(data.milestones || []).map((m, i) => (
              <tr key={i}>
                <td className="py-3 font-medium text-gray-900">{m.phase || '—'}</td>
                <td className="py-3 text-gray-700">{m.description || '—'}</td>
                <td className="py-3 text-right text-gray-700">{m.dueDate || '—'}</td>
                <td className="py-3 text-right">
                  <span
                    className={`inline-block px-2 py-1 rounded text-xs font-medium ${
                      statusColors[m.status] || statusColors.Pending
                    }`}
                  >
                    {m.status || 'Pending'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-12 pt-6 border-t border-gray-200 text-center text-gray-500 text-sm">
          <p>This timeline is indicative and may be updated by mutual agreement.</p>
          <p className="mt-1">{company.companyName} • {company.founderName}</p>
        </div>
      </div>
    </div>
  );
});

TimelinePreview.displayName = 'TimelinePreview';
export default TimelinePreview;
