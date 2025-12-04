import { jsPDF } from "jspdf";
import autoTable from 'jspdf-autotable';
import * as XLSX from "xlsx";
import { ExtractionResult } from "../types";

export const exportToPdf = (data: ExtractionResult) => {
  const doc = new jsPDF();

  // Title
  doc.setFontSize(18);
  doc.text("DataScout AI - Extraction Report", 14, 20);

  // Metadata
  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text(`Source: ${data.sourceUrl}`, 14, 30);
  doc.text(`Date: ${new Date(data.timestamp).toLocaleString()}`, 14, 35);

  // Summary
  doc.setFontSize(12);
  doc.setTextColor(0);
  doc.text("AI Summary:", 14, 45);
  doc.setFontSize(10);
  const splitSummary = doc.splitTextToSize(data.summary, 180);
  doc.text(splitSummary, 14, 52);

  // Table
  const tableBody = data.extractedData.map(item => [
    item.context,
    item.originalString,
    item.value.toString(),
    item.isDuplicate ? "YES" : "No"
  ]);

  autoTable(doc, {
    startY: 65 + (splitSummary.length * 5),
    head: [['Context', 'Original String', 'Value', 'Duplicate?']],
    body: tableBody,
    styles: { fontSize: 9 },
    headStyles: { fillColor: [79, 70, 229] }, // Indigo-600
    alternateRowStyles: { fillColor: [243, 244, 246] }, // Gray-100
    // Highlight duplicates in red
    didParseCell: (data) => {
      if (data.section === 'body' && data.column.index === 3) {
        if (data.cell.raw === 'YES') {
            data.cell.styles.textColor = [220, 38, 38]; // Red-600
            data.cell.styles.fontStyle = 'bold';
        }
      }
    }
  });

  doc.save("extracted_data.pdf");
};

export const exportToExcel = (data: ExtractionResult) => {
  const worksheetData = data.extractedData.map(item => ({
    Context: item.context,
    "Original String": item.originalString,
    Value: item.value,
    "Is Duplicate": item.isDuplicate ? "YES" : "NO"
  }));

  const worksheet = XLSX.utils.json_to_sheet(worksheetData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Extracted Data");
  
  XLSX.writeFile(workbook, "extracted_data.xlsx");
};