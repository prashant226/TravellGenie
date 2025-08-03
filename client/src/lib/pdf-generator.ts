import jsPDF from 'jspdf';

export async function generatePDF(itinerary: any, plan: string) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  let yPosition = 20;

  // Header with colors
  doc.setFillColor(59, 130, 246); // Blue background
  doc.rect(0, 0, pageWidth, 40, 'F');

  // Title
  doc.setFontSize(24);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(255, 255, 255); // White text
  doc.text('TravelGenie - Your AI Travel Itinerary', pageWidth / 2, 25, { align: 'center' });

  // Reset text color and position
  doc.setTextColor(0, 0, 0);
  yPosition = 55;

  // Trip Summary Box
  doc.setFillColor(248, 250, 252); // Light gray background
  doc.rect(15, yPosition - 5, pageWidth - 30, 45, 'F');
  doc.setDrawColor(229, 231, 235);
  doc.rect(15, yPosition - 5, pageWidth - 30, 45, 'S');

  // Trip Details
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text(itinerary.generatedItinerary?.title || 'Travel Itinerary', 20, yPosition + 8);

  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  doc.text(`Starting from: ${itinerary.currentLocation || 'Unknown'}`, 20, yPosition + 18);
  doc.text(`Duration: ${itinerary.generatedItinerary?.totalDays || itinerary.duration || 'Unknown'} days`, 20, yPosition + 26);
  doc.text(`People: ${itinerary.peopleCount || 'Unknown'}`, 20, yPosition + 34);
  doc.text(`Budget: ${itinerary.generatedItinerary?.estimatedBudget || itinerary.budget || 'Unknown'}`, 20, yPosition + 42);

  yPosition += 65;

  // Interests section
  if (itinerary.interests?.length > 0) {
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Your Selected Interests:', 20, yPosition);
    yPosition += 12;

    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    const interestsText = itinerary.interests.join(', ');
    const interestLines = doc.splitTextToSize(interestsText, pageWidth - 40);
    doc.text(interestLines, 20, yPosition);
    yPosition += interestLines.length * 6 + 15;
  }

  // Days section
  const days = itinerary.generatedItinerary?.days || [];

  for (const day of days) {
    // Check if we need a new page
    if (yPosition > pageHeight - 80) {
      doc.addPage();
      yPosition = 20;
    }

    // Day Header with colored background
    doc.setFillColor(34, 197, 94); // Green background
    doc.rect(15, yPosition - 3, pageWidth - 30, 25, 'F');

    doc.setFontSize(20);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(255, 255, 255); // White text
    doc.text(`Day ${day.day}: ${day.title || 'Untitled'}`, 20, yPosition + 12);

    // Reset text color
    doc.setTextColor(0, 0, 0);
    yPosition += 32;

    // Day Description
    if (day.description) {
      doc.setFontSize(12);
      doc.setFont('helvetica', 'italic');
      doc.setTextColor(75, 85, 99); // Gray text
      const descLines = doc.splitTextToSize(day.description, pageWidth - 40);
      doc.text(descLines, 20, yPosition);
      yPosition += descLines.length * 7 + 8;
      doc.setTextColor(0, 0, 0); // Reset to black
    }

    if (day.totalDistance) {
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.text(`Total Distance: ${day.totalDistance}`, 20, yPosition);
      yPosition += 15;
    }

    // Activities with better formatting
    const activities = day.activities || [];
    for (let i = 0; i < activities.length; i++) {
      const activity = activities[i];

      if (yPosition > pageHeight - 40) {
        doc.addPage();
        yPosition = 20;
      }

      // Activity time badge
      doc.setFillColor(239, 246, 255); // Light blue background
      doc.rect(20, yPosition - 2, 60, 16, 'F');
      doc.setDrawColor(147, 197, 253);
      doc.rect(20, yPosition - 2, 60, 16, 'S');

      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(29, 78, 216); // Blue text
      doc.text(activity.time || 'N/A', 22, yPosition + 8);

      // Activity name
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(0, 0, 0);
      doc.text(activity.name || 'Unnamed Activity', 85, yPosition + 8);

      yPosition += 20;

      // Activity details
      doc.setFontSize(11);
      doc.setFont('helvetica', 'normal');

      if (activity.description) {
        const lines = doc.splitTextToSize(activity.description, pageWidth - 60);
        doc.text(lines, 25, yPosition);
        yPosition += lines.length * 6 + 5;
      }

      // Location with map link
      if (activity.location) {
        const cleanLocation = activity.location.replace(/📍\s?/g, '').trim();
        const mapsLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(cleanLocation)}`;
        
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(34, 197, 94); // Green color
        doc.text(`Location: ${cleanLocation}`, 25, yPosition);
        
        // Add clickable link annotation
        doc.link(25, yPosition - 6, 150, 12, { url: mapsLink });
        
        doc.setTextColor(0, 102, 204); // Blue color for link
        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');
        doc.text('(Click to open in Google Maps)', 25, yPosition + 8);
        
        doc.setTextColor(0, 0, 0);
        yPosition += 16;
      }

      // Duration and cost on separate lines for clarity
      if (activity.duration) {
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.text(`Duration: ${activity.duration}`, 25, yPosition);
        yPosition += 7;
      }

      if (activity.cost) {
        // Format cost consistently for PDF
        const formatCost = (costStr: string) => {
          let cleanCost = costStr.replace(/₹/g, '').trim();
          const rangeMatch = cleanCost.match(/(\d+)\s*[-–]\s*(\d+)/);
          if (rangeMatch) {
            return `₹${rangeMatch[1]} - ₹${rangeMatch[2]}`;
          }
          const singleMatch = cleanCost.match(/(\d+)/);
          if (singleMatch) {
            return `₹${singleMatch[1]}`;
          }
          return costStr.startsWith('₹') ? costStr : `₹${costStr}`;
        };
        
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.text(`Cost: ${formatCost(activity.cost)}`, 25, yPosition);
        yPosition += 7;
      }

      // Add separator line between activities
      if (i < activities.length - 1) {
        doc.setDrawColor(229, 231, 235);
        doc.line(25, yPosition + 5, pageWidth - 25, yPosition + 5);
        yPosition += 12;
      } else {
        yPosition += 8;
      }
    }

    yPosition += 20; // Space between days
  }

  // Plan-specific content
  if (plan === 'standard' || plan === 'premium') {
    if (yPosition > pageHeight - 50) {
      doc.addPage();
      yPosition = 20;
    }

    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Additional Information', 20, yPosition);
    yPosition += 10;

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text('• Detailed maps and directions included', 25, yPosition);
    yPosition += 6;
    doc.text('• Contact information for all locations', 25, yPosition);
    yPosition += 6;
    doc.text('• Distance calculations between locations', 25, yPosition);
    yPosition += 6;

    if (plan === 'premium') {
      doc.text('• Direct booking links for restaurants and activities', 25, yPosition);
      yPosition += 6;
      doc.text('• Weather information and local tips', 25, yPosition);
      yPosition += 6;
      doc.text('• 24/7 customer support', 25, yPosition);
      yPosition += 6;
    }
  }

  // Footer
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.text('Generated by TravelGenie - AI-Powered Trip Planning', pageWidth / 2, pageHeight - 10, { align: 'center' });

  // Add page numbers and footer
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(128, 128, 128);
    doc.text(`Page ${i} of ${pageCount}`, pageWidth - 30, pageHeight - 10);
    doc.text('Generated by TravelGenie - AI-Powered Travel Planning', pageWidth / 2, pageHeight - 10, { align: 'center' });
  }

  // Download the PDF with a descriptive name
  const fileName = `TravelGenie_${itinerary.currentLocation?.replace(/[^a-zA-Z0-9]/g, '_')}_${itinerary.generatedItinerary?.totalDays || '1'}Days.pdf`;
  doc.save(fileName);
}