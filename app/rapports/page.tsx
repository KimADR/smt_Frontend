'use client';

import { useState, useEffect, useRef } from 'react';
import { 
  PlusIcon, 
  MagnifyingGlassIcon,
  PencilIcon,
  TrashIcon,
  EyeIcon,
  CheckCircleIcon,
  XCircleIcon,
  DocumentTextIcon,
  BuildingOfficeIcon,
  CalendarIcon,
  UserIcon
} from '@heroicons/react/24/outline';
import { rapportsApi, entreprisesApi } from '@/services/api';
import { RapportSMT, Entreprise } from '@/types';
import { formatCurrency, formatDate, truncateText } from '@/utils';
import Layout from '@/components/Layout';
import ProtectedRoute from '@/components/ProtectedRoute';
import PdfExport from '@/components/PdfExport';
import toast from 'react-hot-toast';
import Link from 'next/link';

export default function RapportsPage() {
  const [rapports, setRapports] = useState<RapportSMT[]>([]);
  const [entreprises, setEntreprises] = useState<Entreprise[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterEntreprise, setFilterEntreprise] = useState('ALL');
  const [filterValidation, setFilterValidation] = useState('ALL');
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [rapportsResponse, entreprisesResponse] = await Promise.all([
        rapportsApi.getAll(),
        entreprisesApi.getAll()
      ]);
      setRapports(rapportsResponse.data || []);
      setEntreprises(entreprisesResponse.data || []);
    } catch (error: any) {
      console.error('Error fetching data:', error);
      if (error.response?.status === 401) {
        toast.error('Session expirée. Veuillez vous reconnecter.');
      } else if (error.response?.status === 500) {
        toast.error('Erreur serveur. Veuillez réessayer plus tard.');
      } else {
        toast.error('Erreur lors du chargement des données');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce rapport ?')) {
      return;
    }

    try {
      await rapportsApi.delete(id);
      toast.success('Rapport supprimé avec succès');
      fetchData();
    } catch (error: any) {
      console.error('Error deleting rapport:', error);
      if (error.response?.status === 401) {
        toast.error('Session expirée. Veuillez vous reconnecter.');
      } else if (error.response?.status === 404) {
        toast.error('Rapport non trouvé.');
      } else if (error.response?.status === 403) {
        toast.error('Vous n\'avez pas les droits pour supprimer ce rapport.');
      } else {
        toast.error('Erreur lors de la suppression');
      }
    }
  };

  const filteredRapports = rapports.filter(rapport => {
    const matchesSearch = rapport.titre.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         rapport.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesEntreprise = filterEntreprise === 'ALL' || rapport.entreprise?.id === filterEntreprise;
    const matchesValidation = filterValidation === 'ALL' || rapport.valide === (filterValidation === 'VALIDATED');
    
    return matchesSearch && matchesEntreprise && matchesValidation;
  });

  const getValidationBadge = (valide: boolean) => {
    return valide ? 'smt-badge-success' : 'smt-badge-warning';
  };

  const getValidationIcon = (valide: boolean) => {
    return valide ? <CheckCircleIcon className="h-4 w-4" /> : <XCircleIcon className="h-4 w-4" />;
  };

  if (loading) {
    return (
      <ProtectedRoute>
        <Layout>
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-red-600"></div>
          </div>
        </Layout>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <Layout>
        <div className="space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="smt-header-title">Rapports SMT</h1>
              <p className="smt-header-subtitle">
                Gestion des rapports de trésorerie et analyses financières
              </p>
            </div>
            <div className="mt-4 sm:mt-0 flex space-x-3">
              <PdfExport
                title="Rapports SMT"
                contentRef={contentRef}
                filename="rapports_smt"
                className="hidden sm:flex"
              />
              <Link href="/rapports/nouveau" className="smt-btn-primary">
                <PlusIcon className="h-4 w-4 mr-2" />
                Nouveau Rapport
              </Link>
            </div>
          </div>

          {/* Filtres et recherche */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Rechercher par titre ou description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="smt-input pl-10"
              />
            </div>
            <select
              value={filterEntreprise}
              onChange={(e) => setFilterEntreprise(e.target.value)}
              className="smt-select sm:w-48"
            >
              <option value="ALL">Toutes les entreprises</option>
              {entreprises.map((entreprise) => (
                <option key={entreprise.id} value={entreprise.id}>
                  {entreprise.nom}
                </option>
              ))}
            </select>
            <select
              value={filterValidation}
              onChange={(e) => setFilterValidation(e.target.value)}
              className="smt-select sm:w-48"
            >
              <option value="ALL">Tous les statuts</option>
              <option value="VALIDATED">Validés</option>
              <option value="PENDING">En attente</option>
            </select>
            <div className="sm:hidden">
              <PdfExport
                title="Rapports SMT"
                contentRef={contentRef}
                filename="rapports_smt"
              />
            </div>
          </div>

          {/* Tableau des rapports */}
          <div className="smt-card" ref={contentRef}>
            <div className="smt-card-header">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="smt-card-title">Liste des Rapports</h3>
                  <p className="smt-card-subtitle">
                    {filteredRapports.length} rapport(s) trouvé(s)
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <DocumentTextIcon className="h-5 w-5 text-gray-400" />
                  <span className="text-sm text-gray-500">
                    {filteredRapports.filter(r => r.valide).length} validé(s)
                  </span>
                </div>
              </div>
            </div>

            {filteredRapports.length === 0 ? (
              <div className="text-center py-12">
                <div className="mx-auto h-24 w-24 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                  <DocumentTextIcon className="h-12 w-12 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">Aucun rapport trouvé</h3>
                <p className="text-gray-500 mb-6">
                  {searchTerm || filterEntreprise !== 'ALL' || filterValidation !== 'ALL'
                    ? 'Aucun rapport ne correspond à vos critères de recherche'
                    : 'Commencez par créer votre premier rapport SMT'
                  }
                </p>
                <Link href="/rapports/nouveau" className="smt-btn-primary">
                  {/* <PlusIcon className="h-4 w-4 mr-2" /> */}
                  Créer le premier rapport
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="smt-table">
                  <thead>
                    <tr>
                      <th>Titre</th>
                      <th>Entreprise</th>
                      <th>Période</th>
                      <th>Montant Total</th>
                      <th>Statut</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRapports.map((rapport) => (
                      <tr key={rapport.id} className="hover:bg-gray-50">
                        <td>
                          <div className="max-w-xs">
                            <p className="text-sm font-medium text-gray-900 truncate">
                              {rapport.titre}
                            </p>
                            <p className="text-xs text-gray-500 truncate">
                              {truncateText(rapport.description, 50)}
                            </p>
                          </div>
                        </td>
                        <td>
                          <div className="flex items-center space-x-2">
                            <BuildingOfficeIcon className="h-4 w-4 text-gray-400" />
                            <span className="text-sm text-gray-900">
                              {rapport.entreprise?.nom || 'N/A'}
                            </span>
                          </div>
                        </td>
                        <td>
                          <div className="flex items-center space-x-2">
                            <CalendarIcon className="h-4 w-4 text-gray-400" />
                            <span className="text-sm text-gray-900">
                              {formatDate(rapport.dateDebut)} - {formatDate(rapport.dateFin)}
                            </span>
                          </div>
                        </td>
                        <td>
                          <span className="text-sm font-semibold text-gray-900">
                            {formatCurrency(Number(rapport.montantTotal))}
                          </span>
                        </td>
                        <td>
                          <div className="flex items-center space-x-2">
                            {getValidationIcon(rapport.valide)}
                            <span className={`smt-badge ${getValidationBadge(rapport.valide)}`}>
                              {rapport.valide ? 'Validé' : 'En attente'}
                            </span>
                          </div>
                        </td>
                                                 <td>
                           <div className="flex items-center space-x-1">
                             <Link
                               href={`/rapports/${rapport.id}`}
                               className="smt-btn-action smt-btn-action-primary"
                               title="Voir les détails"
                             >
                               <EyeIcon className="h-4 w-4" />
                             </Link>
                             <Link
                               href={`/rapports/${rapport.id}/edit`}
                               className="smt-btn-action smt-btn-action-secondary"
                               title="Modifier"
                             >
                               <PencilIcon className="h-4 w-4" />
                             </Link>
                             <button
                               onClick={() => handleDelete(rapport.id)}
                               className="smt-btn-action smt-btn-action-danger"
                               title="Supprimer"
                             >
                               <TrashIcon className="h-4 w-4" />
                             </button>
                           </div>
                         </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </Layout>
    </ProtectedRoute>
  );
}
