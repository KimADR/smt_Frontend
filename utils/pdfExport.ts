import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { RapportSMT, Entreprise, MouvementTresorerie } from '@/types';
import { formatCurrency, formatDate } from './index';

// Extend jsPDF with autoTable
declare module 'jspdf' {
  interface jsPDF {
    autoTable: (options: any) => jsPDF;
  }
}

export const exportRapportPDF = (rapport: RapportSMT, entreprise: Entreprise) => {
  const doc = new jsPDF();
  
  // Header
  doc.setFontSize(20);
  doc.text('Rapport SMT', 105, 20, { align: 'center' });
  
  doc.setFontSize(12);
  doc.text(`Entreprise: ${entreprise.nom}`, 20, 40);
  doc.text(`NIF: ${entreprise.nif}`, 20, 50);
  doc.text(`Période: ${formatDate(rapport.periodeDebut)} - ${formatDate(rapport.periodeFin)}`, 20, 60);
  doc.text(`Date de génération: ${formatDate(rapport.dateGeneration)}`, 20, 70);
  
  // Financial summary
  doc.setFontSize(14);
  doc.text('Résumé Financier', 20, 90);
  
  const summaryData = [
    ['Total Recettes', formatCurrency(rapport.totalRecettes)],
    ['Total Dépenses', formatCurrency(rapport.totalDepenses)],
    ['Solde', formatCurrency(rapport.solde || 0)],
  ];
  
  doc.autoTable({
    startY: 100,
    head: [['Description', 'Montant']],
    body: summaryData,
    theme: 'grid',
    headStyles: { fillColor: [59, 130, 246] },
  });
  
  // Validation status
  doc.setFontSize(12);
  doc.text(`Statut de validation: ${rapport.valideParAgent ? 'Validé' : 'En attente'}`, 20, doc.lastAutoTable.finalY + 20);
  
  doc.save(`rapport-smt-${entreprise.nom}-${formatDate(rapport.periodeDebut)}.pdf`);
};

export const exportMouvementsPDF = (mouvements: MouvementTresorerie[], entreprise?: Entreprise) => {
  const doc = new jsPDF();
  
  // Header
  doc.setFontSize(20);
  doc.text('Rapport des Mouvements de Trésorerie', 105, 20, { align: 'center' });
  
  if (entreprise) {
    doc.setFontSize(12);
    doc.text(`Entreprise: ${entreprise.nom}`, 20, 35);
    doc.text(`NIF: ${entreprise.nif}`, 20, 45);
  }
  
  doc.setFontSize(12);
  doc.text(`Date de génération: ${formatDate(new Date().toISOString())}`, 20, 55);
  
  // Movements table
  const tableData = mouvements.map(mouvement => [
    formatDate(mouvement.dateMouvement),
    mouvement.type,
    formatCurrency(mouvement.montant),
    mouvement.description || '-',
  ]);
  
  doc.autoTable({
    startY: 70,
    head: [['Date', 'Type', 'Montant', 'Description']],
    body: tableData,
    theme: 'grid',
    headStyles: { fillColor: [59, 130, 246] },
    columnStyles: {
      0: { cellWidth: 30 },
      1: { cellWidth: 25 },
      2: { cellWidth: 35 },
      3: { cellWidth: 'auto' },
    },
  });
  
  // Summary
  const totalRecettes = mouvements
    .filter(m => m.type === 'RECETTE')
    .reduce((sum, m) => sum + Number(m.montant), 0);
    
  const totalDepenses = mouvements
    .filter(m => m.type === 'DEPENSE')
    .reduce((sum, m) => sum + Number(m.montant), 0);
  
  const summaryY = doc.lastAutoTable.finalY + 20;
  doc.text(`Total Recettes: ${formatCurrency(totalRecettes)}`, 20, summaryY);
  doc.text(`Total Dépenses: ${formatCurrency(totalDepenses)}`, 20, summaryY + 10);
  doc.text(`Solde: ${formatCurrency(totalRecettes - totalDepenses)}`, 20, summaryY + 20);
  
  const filename = entreprise 
    ? `mouvements-${entreprise.nom}-${formatDate(new Date().toISOString())}.pdf`
    : `mouvements-${formatDate(new Date().toISOString())}.pdf`;
    
  doc.save(filename);
};

export const exportEntreprisesPDF = (entreprises: Entreprise[]) => {
  const doc = new jsPDF();
  
  // Header
  doc.setFontSize(20);
  doc.text('Liste des Entreprises', 105, 20, { align: 'center' });
  
  doc.setFontSize(12);
  doc.text(`Date de génération: ${formatDate(new Date().toISOString())}`, 20, 35);
  
  // Companies table
  const tableData = entreprises.map(entreprise => [
    entreprise.nom,
    entreprise.nif,
    entreprise.secteurActivite,
    formatCurrency(entreprise.chiffreAffaireAnnuel),
    entreprise.statut,
  ]);
  
  doc.autoTable({
    startY: 45,
    head: [['Nom', 'NIF', 'Secteur', 'Chiffre d\'affaires', 'Statut']],
    body: tableData,
    theme: 'grid',
    headStyles: { fillColor: [59, 130, 246] },
    columnStyles: {
      0: { cellWidth: 40 },
      1: { cellWidth: 35 },
      2: { cellWidth: 30 },
      3: { cellWidth: 35 },
      4: { cellWidth: 25 },
    },
  });
  
  doc.save(`entreprises-${formatDate(new Date().toISOString())}.pdf`);
};
