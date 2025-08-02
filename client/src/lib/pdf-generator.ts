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
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text(itinerary.generatedItinerary?.title || 'Travel Itinerary', 20, yPosition + 5);
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`📍 Starting from: ${itinerary.currentLocation || 'Unknown'}`, 20, yPosition + 15);
  doc.text(`📅 Duration: ${itinerary.generatedItinerary?.totalDays || itinerary.duration || 'Unknown'} days`, 20, yPosition + 22);
  doc.text(`👥 People: ${itinerary.peopleCount || 'Unknown'}`, 20, yPosition + 29);
  doc.text(`💰 Budget: ${itinerary.generatedItinerary?.estimatedBudget || itinerary.budget || 'Unknown'}`, 20, yPosition + 36);

  yPosition += 55;

  // Interests section
  if (itinerary.interests?.length > 0) {
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Your Selected Interests:', 20, yPosition);
    yPosition += 8;
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    const interestsText = itinerary.interests.join(' • ');
    const interestLines = doc.splitTextToSize(interestsText, pageWidth - 40);
    doc.text(interestLines, 20, yPosition);
    yPosition += interestLines.length * 5 + 10;
  }

  // Days section
  const days = itinerary.generatedItinerary.days || [];
  
  for (const day of days) {
    // Check if we need a new page
    if (yPosition > pageHeight - 80) {
      doc.addPage();
      yPosition = 20;
    }

    // Day Header with colored background
    doc.setFillColor(34, 197, 94); // Green background
    doc.rect(15, yPosition - 3, pageWidth - 30, 20, 'F');
    
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(255, 255, 255); // White text
    doc.text(`Day ${day.day}: ${day.title || 'Untitled'}`, 20, yPosition + 10);
    
    // Reset text color
    doc.setTextColor(0, 0, 0);
    yPosition += 25;

    // Day Description
    if (day.description) {
      doc.setFontSize(11);
      doc.setFont('helvetica', 'italic');
      doc.setTextColor(75, 85, 99); // Gray text
      const descLines = doc.splitTextToSize(day.description, pageWidth - 40);
      doc.text(descLines, 20, yPosition);
      yPosition += descLines.length * 6 + 5;
      doc.setTextColor(0, 0, 0); // Reset to black
    }

    if (day.totalDistance) {
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.text(`🚗 Total Distance: ${day.totalDistance}`, 20, yPosition);
      yPosition += 12;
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
      doc.rect(20, yPosition - 2, 50, 12, 'F');
      doc.setDrawColor(147, 197, 253);
      doc.rect(20, yPosition - 2, 50, 12, 'S');
      
      doc.setFontSize(9);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(29, 78, 216); // Blue text
      doc.text(activity.time || 'N/A', 22, yPosition + 6);
      
      // Activity name
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(0, 0, 0);
      doc.text(activity.name || 'Unnamed Activity', 75, yPosition + 6);
      
      yPosition += 15;

      // Activity details
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      
      if (activity.description) {
        const lines = doc.splitTextToSize(activity.description, pageWidth - 60);
        doc.text(lines, 25, yPosition);
        yPosition += lines.length * 5 + 3;
      }

      // Location with clickable link format
      if (activity.location) {
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(34, 197, 94); // Green color
        doc.text(`📍 ${activity.location}`, 25, yPosition);
        doc.setTextColor(0, 0, 0);
        yPosition += 7;
      }

      // Duration and cost in same line
      if (activity.duration || activity.cost) {
        doc.setFont('helvetica', 'normal');
        let detailsText = '';
        if (activity.duration) detailsText += `⏱️ ${activity.duration}`;
        if (activity.duration && activity.cost) detailsText += '  •  ';
        if (activity.cost) detailsText += `💰 ${activity.cost}`;
        doc.text(detailsText, 25, yPosition);
        yPosition += 7;
      }

      // Add separator line between activities
      if (i < activities.length - 1) {
        doc.setDrawColor(229, 231, 235);
        doc.line(25, yPosition + 3, pageWidth - 25, yPosition + 3);
        yPosition += 8;
      } else {
        yPosition += 5;
      }
    }

    yPosition += 15; // Space between days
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
