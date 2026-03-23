"use client";

export async function generatePDF(elementId: string): Promise<void> {
  const element = document.getElementById(elementId);
  if (!element) {
    throw new Error("Analysis element not found");
  }

  const html2canvas = (await import("html2canvas")).default;
  const { jsPDF } = await import("jspdf");

  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    logging: false,
    backgroundColor: "#F8FAFC",
  });

  const imgWidth = 210; // A4 width in mm
  const imgHeight = (canvas.height * imgWidth) / canvas.width;

  const pdf = new jsPDF("p", "mm", "a4");
  const imgData = canvas.toDataURL("image/png");

  // Add header
  pdf.setFontSize(16);
  pdf.setTextColor(30, 64, 175); // primary color
  pdf.text("FolioLens Portfolio Analysis", 14, 15);
  pdf.setFontSize(10);
  pdf.setTextColor(100, 116, 139); // text-secondary
  pdf.text(new Date().toLocaleDateString(), 14, 22);

  // Add chart image
  const yOffset = 28;
  if (imgHeight + yOffset > 297) {
    // Multi-page if content is tall
    let remainingHeight = imgHeight;
    let sourceY = 0;

    while (remainingHeight > 0) {
      const pageHeight = 297 - (sourceY === 0 ? yOffset : 10);
      const sliceHeight = Math.min(remainingHeight, pageHeight);

      if (sourceY > 0) pdf.addPage();

      pdf.addImage(
        imgData,
        "PNG",
        0,
        // Subsequent pages use negative y to offset into the correct image slice
        sourceY === 0 ? yOffset : 10 - sourceY,
        imgWidth,
        imgHeight,
        undefined,
        "FAST",
        0
      );

      sourceY += sliceHeight;
      remainingHeight -= sliceHeight;
    }
  } else {
    pdf.addImage(imgData, "PNG", 0, yOffset, imgWidth, imgHeight);
  }

  pdf.save(
    `FolioLens-Analysis-${new Date().toISOString().split("T")[0]}.pdf`
  );
}
