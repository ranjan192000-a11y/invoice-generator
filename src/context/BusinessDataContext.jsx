import React, { createContext, useContext, useState } from 'react';

const defaultCompany = {
  companyName: 'inook.in',
  founderName: 'Ankit Raj',
  msmeNumber: 'UDYAM-PB-11-0045976',
  address: 'Lovely Professional University',
  mobileNumber: '6207464174',
  upiId: '', // e.g. 6207464174@paytm or name@bank — for QR payment link
};

const defaultInvoice = {
  clientName: '',
  clientAddress: '',
  invoiceNumber: 'INV-001',
  date: new Date().toISOString().split('T')[0],
  dueDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  status: 'Unpaid',
  paymentMethod: '',
  paymentDate: new Date().toISOString().split('T')[0],
  items: [{ description: 'Web Development Services', quantity: 1, price: 5000 }],
  discountType: 'percentage', // 'percentage' or 'fixed'
  discountValue: 0,
  footerNote: 'Thank you for your business!\nPayment is due within 15 days.',
};

const defaultAgreement = {
  clientName: '',
  clientAddress: '',
  projectName: '',
  agreementNumber: 'AGR-001',
  date: new Date().toISOString().split('T')[0],
  scope: '',
  deliverables: '',
  startDate: '',
  endDate: '',
  paymentTerms: '',
  specialTerms: '',
};

const defaultTimeline = {
  clientName: '',
  clientAddress: '',
  projectName: '',
  startDate: '',
  endDate: '',
  milestones: [
    { phase: 'Kickoff', description: 'Project kickoff and requirements', dueDate: '', status: 'Pending' },
    { phase: 'Development', description: 'Core development', dueDate: '', status: 'Pending' },
    { phase: 'Review', description: 'Review and feedback', dueDate: '', status: 'Pending' },
    { phase: 'Delivery', description: 'Final delivery', dueDate: '', status: 'Pending' },
  ],
};

const defaultLeadSheet = {
  leads: [
    { name: '', phone: '', address: '', status: '', contactDate: '', notes: '' },
    { name: '', phone: '', address: '', status: '', contactDate: '', notes: '' },
  ],
};

const defaultQRCard = {
  hostelName: 'Vishalakshi Residency',
  purpose: 'Scan to Pay / Connect',
  theme: 'theme-default',
  qrImage: null, // base64 data url
  qrMessage: 'Fast & secure. Connect with us instantly.',
};

const BusinessDataContext = createContext(null);

export function BusinessDataProvider({ children }) {
  const [company, setCompany] = useState(defaultCompany);
  const [invoice, setInvoice] = useState(defaultInvoice);
  const [agreement, setAgreement] = useState(defaultAgreement);
  const [timeline, setTimeline] = useState(defaultTimeline);
  const [leadSheet, setLeadSheet] = useState(defaultLeadSheet);
  const [qrCard, setQRCard] = useState(defaultQRCard);

  const updateCompany = (updates) => setCompany((prev) => ({ ...prev, ...updates }));
  const updateInvoice = (updates) => setInvoice((prev) => ({ ...prev, ...updates }));
  const updateAgreement = (updates) => setAgreement((prev) => ({ ...prev, ...updates }));
  const updateTimeline = (updates) => setTimeline((prev) => ({ ...prev, ...updates }));
  const updateLeadSheet = (updates) => setLeadSheet((prev) => ({ ...prev, ...updates }));
  const updateQRCard = (updates) => setQRCard((prev) => ({ ...prev, ...updates }));

  const value = {
    company,
    invoice,
    agreement,
    timeline,
    leadSheet,
    qrCard,
    updateCompany,
    updateInvoice,
    updateAgreement,
    updateTimeline,
    updateLeadSheet,
    updateQRCard,
  };

  return (
    <BusinessDataContext.Provider value={value}>
      {children}
    </BusinessDataContext.Provider>
  );
}

export function useBusinessData() {
  const ctx = useContext(BusinessDataContext);
  if (!ctx) throw new Error('useBusinessData must be used within BusinessDataProvider');
  return ctx;
}
