import jsPDF from 'jspdf';
import type { Itinerary } from '@shared/schema';

export function generatePDF(itinerary: any, selectedItinerary: number = 0) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  const contentWidth = pageWidth - (margin * 2);
  
  let yPosition = margin;

  // Clean header
  doc.setFillColor(37, 99, 235);
  doc.rect(0, 0, pageWidth, 35, 'F');

  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(255, 255, 255);
  doc.text('TravelGenie Itinerary', pageWidth / 2, 22, { align: 'center' });

  yPosition = 50;

  // Trip overview section - handle both old and new data structures
  let selectedPlan = itinerary.generatedItinerary;
  
  // If generatedItinerary doesn't exist, check generatedItineraries array
  if (!selectedPlan && itinerary.generatedItineraries && Array.isArray(itinerary.generatedItineraries)) {
    selectedPlan = itinerary.generatedItineraries[selectedItinerary] || itinerary.generatedItineraries[0];
  }
  
  // Fallback to create basic structure if no plan exists
  if (!selectedPlan) {
    selectedPlan = {
      title: 'Travel Itinerary',
      totalDays: itinerary.duration || '1',
      estimatedBudget: itinerary.budget || 'Not specified',
      days: []
    };
  }
  
  if (selectedPlan) {
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(0, 0, 0);
    doc.text(selectedPlan.title || 'Travel Plan', margin, yPosition);
    yPosition += 10;

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(60, 60, 60);
    
    doc.text(`Starting Location: ${itinerary.currentLocation}`, margin, yPosition);
    yPosition += 8;
    
    doc.text(`Duration: ${selectedPlan.totalDays} days`, margin, yPosition);
    yPosition += 8;
    
    doc.text(`People: ${itinerary.peopleCount}`, margin, yPosition);
    yPosition += 8;
    
    doc.text(`Budget: ${selectedPlan.estimatedBudget}`, margin, yPosition);
    yPosition += 15;

    // Process each day
    const days = selectedPlan.days || [];
    
    for (const day of days) {
      // Check if we need a new page
      if (yPosition > pageHeight - 60) {
        doc.addPage();
        yPosition = margin;
      }

      // Day header
      doc.setFillColor(34, 197, 94);
      doc.rect(margin, yPosition, contentWidth, 20, 'F');
      
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(255, 255, 255);
      doc.text(`Day ${day.day}: ${day.title?.replace('🗓 ', '') || 'Day Plan'}`, margin + 5, yPosition + 13);
      
      yPosition += 30;

      // Day description
      if (day.description) {
        doc.setFontSize(9);
        doc.setFont('helvetica', 'italic');
        doc.setTextColor(80, 80, 80);
        const descLines = doc.splitTextToSize(day.description, contentWidth - 10);
        doc.text(descLines, margin + 5, yPosition);
        yPosition += (descLines.length * 4) + 8;
      }

      // Total distance
      if (day.totalDistance) {
        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(100, 100, 100);
        doc.text(`Total Distance: ${day.totalDistance}`, margin + 5, yPosition);
        yPosition += 12;
      }

      // Activities
      const activities = day.activities || [];
      for (let i = 0; i < activities.length; i++) {
        const activity = activities[i];

        // Check page space
        if (yPosition > pageHeight - 50) {
          doc.addPage();
          yPosition = margin;
        }

        // Activity container with dynamic height
        const containerHeight = 40;
        doc.setDrawColor(220, 220, 220);
        doc.setLineWidth(0.5);
        doc.rect(margin + 5, yPosition, contentWidth - 10, containerHeight, 'S');

        // Time badge
        if (activity.time) {
          const timeText = activity.time.replace(/🕐|🕑|🕒|🕓|🕔|🕕|🕖|🕗|🕘|🕙|🕚|🕛|🕜|🕝|🕞|🕟|🕠|🕡|🕢|🕣|🕤|🕥|🕦|🕧/g, '').trim();
          doc.setFillColor(59, 130, 246);
          doc.rect(margin + 8, yPosition + 3, 25, 8, 'F');
          
          doc.setFontSize(7);
          doc.setFont('helvetica', 'bold');
          doc.setTextColor(255, 255, 255);
          doc.text(timeText, margin + 10, yPosition + 8);
        }

        // Activity name
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(0, 0, 0);
        const activityName = activity.name || 'Activity';
        doc.text(activityName, margin + 40, yPosition + 8);

        // Activity description
        if (activity.description) {
          doc.setFontSize(8);
          doc.setFont('helvetica', 'normal');
          doc.setTextColor(60, 60, 60);
          const activityDesc = doc.splitTextToSize(activity.description, contentWidth - 50);
          doc.text(activityDesc, margin + 8, yPosition + 15);
        }

        // Activity details with proper text wrapping
        doc.setFontSize(7);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(100, 100, 100);
        
        let currentY = yPosition + 25;
        
        if (activity.location) {
          const cleanLocation = activity.location.replace(/📍\s?/g, '').trim();
          const locationText = `Location: ${cleanLocation}`;
          const locationLines = doc.splitTextToSize(locationText, contentWidth - 20);
          doc.text(locationLines, margin + 8, currentY);
          currentY += locationLines.length * 3;
        }
        
        if (activity.duration) {
          const durationText = `Duration: ${activity.duration}`;
          doc.text(durationText, margin + 8, currentY);
          currentY += 3;
        }
        
        if (activity.cost) {
          // Format cost properly
          let costText = activity.cost;
          if (costText.includes('-')) {
            const parts = costText.replace(/₹/g, '').split('-');
            if (parts.length === 2) {
              costText = `₹${parts[0].trim()} - ₹${parts[1].trim()}`;
            }
          } else if (!costText.startsWith('₹')) {
            costText = `₹${costText}`;
          }
          doc.text(`Cost: ${costText}`, margin + 8, currentY);
        }

        yPosition += 45;
      }

      yPosition += 10; // Space between days
    }
  }

  // Footer
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(120, 120, 120);
    doc.text(`Generated by TravelGenie | Page ${i} of ${totalPages}`, pageWidth / 2, pageHeight - 10, { align: 'center' });
  }

  // Save with clean filename
  const location = itinerary.currentLocation?.replace(/[^a-z0-9]/gi, '_') || 'Travel';
  const dayCount = selectedPlan?.totalDays || 'Multi';
  const filename = `TravelGenie_${location}_${dayCount}Days.pdf`;
  
  doc.save(filename);
}