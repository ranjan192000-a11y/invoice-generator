import React, { useState, useRef } from 'react';
import { Download, Share2 } from 'lucide-react';
import html2pdf from 'html2pdf.js';
import html2canvas from 'html2canvas';
import { BusinessDataProvider, useBusinessData } from './context/BusinessDataContext';
import DocumentTypeSelector from './components/DocumentTypeSelector';
import CompanyProfileForm from './components/CompanyProfileForm';
import InvoiceForm from './components/InvoiceForm';
import InvoicePreview from './components/InvoicePreview';
import AgreementForm from './components/AgreementForm';
import AgreementPreview from './components/AgreementPreview';
import TimelineForm from './components/TimelineForm';
import TimelinePreview from './components/TimelinePreview';
import LeadSheetForm from './components/LeadSheetForm';
import LeadSheetPreview from './components/LeadSheetPreview';
import DocumentHistory from './components/DocumentHistory';
import QRCardForm from './components/QRCardForm';
import QRCardPreview from './components/QRCardPreview';

function DocumentWorkspace() {
  const { company, invoice, agreement, timeline, leadSheet, qrCard, updateCompany, updateInvoice, updateAgreement, updateTimeline, updateLeadSheet, updateQRCard } = useBusinessData();
  const [docType, setDocType] = useState('invoice');
  const [showProfile, setShowProfile] = useState(true);
  const [shareState, setShareState] = useState({ status: 'idle', message: '' }); // idle | loading | done | unsupported | error
  const previewRef = useRef();

  const handleInvoiceChange = (e) => {
    const { name, value } = e.target;
    updateInvoice({ [name]: value });
  };

  const handleInvoiceItemChange = (index, field, value) => {
    const newItems = [...invoice.items];
    newItems[index] = { ...newItems[index], [field]: value };
    updateInvoice({ items: newItems });
  };

  const addInvoiceItem = () => {
    updateInvoice({ items: [...invoice.items, { description: '', quantity: 1, price: 0 }] });
  };

  const removeInvoiceItem = (index) => {
    updateInvoice({ items: invoice.items.filter((_, i) => i !== index) });
  };

  const handleTimelineMilestoneChange = (index, field, value) => {
    const newMilestones = [...timeline.milestones];
    newMilestones[index] = { ...newMilestones[index], [field]: value };
    updateTimeline({ milestones: newMilestones });
  };

  const addTimelineMilestone = () => {
    updateTimeline({
      milestones: [...timeline.milestones, { phase: '', description: '', dueDate: '', status: 'Pending' }],
    });
  };

  const removeTimelineMilestone = (index) => {
    updateTimeline({ milestones: timeline.milestones.filter((_, i) => i !== index) });
  };

  const handleLeadChange = (index, field, value) => {
    const newLeads = [...(leadSheet.leads || [])];
    if (!newLeads[index]) return;
    newLeads[index] = { ...newLeads[index], [field]: value };
    updateLeadSheet({ leads: newLeads });
  };

  const addLead = (lead) => {
    updateLeadSheet({ leads: [...(leadSheet.leads || []), lead] });
  };

  const removeLead = (index) => {
    updateLeadSheet({ leads: leadSheet.leads.filter((_, i) => i !== index) });
  };

  const handleLoadFromHistory = (companySnapshot, dataSnapshot) => {
    if (companySnapshot) updateCompany(companySnapshot);
    switch (docType) {
      case 'invoice':
        if (dataSnapshot) updateInvoice(dataSnapshot);
        break;
      case 'agreement':
        if (dataSnapshot) updateAgreement(dataSnapshot);
        break;
      case 'timeline':
        if (dataSnapshot) updateTimeline(dataSnapshot);
        break;
      case 'leadsheet':
        if (dataSnapshot) updateLeadSheet(dataSnapshot);
        break;
      default:
        break;
    }
  };

  const getFilename = () => {
    switch (docType) {
      case 'invoice':
        return `Invoice-${invoice.invoiceNumber}.pdf`;
      case 'agreement':
        return `Agreement-${agreement.agreementNumber}.pdf`;
      case 'timeline':
        return `Timeline-${timeline.projectName || 'Project'}.pdf`;
      case 'leadsheet':
        return `Leads-Tracking-Sheet.pdf`;
      case 'qrcard':
        return `QR-Card-${qrCard.hostelName?.replace(/\s+/g, '-') || 'Business'}.png`;
      default:
        return 'document.pdf';
    }
  };

  const getElementSizeForPdf = () => {
    const element = previewRef.current;
    if (!element) return { width: undefined, height: undefined };
    // Use scrollWidth/scrollHeight so we capture the full document, not just the viewport.
    return {
      width: element.scrollWidth || element.offsetWidth,
      height: element.scrollHeight || element.offsetHeight,
    };
  };

  const handleDownloadFile = () => {
    const element = previewRef.current;
    if (!element) return;

    if (docType === 'qrcard') {
      // For QR Cards, download as a PNG image
      
      // Temporarily stash original styles to handle theme-specific text rendering issues
      const cardElement = element.querySelector('.qr-card');
      const h1Element = element.querySelector('.card-header h1');
      let originalBackground = '';
      let originalWebkitTextFillColor = '';
      
      if (h1Element && docType === 'qrcard') {
        originalBackground = h1Element.style.background;
        originalWebkitTextFillColor = h1Element.style.webkitTextFillColor;
        
        // Force removing the background gradient and clip for the snapshot
        h1Element.style.background = 'none';
        h1Element.style.webkitTextFillColor = 'initial';
        h1Element.style.color = '#333399'; // Fallback color
      }

      html2canvas(cardElement || element, {
        scale: 2, // High resolution
        useCORS: true,
        backgroundColor: null, // transparent base
      })
        .then((canvas) => {
          // Restore original styles
          if (h1Element) {
            h1Element.style.background = originalBackground;
            h1Element.style.webkitTextFillColor = originalWebkitTextFillColor;
            h1Element.style.color = '';
          }
          const link = document.createElement('a');
          link.download = getFilename();
          link.href = canvas.toDataURL('image/png');
          link.click();
        })
        .catch((err) => {
          // Restore original styles on error too
          if (h1Element) {
            h1Element.style.background = originalBackground;
            h1Element.style.webkitTextFillColor = originalWebkitTextFillColor;
            h1Element.style.color = '';
          }
          console.error("Error generating card image:", err);
          alert("Error generating the image. Please try again.");
        });

    } else {
      // For standard documents, download as PDF
      const { width } = getElementSizeForPdf();
      const opt = {
        margin: 0,
        filename: getFilename(),
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: {
          scale: 2,
          useCORS: true,
          width,
          windowWidth: width,
          scrollX: 0,
          scrollY: 0,
        },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
      };
      html2pdf().set(opt).from(element).save();
    }
  };

  const getPdfOptions = () => {
    const { width } = getElementSizeForPdf();
    return {
      margin: 0,
      filename: getFilename(),
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: {
        scale: 2,
        useCORS: true,
        width,
        windowWidth: width,
        scrollX: 0,
        scrollY: 0,
      },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
    };
  };

  const handleSharePDF = async () => {
    const element = previewRef.current;
    if (!element) return;

    const canShareFile = typeof navigator !== 'undefined' && navigator.share && navigator.canShare && navigator.canShare({ files: [] });
    if (!canShareFile) {
      setShareState({ status: 'unsupported', message: 'Sharing from this device is not supported. Use Download PDF instead.' });
      setTimeout(() => setShareState({ status: 'idle', message: '' }), 4000);
      return;
    }

    setShareState({ status: 'loading', message: 'Generating PDF…' });
    try {
      const opt = getPdfOptions();
      const blob = await html2pdf().set(opt).from(element).outputPdf('blob');
      const file = new File([blob], getFilename(), { type: 'application/pdf' });

      if (!navigator.canShare({ files: [file] })) {
        setShareState({ status: 'unsupported', message: 'Sharing PDF is not supported here. Use Download PDF.' });
        setTimeout(() => setShareState({ status: 'idle', message: '' }), 4000);
        return;
      }

      await navigator.share({
        title: getFilename().replace('.pdf', ''),
        text: `${docType === 'invoice' ? 'Invoice' : docType === 'agreement' ? 'Project Agreement' : docType === 'timeline' ? 'Project Timeline' : 'Lead Sheet'} from ${company.companyName || 'Business Document Generator'}`,
        files: [file],
      });
      setShareState({ status: 'done', message: 'Shared successfully!' });
      setTimeout(() => setShareState({ status: 'idle', message: '' }), 3000);
    } catch (err) {
      if (err.name === 'AbortError') {
        setShareState({ status: 'idle', message: '' });
        return;
      }
      setShareState({ status: 'error', message: err.message || 'Share failed. Try Download PDF.' });
      setTimeout(() => setShareState({ status: 'idle', message: '' }), 4000);
    }
  };

  const renderForm = () => {
    switch (docType) {
      case 'invoice':
        return (
          <InvoiceForm
            data={invoice}
            onChange={handleInvoiceChange}
            onItemChange={handleInvoiceItemChange}
            onAddItem={addInvoiceItem}
            onRemoveItem={removeInvoiceItem}
          />
        );
      case 'agreement':
        return <AgreementForm data={agreement} onChange={updateAgreement} />;
      case 'timeline':
        return (
          <TimelineForm
            data={timeline}
            onChange={updateTimeline}
            onMilestoneChange={handleTimelineMilestoneChange}
            onAddMilestone={addTimelineMilestone}
            onRemoveMilestone={removeTimelineMilestone}
          />
        );
      case 'leadsheet':
        return (
          <LeadSheetForm
            data={leadSheet}
            onLeadChange={handleLeadChange}
            onAddLead={addLead}
            onRemoveLead={removeLead}
          />
        );
      case 'qrcard':
        return <QRCardForm data={qrCard} onChange={updateQRCard} />;
      default:
        return null;
    }
  };

  const renderPreview = () => {
    switch (docType) {
      case 'invoice':
        return <InvoicePreview ref={previewRef} company={company} data={invoice} />;
      case 'agreement':
        return <AgreementPreview ref={previewRef} company={company} data={agreement} />;
      case 'timeline':
        return <TimelinePreview ref={previewRef} company={company} data={timeline} />;
      case 'leadsheet':
        return <LeadSheetPreview ref={previewRef} company={company} data={leadSheet} />;
      case 'qrcard':
        return <QRCardPreview ref={previewRef} company={company} data={qrCard} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col min-w-0">
      <header className="bg-white shadow-sm sticky top-0 z-10 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-3 sm:py-4">
          <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-3 sm:gap-4">
            <h1 className="text-base sm:text-xl font-bold text-gray-800 flex items-center gap-2 shrink-0">
              <span className="bg-emerald-600 text-white px-2 py-1 rounded-lg font-bold text-sm sm:text-base">BD</span>
              <span className="truncate">Business Document Generator</span>
            </h1>
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <button
                type="button"
                onClick={() => setShowProfile((s) => !s)}
                className="text-xs sm:text-sm font-medium text-gray-600 hover:text-emerald-600 transition-colors py-2 px-2 touch-ignore"
              >
                {showProfile ? 'Hide' : 'Edit'} profile
              </button>
              <button
                onClick={handleSharePDF}
                disabled={shareState.status === 'loading'}
                title="Share PDF"
                className="bg-slate-100 hover:bg-slate-200 text-gray-700 px-3 py-2 sm:px-4 rounded-lg flex items-center gap-1.5 sm:gap-2 font-medium text-sm transition-colors border border-gray-200 disabled:opacity-60 disabled:cursor-not-allowed touch-ignore"
              >
                <Share2 size={18} className="sm:w-5 sm:h-5 shrink-0" />
                <span className="hidden sm:inline">{shareState.status === 'loading' ? 'Preparing…' : 'Share PDF'}</span>
              </button>
              <button
                onClick={handleDownloadFile}
                title={docType === 'qrcard' ? 'Download Image' : 'Download PDF'}
                className="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-2 sm:px-4 rounded-lg flex items-center gap-1.5 sm:gap-2 font-medium text-sm transition-colors shadow-sm touch-ignore"
              >
                <Download size={18} className="sm:w-5 sm:h-5 shrink-0" />
                <span className="hidden sm:inline">{docType === 'qrcard' ? 'Download Image' : 'Download PDF'}</span>
              </button>
            </div>
          </div>
          {shareState.message && (
            <p className={`mt-2 text-xs sm:text-sm ${shareState.status === 'error' || shareState.status === 'unsupported' ? 'text-amber-700' : shareState.status === 'done' ? 'text-emerald-700' : 'text-gray-600'}`}>
              {shareState.message}
            </p>
          )}
          <div className="mt-3 sm:mt-4">
            <p className="text-xs sm:text-sm text-gray-500 mb-2">Choose document type</p>
            <DocumentTypeSelector current={docType} onChange={setDocType} />
          </div>
        </div>
      </header>

      <main className="flex-grow p-3 sm:p-4 md:p-8 min-w-0">
        <div className="max-w-7xl mx-auto space-y-4 sm:space-y-6">
          {showProfile && (
            <CompanyProfileForm company={company} onChange={updateCompany} />
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 lg:gap-8">
            <div className="space-y-4 sm:space-y-6 min-w-0">
              <h2 className="text-base sm:text-lg font-semibold text-gray-700">
                {docType === 'invoice' && 'Invoice details'}
                {docType === 'agreement' && 'Agreement details'}
                {docType === 'timeline' && 'Timeline details'}
                {docType === 'leadsheet' && 'Lead sheet details'}
                {docType === 'qrcard' && 'QR Card details'}
              </h2>
              <DocumentHistory
                docType={docType}
                company={company}
                invoice={invoice}
                agreement={agreement}
                timeline={timeline}
                leadSheet={leadSheet}
                onLoad={handleLoadFromHistory}
              />
              {renderForm()}
            </div>

            <div className="lg:sticky lg:top-40 h-fit min-w-0">
              <p className="text-xs sm:text-sm text-gray-500 mb-2">Preview</p>
              <div className="overflow-auto overflow-x-auto -mx-3 sm:mx-0 max-h-[70vh] sm:max-h-none">
                <div className="inline-block transform scale-[0.65] sm:scale-75 md:scale-90 lg:scale-100 origin-top-left transition-transform p-1">
                  {renderPreview()}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function App() {
  return (
    <BusinessDataProvider>
      <DocumentWorkspace />
    </BusinessDataProvider>
  );
}

export default App;
