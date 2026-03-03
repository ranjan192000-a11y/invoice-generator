document.addEventListener("DOMContentLoaded", () => {
  // Elements
  const hostelNameInput = document.getElementById("hostelName");
  const cardTitle = document.getElementById("cardTitle");

  const qrUpload = document.getElementById("qrUpload");
  const uploadArea = document.getElementById("uploadArea");
  const qrDisplay = document.getElementById("qrDisplay");

  const themeSelect = document.getElementById("themeSelect");
  const purposeSelect = document.getElementById("purposeSelect");
  const qrCard = document.getElementById("qrCard");
  const cardSubtitle = document.getElementById("cardSubtitle");
  const cardMessage = document.getElementById("cardMessage");

  const downloadBtn = document.getElementById("downloadBtn");

  const purposeMessages = {
    "Scan to Pay / Connect": "Fast & secure. Connect with us instantly.",
    "Scan for Google Review": "We'd love to hear about your experience! Please leave a review.",
    "Scan to follow on Instagram": "Follow our journey and stay updated with our latest stories!",
    "Scan to chat on WhatsApp": "Got questions? We're just a message away!"
  };

  // 1. Live Text Update
  hostelNameInput.addEventListener("input", (e) => {
    const val = e.target.value.trim();
    cardTitle.textContent = val ? val : "Hostel Name Here";
  });

  // 2. Theme Switching
  themeSelect.addEventListener("change", (e) => {
    // Remove existing theme classes
    qrCard.className = "qr-card";
    // Add new theme class
    qrCard.classList.add(e.target.value);
  });

  // 2b. Purpose Switching
  purposeSelect.addEventListener("change", (e) => {
    cardSubtitle.textContent = e.target.value;
    cardMessage.textContent = purposeMessages[e.target.value] || "";
  });

  // 3. Image Upload Handling (Click to upload)
  uploadArea.addEventListener("click", () => {
    qrUpload.click();
  });

  qrUpload.addEventListener("change", (e) => {
    if (e.target.files && e.target.files[0]) {
      handleImageFile(e.target.files[0]);
    }
  });

  // 4. Drag and Drop Handling
  uploadArea.addEventListener("dragover", (e) => {
    e.preventDefault();
    uploadArea.classList.add("dragover");
  });

  uploadArea.addEventListener("dragleave", () => {
    uploadArea.classList.remove("dragover");
  });

  uploadArea.addEventListener("drop", (e) => {
    e.preventDefault();
    uploadArea.classList.remove("dragover");
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleImageFile(e.dataTransfer.files[0]);
    }
  });

  // 5. Paste Image Handling
  document.addEventListener("paste", (e) => {
    const items = (e.clipboardData || e.originalEvent.clipboardData).items;
    for (let item of items) {
      if (item.type.indexOf("image") === 0) {
        const blob = item.getAsFile();
        handleImageFile(blob);
      }
    }
  });

  function handleImageFile(file) {
    if (!file.type.match("image.*")) {
      alert("Please select or paste an image file.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const imgHtml = `<img src="${e.target.result}" alt="QR Code" />`;
      qrDisplay.innerHTML = imgHtml;
      qrDisplay.style.border = "none"; // remove dashed border once image is loaded
    };
    reader.readAsDataURL(file);
  }

  // 6. Download Card Handling
  downloadBtn.addEventListener("click", () => {
    // Change button state
    const originalText = downloadBtn.innerHTML;
    downloadBtn.innerHTML = "Generating...";
    downloadBtn.disabled = true;

    // Add downloading class to strip unsupported CSS effects
    qrCard.classList.add("downloading");

    // html2canvas config
    html2canvas(qrCard, {
      scale: 2, // High resolution
      useCORS: true,
      backgroundColor: null, // transparent so we just get the card base background
    })
      .then((canvas) => {
        qrCard.classList.remove("downloading");
        
        // Create download link
        const link = document.createElement("a");
        const fileName = hostelNameInput.value.trim()
          ? `${hostelNameInput.value.replace(/[^a-z0-9]/gi, "_").toLowerCase()}_qr.png`
          : "hostel_qr_card.png";

        link.download = fileName;
        link.href = canvas.toDataURL("image/png");
        link.click();

        // Restore button state
        downloadBtn.innerHTML = originalText;
        downloadBtn.disabled = false;
      })
      .catch((err) => {
        qrCard.classList.remove("downloading");
        console.error("Error generating card:", err);
        alert("Error generating the image. Please try again.");
        downloadBtn.innerHTML = originalText;
        downloadBtn.disabled = false;
      });
  });
});
