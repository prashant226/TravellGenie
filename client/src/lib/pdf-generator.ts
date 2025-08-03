import jsPDF from 'jspdf';
import type { Itinerary } from '@shared/schema';

async function generatePDFInternal(itinerary: any, plan: string) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 20;
  const contentWidth = pageWidth - (margin * 2);
  
  let yPosition = margin;

  // Modern Header with gradient-like effect
  doc.setFillColor(15, 23, 42); // Dark blue
  doc.rect(0, 0, pageWidth, 50, 'F');
  
  doc.setFillColor(30, 58, 138); // Lighter blue
  doc.rect(0, 40, pageWidth, 10, 'F');

  // Title with modern typography
  doc.setFontSize(28);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(255, 255, 255);
  doc.text('TravelGenie', pageWidth / 2, 25, { align: 'center' });
  
  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  doc.text('AI-Powered Travel Itinerary', pageWidth / 2, 35, { align: 'center' });

  // Reset position after header
  yPosition = 70;

  // Trip Overview Card
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(margin, yPosition, contentWidth, 60, 5, 5, 'F');
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.5);
  doc.roundedRect(margin, yPosition, contentWidth, 60, 5, 5, 'S');

  // Trip title
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  const title = itinerary.generatedItinerary?.title || 'Travel Itinerary';
  doc.text(title, margin + 10, yPosition + 15);

  // Trip details in two columns
  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(51, 65, 85);
  
  const leftColumn = margin + 10;
  const rightColumn = margin + (contentWidth / 2) + 10;
  
  doc.text(`📍 Starting from: ${itinerary.currentLocation || 'Unknown'}`, leftColumn, yPosition + 30);
  doc.text(`⏱️ Duration: ${itinerary.generatedItinerary?.totalDays || itinerary.duration || 'Unknown'} days`, leftColumn, yPosition + 40);
  doc.text(`👥 People: ${itinerary.peopleCount || 'Unknown'}`, rightColumn, yPosition + 30);
  doc.text(`💰 Budget: ${itinerary.generatedItinerary?.estimatedBudget || itinerary.budget || 'Unknown'}`, rightColumn, yPosition + 40);

  yPosition += 80;

  // Interests section with modern styling
  if (itinerary.interests?.length > 0) {
    doc.setFillColor(239, 246, 255);
    const interestsHeight = 25;
    doc.roundedRect(margin, yPosition, contentWidth, interestsHeight, 3, 3, 'F');
    
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 64, 175);
    doc.text('🎯 Your Interests', margin + 10, yPosition + 10);
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(51, 65, 85);
    const interestsText = itinerary.interests.join(' • ');
    doc.text(interestsText, margin + 10, yPosition + 18);
    
    yPosition += interestsHeight + 15;
  }

  // Days section with modern card design
  const days = itinerary.generatedItinerary?.days || [];

  for (let dayIndex = 0; dayIndex < days.length; dayIndex++) {
    const day = days[dayIndex];
    
    // Check if we need a new page
    if (yPosition > pageHeight - 100) {
      doc.addPage();
      yPosition = margin;
    }

    // Day header with modern card design
    doc.setFillColor(16, 185, 129); // Emerald green
    doc.roundedRect(margin, yPosition, contentWidth, 25, 5, 5, 'F');

    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(255, 255, 255);
    doc.text(`Day ${day.day}: ${day.title || 'Untitled'}`, margin + 10, yPosition + 16);

    yPosition += 35;

    // Day description
    if (day.description) {
      doc.setFontSize(10);
      doc.setFont('helvetica', 'italic');
      doc.setTextColor(75, 85, 99);
      const descLines = doc.splitTextToSize(day.description, contentWidth - 20);
      doc.text(descLines, margin + 10, yPosition);
      yPosition += descLines.length * 5 + 8;
    }

    // Total distance
    if (day.totalDistance) {
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(99, 102, 241);
      doc.text(`🗺️ Total Distance: ${day.totalDistance}`, margin + 10, yPosition);
      yPosition += 12;
    }

    // Activities with modern card layout
    const activities = day.activities || [];
    for (let i = 0; i < activities.length; i++) {
      const activity = activities[i];

      if (yPosition > pageHeight - 60) {
        doc.addPage();
        yPosition = margin;
      }

      // Activity card background
      doc.setFillColor(255, 255, 255);
      doc.roundedRect(margin + 5, yPosition, contentWidth - 10, 45, 3, 3, 'F');
      doc.setDrawColor(229, 231, 235);
      doc.setLineWidth(0.3);
      doc.roundedRect(margin + 5, yPosition, contentWidth - 10, 45, 3, 3, 'S');

      // Time badge with modern styling
      const timeText = activity.time || 'N/A';
      doc.setFillColor(59, 130, 246);
      doc.roundedRect(margin + 10, yPosition + 5, 35, 12, 2, 2, 'F');
      
      doc.setFontSize(9);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(255, 255, 255);
      doc.text(timeText, margin + 12, yPosition + 12);

      // Activity name
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      const activityName = activity.name || 'Unnamed Activity';
      doc.text(activityName, margin + 50, yPosition + 12);

      // Activity description
      if (activity.description) {
        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(51, 65, 85);
        const descLines = doc.splitTextToSize(activity.description, contentWidth - 60);
        doc.text(descLines, margin + 15, yPosition + 22);
      }

      // Activity details in a clean row
      let detailsY = yPosition + 35;
      doc.setFontSize(8);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(107, 114, 128);

      if (activity.location) {
        const cleanLocation = activity.location.replace(/📍\s?/g, '').trim();
        doc.text(`📍 ${cleanLocation}`, margin + 15, detailsY);
      }

      if (activity.duration) {
        doc.text(`⏱️ ${activity.duration}`, margin + 80, detailsY);
      }

      if (activity.cost) {
        // Format cost consistently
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
        
        doc.text(`💰 ${formatCost(activity.cost)}`, margin + 120, detailsY);
      }

      yPosition += 55;

      // Add separator line between activities (except last one)
      if (i < activities.length - 1) {
        doc.setDrawColor(229, 231, 235);
        doc.setLineWidth(0.2);
        doc.line(margin + 10, yPosition - 5, pageWidth - margin - 10, yPosition - 5);
      }
    }

    yPosition += 10; // Space between days
  }

  // Footer with modern styling
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    
    // Footer background
    doc.setFillColor(248, 250, 252);
    doc.rect(0, pageHeight - 20, pageWidth, 20, 'F');
    
    // Footer text
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(107, 114, 128);
    doc.text(`Generated by TravelGenie AI • Page ${i} of ${totalPages}`, pageWidth / 2, pageHeight - 10, { align: 'center' });
    
    // Generate timestamp
    const now = new Date();
    const timestamp = now.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
    doc.text(`Generated on ${timestamp}`, margin, pageHeight - 6);
  }

  // Generate filename and save
  const location = itinerary.currentLocation?.replace(/[^a-z0-9]/gi, '_') || 'Travel';
  const dayCount = itinerary.generatedItinerary?.totalDays || itinerary.duration || 'Multi';
  const filename = `TravelGenie_${location}_${dayCount}Days.pdf`;
  
  doc.save(filename);
}

export function generatePDF(itinerary: any, selectedItinerary: number = 0) {
  return generatePDFInternal(itinerary, selectedItinerary.toString());
}