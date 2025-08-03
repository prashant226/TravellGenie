import jsPDF from "jspdf";
import type { Itinerary } from "@shared/schema";

export function generatePDF(itinerary: any, selectedItinerary: number = 0) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  const contentWidth = pageWidth - margin * 2;

  let yPosition = margin;

  // Clean header
  doc.setFillColor(37, 99, 235);
  doc.rect(0, 0, pageWidth, 35, "F");

  doc.setFontSize(20);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(255, 255, 255);
  doc.text("TravelGenie Itinerary", pageWidth / 2, 22, { align: "center" });

  yPosition = 50;

  // Trip overview section
  const selectedPlan = itinerary.generatedItinerary;
  if (selectedPlan) {
    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(0, 0, 0);
    doc.text(selectedPlan.title || "Travel Plan", margin, yPosition);
    yPosition += 12;

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(60, 60, 60);

    doc.text(
      `Starting Location: ${itinerary.currentLocation}`,
      margin,
      yPosition,
    );
    yPosition += 8;

    doc.text(`Duration: ${selectedPlan.totalDays} days`, margin, yPosition);
    yPosition += 8;

    doc.text(`People: ${itinerary.peopleCount}`, margin, yPosition);
    yPosition += 8;

    doc.text(`Budget: ${selectedPlan.estimatedBudget}`, margin, yPosition);
    yPosition += 20;

    // Process each day
    const days = selectedPlan.days || [];

    for (let dayIndex = 0; dayIndex < days.length; dayIndex++) {
      const day = days[dayIndex];

      // Check if we need a new page
      if (yPosition > pageHeight - 80) {
        doc.addPage();
        yPosition = margin;
      }

      // Day header
      doc.setFillColor(34, 197, 94);
      doc.rect(margin, yPosition, contentWidth, 20, "F");

      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(255, 255, 255);
      // Clean up day title to avoid duplication
      let dayTitle = day.title || "Day Plan";
      // Remove emoji
      dayTitle = dayTitle.replace("🗓 ", "");
      // Remove "Day X: " or "Day X - " from beginning
      dayTitle = dayTitle.replace(/^Day \d+[\s:-]+/i, "");
      // If title is empty after cleaning, use a default
      if (!dayTitle.trim()) {
        dayTitle = "Day Plan";
      }

      doc.text(`Day ${day.day}: ${dayTitle}`, margin + 5, yPosition + 13);

      yPosition += 25;

      // Day description
      if (day.description) {
        doc.setFontSize(9);
        doc.setFont("helvetica", "italic");
        doc.setTextColor(80, 80, 80);
        const descLines = doc.splitTextToSize(
          day.description,
          contentWidth - 10,
        );
        for (let i = 0; i < descLines.length; i++) {
          doc.text(descLines[i], margin + 5, yPosition);
          yPosition += 5;
        }
        yPosition += 8;
      }

      // Total distance
      if (day.totalDistance) {
        doc.setFontSize(9);
        doc.setFont("helvetica", "normal");
        doc.setTextColor(100, 100, 100);
        doc.text(`Total Distance: ${day.totalDistance}`, margin + 5, yPosition);
        yPosition += 12;
      }

      // Activities
      const activities = day.activities || [];
      for (let actIndex = 0; actIndex < activities.length; actIndex++) {
        const activity = activities[actIndex];

        // Check if we need a new page for activity
        if (yPosition > pageHeight - 60) {
          doc.addPage();
          yPosition = margin;
        }

        // Calculate activity height needed
        let activityHeight = 30; // Base height

        // Account for name wrapping
        const activityName = activity.name || "Activity";
        const cleanName = activityName.replace(/\(e\.g\.,.*?\)/g, "").trim();
        const nameLines = doc.splitTextToSize(cleanName, contentWidth - 30);
        activityHeight += Math.max(0, (nameLines.length - 1) * 4);

        // Account for description
        if (activity.description) {
          const descLines = doc.splitTextToSize(
            activity.description,
            contentWidth - 30,
          );
          activityHeight += descLines.length * 4 + 2;
        }

        // Account for details
        let detailCount = 0;
        if (activity.location) detailCount++;
        if (activity.duration) detailCount++;
        if (activity.cost) detailCount++;
        activityHeight += detailCount * 4;

        // Activity container
        doc.setFillColor(248, 250, 252);
        doc.rect(margin + 5, yPosition, contentWidth - 10, activityHeight, "F");

        doc.setDrawColor(229, 231, 235);
        doc.setLineWidth(0.5);
        doc.rect(margin + 5, yPosition, contentWidth - 10, activityHeight);

        let currentY = yPosition + 8;

        // Activity time
        if (activity.time) {
          const timeText = activity.time
            .replace(
              /🕐|🕑|🕒|🕓|🕔|🕕|🕖|🕗|🕘|🕙|🕚|🕛|🕜|🕝|🕞|🕟|🕠|🕡|🕢|🕣|🕤|🕥|🕦|🕧/g,
              "",
            )
            .trim();
          doc.setFillColor(59, 130, 246);
          doc.rect(margin + 8, currentY - 4, 25, 8, "F");

          doc.setFontSize(7);
          doc.setFont("helvetica", "bold");
          doc.setTextColor(255, 255, 255);
          doc.text(timeText, margin + 10, currentY);
          currentY += 8;
        }

        // Activity name - clean it up
        doc.setFontSize(11);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(0, 0, 0);
        for (let i = 0; i < nameLines.length; i++) {
          doc.text(nameLines[i], margin + 10, currentY);
          currentY += 4;
        }
        currentY += 2;

        // Activity description
        if (activity.description) {
          doc.setFontSize(8);
          doc.setFont("helvetica", "normal");
          doc.setTextColor(60, 60, 60);
          const descLines = doc.splitTextToSize(
            activity.description,
            contentWidth - 30,
          );
          for (let i = 0; i < descLines.length; i++) {
            doc.text(descLines[i], margin + 10, currentY);
            currentY += 4;
          }
          currentY += 2;
        }

        // Activity details
        doc.setFontSize(8);
        doc.setFont("helvetica", "normal");
        doc.setTextColor(100, 100, 100);

        if (activity.location) {
          const cleanLocation = activity.location.replace(/📍\s?/g, "").trim();
          doc.text(`Location: ${cleanLocation}`, margin + 10, currentY);
          currentY += 4;
        }

        if (activity.duration) {
          doc.text(`Duration: ${activity.duration}`, margin + 10, currentY);
          currentY += 4;
        }

        if (activity.cost) {
          let costText = activity.cost;
          if (costText.includes("-")) {
            const parts = costText.replace(/₹/g, "").split("-");
            if (parts.length === 2) {
              costText = `₹${parts[0].trim()} - ₹${parts[1].trim()}`;
            }
          } else if (
            !costText.startsWith("₹") &&
            !costText.toLowerCase().includes("free")
          ) {
            costText = `₹${costText}`;
          }
          doc.text(`Cost: ${costText}`, margin + 10, currentY);
        }

        yPosition += activityHeight + 6;
      }

      yPosition += 10; // Space between days
    }
  }

  // Footer
  const fileName = `TravelGenie_${itinerary.currentLocation?.replace(/[^a-zA-Z0-9]/g, "_")}_${selectedPlan?.totalDays}Days.pdf`;

  // Add page numbers
  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(150, 150, 150);
    doc.text(
      `Page ${i} of ${pageCount}`,
      pageWidth - margin - 20,
      pageHeight - 10,
    );
  }

  doc.save(fileName);
}
