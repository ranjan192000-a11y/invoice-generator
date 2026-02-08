import React, { useState, useRef } from "react";
import { Download, Printer } from "lucide-react";
import html2pdf from "html2pdf.js";
import InvoiceForm from "./components/InvoiceForm";
import InvoicePreview from "./components/InvoicePreview";

function App() {
  const [invoiceData, setInvoiceData] = useState({
    companyName: "inook.in",
    founderName: "Ankit Raj",
    msmeNumber: "UDYAM-PB-11-0045976",
    address: "Lovely Professional University",
    mobileNumber: "6207464174",
    clientName: "",
    clientAddress: "",
    invoiceNumber: "INV-001",
    date: new Date().toISOString().split("T")[0],
    dueDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000)
      .toISOString()
      .split("T")[0],
    items: [
      { description: "Web Development Services", quantity: 1, price: 5000 },
    ],
    paymentMethod:
      "Bank Name: HDFC Bank\nAccount No: 1234567890\nIFSC: HDFC0001234",
    invoiceType: "Postpaid",
    notes: "Thank you for your business!",
    terms: "Please pay within 15 days of receiving this invoice.",
    signatory: "Ankit Raj",
  });

  const invoiceRef = useRef();

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setInvoiceData({ ...invoiceData, [name]: value });
  };

  const handleItemChange = (index, field, value) => {
    const newItems = [...invoiceData.items];
    newItems[index][field] = value;
    setInvoiceData({ ...invoiceData, items: newItems });
  };

  const addItem = () => {
    setInvoiceData({
      ...invoiceData,
      items: [...invoiceData.items, { description: "", quantity: 1, price: 0 }],
    });
  };

  const removeItem = (index) => {
    const newItems = invoiceData.items.filter((_, i) => i !== index);
    setInvoiceData({ ...invoiceData, items: newItems });
  };

  const handleDownloadPDF = () => {
    const element = invoiceRef.current;
    const opt = {
      margin: [10, 10, 10, 10], // Margin in mm (top, left, bottom, right)
      filename: `Invoice-${invoiceData.invoiceNumber}.pdf`,
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: { 
        scale: 2, 
        useCORS: true, 
        letterRendering: true,
        scrollY: 0,
        windowWidth: 800, // Force desktop width
      },
      jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
      pagebreak: { mode: ['avoid-all', 'css', 'legacy'] },
    };

    html2pdf().set(opt).from(element).save();
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <h1 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            <span className="bg-blue-600 text-white p-1 rounded">IG</span>{" "}
            Invoice Generator
          </h1>
          <button
            onClick={handleDownloadPDF}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 font-medium transition-colors shadow-sm"
          >
            <Download size={20} /> Download PDF
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow p-4 md:p-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Editor Side */}
          <div className="space-y-6">
            <InvoiceForm
              data={invoiceData}
              onChange={handleInputChange}
              onItemChange={handleItemChange}
              onAddItem={addItem}
              onRemoveItem={removeItem}
            />
          </div>

          {/* Preview Side */}
          <div className="lg:sticky lg:top-24 h-fit">
            <div className="mb-4 flex justify-between items-center lg:hidden">
              <h2 className="text-lg font-semibold text-gray-700">Preview</h2>
            </div>
            <div className="transform scale-90 origin-top-left lg:scale-100 transition-transform">
              <InvoicePreview data={invoiceData} ref={invoiceRef} />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
