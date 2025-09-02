'use client';

import { useState } from 'react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { DocumentArrowDownIcon, PrinterIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

interface PdfExportProps {
  title: string;
  contentRef: React.RefObject<HTMLElement>;
  filename?: string;
  className?: string;
}

export default function PdfExport({ 
  title, 
  contentRef, 
  filename, 
  className = '' 
}: PdfExportProps) {
  const [isExporting, setIsExporting] = useState(false);

  const exportToPDF = async () => {
    if (!contentRef.current) {
      toast.error('Aucun contenu à exporter');
      return;
    }

    setIsExporting(true);
    
    try {
      // Créer un canvas à partir du contenu HTML
      const canvas = await html2canvas(contentRef.current, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        logging: false,
        width: contentRef.current.scrollWidth,
        height: contentRef.current.scrollHeight,
      });

      // Créer le PDF
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      
      // Calculer les dimensions pour ajuster l'image au format A4
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = canvas.width;
      const imgHeight = canvas.height;
      const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
      const imgX = (pdfWidth - imgWidth * ratio) / 2;
      const imgY = 20;

      // Ajouter l'en-tête
      pdf.setFontSize(16);
      pdf.setFont('helvetica', 'bold');
      pdf.text(title, pdfWidth / 2, 15, { align: 'center' });
      
      // Ajouter la date
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'normal');
      const date = new Date().toLocaleDateString('fr-FR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
      pdf.text(`Généré le ${date}`, pdfWidth / 2, 25, { align: 'center' });

      // Ajouter l'image
      pdf.addImage(imgData, 'PNG', imgX, imgY + 10, imgWidth * ratio, imgHeight * ratio);

      // Ajouter le pied de page
      const pageCount = pdf.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        pdf.setPage(i);
        pdf.setFontSize(8);
        pdf.setFont('helvetica', 'normal');
        pdf.text(
          `Page ${i} sur ${pageCount} - SMT Madagascar`,
          pdfWidth / 2,
          pdfHeight - 10,
          { align: 'center' }
        );
      }

      // Télécharger le PDF
      const finalFilename = filename || `${title.replace(/[^a-zA-Z0-9]/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`;
      pdf.save(finalFilename);
      
      toast.success('PDF exporté avec succès');
    } catch (error) {
      console.error('Erreur lors de l\'export PDF:', error);
      toast.error('Erreur lors de l\'export PDF');
    } finally {
      setIsExporting(false);
    }
  };

  const printContent = () => {
    if (!contentRef.current) {
      toast.error('Aucun contenu à imprimer');
      return;
    }

    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>${title}</title>
            <style>
              body { 
                font-family: Arial, sans-serif; 
                margin: 20px;
                color: #333;
              }
              .print-header {
                text-align: center;
                margin-bottom: 30px;
                border-bottom: 2px solid #e5e7eb;
                padding-bottom: 20px;
              }
              .print-title {
                font-size: 24px;
                font-weight: bold;
                color: #1f2937;
                margin-bottom: 10px;
              }
              .print-date {
                font-size: 12px;
                color: #6b7280;
              }
              table {
                width: 100%;
                border-collapse: collapse;
                margin-top: 20px;
              }
              th, td {
                border: 1px solid #d1d5db;
                padding: 8px;
                text-align: left;
              }
              th {
                background-color: #f9fafb;
                font-weight: bold;
              }
              .print-footer {
                margin-top: 30px;
                text-align: center;
                font-size: 10px;
                color: #6b7280;
                border-top: 1px solid #e5e7eb;
                padding-top: 10px;
              }
            </style>
          </head>
          <body>
            <div class="print-header">
              <div class="print-title">${title}</div>
              <div class="print-date">Généré le ${new Date().toLocaleDateString('fr-FR', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              })}</div>
            </div>
            ${contentRef.current.innerHTML}
            <div class="print-footer">
              SMT Madagascar - Système de Management de Trésorerie
            </div>
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.print();
      toast.success('Impression lancée');
    }
  };

  return (
    <div className={`flex items-center space-x-2 ${className}`}>
      <button
        onClick={exportToPDF}
        disabled={isExporting}
        className="smt-btn-primary"
        title="Exporter en PDF"
      >
        {isExporting ? (
          <div className="flex items-center">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
            Export...
          </div>
        ) : (
          <div className="flex items-center">
            <DocumentArrowDownIcon className="h-4 w-4 mr-2" />
            Export PDF
          </div>
        )}
      </button>
      
      <button
        onClick={printContent}
        className="smt-btn-outline"
        title="Imprimer"
      >
        <PrinterIcon className="h-4 w-4 mr-2" />
        Imprimer
      </button>
    </div>
  );
}
