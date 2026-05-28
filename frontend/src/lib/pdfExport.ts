import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

export async function exportToPDF(
  element: HTMLElement,
  filename = 'assessment.pdf'
): Promise<void> {
  /* Capture the element at 2x for crisp text */
  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    logging: false,
    backgroundColor: '#ffffff',
  });

  const imgData = canvas.toDataURL('image/png');
  const imgWidth = canvas.width;
  const imgHeight = canvas.height;

  /* A4 dimensions in mm */
  const pdfWidth = 210;
  const pdfHeight = 297;

  /* Scale image to fit A4 width */
  const ratio = pdfWidth / imgWidth;
  const scaledHeight = imgHeight * ratio;

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  /* Handle multi-page */
  let yOffset = 0;
  let remaining = scaledHeight;

  while (remaining > 0) {
    if (yOffset > 0) {
      pdf.addPage();
    }

    pdf.addImage(
      imgData,
      'PNG',
      0,
      -yOffset,
      pdfWidth,
      scaledHeight
    );

    yOffset += pdfHeight;
    remaining -= pdfHeight;
  }

  pdf.save(filename);
}
