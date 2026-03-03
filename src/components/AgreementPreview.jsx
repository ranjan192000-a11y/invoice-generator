import React, { forwardRef } from 'react';

const AgreementPreview = forwardRef(({ company, data }, ref) => {
  return (
    <div
      className="mx-auto bg-white shadow-2xl overflow-hidden"
      style={{ width: '210mm', minWidth: '210mm', minHeight: '297mm' }}
    >
      <div ref={ref} className="p-4 sm:p-6 md:p-8 lg:p-12 bg-white">
        <div className="flex justify-between items-start mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">PROJECT AGREEMENT</h1>
            <p className="text-gray-500 text-sm">#{data.agreementNumber || 'AGR-001'}</p>
          </div>
          <div className="text-right text-sm">
            <p className="font-semibold text-gray-800">{company.companyName}</p>
            <p className="text-gray-600">{company.founderName}</p>
            <p className="text-gray-600">{company.address}</p>
            <p className="text-gray-600">Mobile: {company.mobileNumber}</p>
          </div>
        </div>

        <div className="border-b border-gray-200 pb-6 mb-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Client</p>
              <p className="font-bold text-gray-900">{data.clientName || 'Client Name'}</p>
              <p className="text-gray-600 text-sm">{data.clientAddress || 'Client Address'}</p>
            </div>
            <div className="text-right">
              <p className="text-xs font-semibold text-gray-500 uppercase">Date</p>
              <p className="text-gray-900">{data.date}</p>
              <p className="text-xs font-semibold text-gray-500 uppercase mt-2">Project</p>
              <p className="text-gray-900">{data.projectName || 'Project Name'}</p>
            </div>
          </div>
        </div>

        <div className="mb-6">
          <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wider mb-2">Term</h3>
          <p className="text-gray-700">
            {data.startDate && data.endDate
              ? `${data.startDate} to ${data.endDate}`
              : 'Start and end dates to be specified.'}
          </p>
        </div>

        <div className="mb-6">
          <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wider mb-2">Scope of Work</h3>
          <p className="text-gray-700 whitespace-pre-wrap">{data.scope || '—'}</p>
        </div>

        <div className="mb-6">
          <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wider mb-2">Deliverables</h3>
          <p className="text-gray-700 whitespace-pre-wrap">{data.deliverables || '—'}</p>
        </div>

        <div className="mb-6">
          <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wider mb-2">Payment Terms</h3>
          <p className="text-gray-700 whitespace-pre-wrap">{data.paymentTerms || '—'}</p>
        </div>

        {data.specialTerms && (
          <div className="mb-8">
            <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wider mb-2">Special Terms</h3>
            <p className="text-gray-700 whitespace-pre-wrap">{data.specialTerms}</p>
          </div>
        )}

        <div className="mt-12 pt-8 border-t border-gray-200 flex justify-between items-end">
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase">Client Signature</p>
            <p className="text-gray-400 mt-6">_________________________</p>
          </div>
          <div className="text-right">
            <p className="text-xs font-semibold text-gray-500 uppercase">Service Provider</p>
            <p className="font-semibold text-gray-800">{company.founderName}</p>
            <p className="text-gray-500 text-sm">{company.companyName}</p>
          </div>
        </div>
      </div>
    </div>
  );
});

AgreementPreview.displayName = 'AgreementPreview';
export default AgreementPreview;
