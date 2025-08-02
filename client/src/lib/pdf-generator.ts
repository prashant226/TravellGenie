import jsPDF from 'jspdf';

export async function generatePDF(itinerary: any, plan: string) {
  const doc = new jsPDF({ unit: 'pt', format: 'letter' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  let y = 60;
  const margin = 40;
  const lineHeight = 14;

  // Header
  doc.setFillColor(59, 130, 246);
  doc.rect(0, 0, pageWidth, 60, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.setTextColor(255);
  doc.text('TravelGenie - Your AI Travel Itinerary', pageWidth / 2, 40, { align: 'center' });

  // Trip Summary Box
  y += 10;
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(229, 231, 235);
  doc.rect(margin, y, pageWidth - 2 * margin, 80, 'FD');

  // Summary Text
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(12);
  doc.setTextColor(0);
  const summary = [
    Title: ${itinerary.generatedItinerary?.title || 'Travel Itinerary'},
    From: ${itinerary.currentLocation || 'Unknown'},
    Duration: ${itinerary.generatedItinerary?.totalDays || itinerary.duration || 'Unknown'} days,
    People: ${itinerary.peopleCount || 'Unknown'},
    Budget: INR ${itinerary.generatedItinerary?.estimatedBudget || itinerary.budget || 'Unknown'}
  ];
  summary.forEach((line, i) => {
    doc.text(line, margin + 10, y + lineHeight * (i + 1));
  });
  y += 100;

  // Interests
  if (itinerary.interests?.length) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.text('Selected Interests:', margin, y);
    y += lineHeight;
    doc.setFont('helvetica', 'normal');
    const interestsText = itinerary.interests.join(', ');
    const lines = doc.splitTextToSize(interestsText, pageWidth - 2 * margin);
    doc.text(lines, margin, y);
    y += lines.length * lineHeight + 10;
  }

  // Days Loop
  const days = itinerary.generatedItinerary?.days || [];
  days.forEach(day => {
    if (y > pageHeight - 100) {
      doc.addPage();
      y = margin;
    }
    // Day Header
    doc.setFillColor(34, 197, 94);
    doc.rect(margin, y - 12, pageWidth - 2 * margin, 24, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.setTextColor(255);
    doc.text(Day ${day.day}: ${day.title || 'Untitled'}, margin + 5, y + 4);
    y += 30;

    // Description
    if (day.description) {
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(12);
      doc.setTextColor(75, 85, 99);
      const desc = doc.splitTextToSize(day.description, pageWidth - 2 * margin);
      doc.text(desc, margin, y);
      y += desc.length * lineHeight + 8;
    }

    // Total Distance
    if (day.totalDistance) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.setTextColor(0);
      doc.text(Total Distance: ${day.totalDistance}, margin, y);
      y += lineHeight + 5;
    }

    // Activities
    (day.activities || []).forEach((act, idx) => {
      if (y > pageHeight - 80) {
        doc.addPage();
        y = margin;
      }
      // Time badge
      doc.setFillColor(239, 246, 255);
      doc.setDrawColor(147, 197, 253);
      doc.rect(margin + 5, y - 10, 70, 16, 'FD');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(29, 78, 216);
      doc.text(act.time || 'N/A', margin + 8, y + 2);

      // Name
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.setTextColor(0);
      doc.text(act.name || 'Activity', margin + 90, y + 2);
      y += 20;

      // Details
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      if (act.description) {
        const adesc = doc.splitTextToSize(act.description, pageWidth - margin * 2);
        doc.text(adesc, margin + 10, y);
        y += adesc.length * lineHeight;
      }
      if (act.location) {
        doc.setFont('helvetica', 'bold');
        doc.text(Location: ${act.location}, margin + 10, y);
        y += lineHeight;
      }
      if (act.duration) {
        doc.text(Duration: ${act.duration}, margin + 10, y);
        y += lineHeight;
      }
      if (act.cost) {
        doc.text(Cost: ${act.cost}, margin + 10, y);
        y += lineHeight;
      }

      // Separator
      if (idx < (day.activities || []).length - 1) {
        doc.setDrawColor(229, 231, 235);
        doc.line(margin + 5, y + 5, pageWidth - margin - 5, y + 5);
        y += 12;
      } else {
        y += 8;
      }
    });
    y += 20;
  });

  // Plan Extras & Footer
  if (plan === 'standard' || plan === 'premium') {
    if (y > pageHeight - 80) { doc.addPage(); y = margin; }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.text('Additional Information', margin, y);
    y += lineHeight;
    doc.setFont('helvetica', 'normal');
    const extras = [
      'Detailed maps and directions included',
      'Contact info for all locations',
      'Distance calculations between points'
    ];
    if (plan === 'premium') extras.push('Direct booking links', 'Weather info & local tips', '24/7 support');
    extras.forEach(item => {
      doc.text(- ${item}, margin + 10, y);
      y += lineHeight;
    });
  }
  // Page numbers & save
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(128);
    doc.text(Page ${i} of ${pageCount}, pageWidth - margin - 50, pageHeight - 30);
  }
  const fname = TravelGenie_${(itinerary.currentLocation||'').replace(/[^\w]/g,'_')}_${itinerary.generatedItinerary?.totalDays||1}Days.pdf;
  doc.save(fname);
}