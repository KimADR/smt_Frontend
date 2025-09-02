'use client';

import { useState, useEffect, useRef } from 'react';
import { 
  PlusIcon, 
  MagnifyingGlassIcon,
  PencilIcon,
  TrashIcon,
  EyeIcon,
  FunnelIcon,
  CurrencyDollarIcon,
  BuildingOfficeIcon,
  CalendarIcon
} from '@heroicons/react/24/outline';
import { mouvementsApi, entreprisesApi } from '@/services/api';
import { MouvementTresorerie, Entreprise } from '@/types';
import { formatCurrency, formatDateTime, getTypeColor, truncateText } from '@/utils';
import Layout from '@/components/Layout';
import ProtectedRoute from '@/components/ProtectedRoute';
import PdfExport from '@/components/PdfExport';
import toast from 'react-hot-toast';
import Link from 'next/link';

export default function MouvementsPage() {
  const [mouvements, setMouvements] = useState<MouvementTresorerie[]>([]);
  const [entreprises, setEntreprises] = useState<Entreprise[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('ALL');
  const [filterEntreprise, setFilterEntreprise] = useState('ALL');
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [mouvementsResponse, entreprisesResponse] = await Promise.all([
        mouvementsApi.getAll(),
        entreprisesApi.getAll()
      ]);
      setMouvements(mouvementsResponse.data || []);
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
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce mouvement ?')) {
      return;
    }

    try {
      await mouvementsApi.delete(id);
      toast.success('Mouvement supprimé avec succès');
      fetchData();
    } catch (error: any) {
      console.error('Error deleting mouvement:', error);
      if (error.response?.status === 401) {
        toast.error('Session expirée. Veuillez vous reconnecter.');
      } else if (error.response?.status === 404) {
        toast.error('Mouvement non trouvé.');
      } else if (error.response?.status === 403) {
        toast.error('Vous n\'avez pas les droits pour supprimer ce mouvement.');
      } else {
        toast.error('Erreur lors de la suppression');
      }
    }
  };

  const filteredMouvements = mouvements.filter(mouvement => {
    const matchesSearch = mouvement.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         mouvement.entreprise?.nom.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'ALL' || mouvement.type === filterType;
    const matchesEntreprise = filterEntreprise === 'ALL' || mouvement.entreprise?.id === filterEntreprise;
    
    return matchesSearch && matchesType && matchesEntreprise;
  });

  const getTypeBadge = (type: string) => {
    switch (type) {
      case 'RECETTE':
        return 'smt-badge-success';
      case 'DEPENSE':
        return 'smt-badge-error';
      default:
        return 'smt-badge-info';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'RECETTE':
        return '↗️';
      case 'DEPENSE':
        return '↘️';
      default:
        return '💰';
    }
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
              <h1 className="smt-header-title">Mouvements de Trésorerie</h1>
              <p className="smt-header-subtitle">
                Gestion des recettes et dépenses des entreprises
              </p>
            </div>
            <div className="mt-4 sm:mt-0 flex space-x-3">
              <PdfExport
                title="Mouvements de Trésorerie"
                contentRef={contentRef}
                filename="mouvements_tresorerie"
                className="hidden sm:flex"
              />
              <Link href="/mouvements/nouveau" className="smt-btn-primary">
                <PlusIcon className="h-4 w-4 mr-2" />
                Nouveau Mouvement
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
                placeholder="Rechercher par description ou entreprise..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="smt-input pl-10"
              />
            </div>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="smt-select sm:w-48"
            >
              <option value="ALL">Tous les types</option>
              <option value="RECETTE">Recettes</option>
              <option value="DEPENSE">Dépenses</option>
            </select>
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
            <div className="sm:hidden">
              <PdfExport
                title="Mouvements de Trésorerie"
                contentRef={contentRef}
                filename="mouvements_tresorerie"
              />
            </div>
          </div>

          {/* Tableau des mouvements */}
          <div className="smt-card" ref={contentRef}>
            <div className="smt-card-header">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="smt-card-title">Liste des Mouvements</h3>
                  <p className="smt-card-subtitle">
                    {filteredMouvements.length} mouvement(s) trouvé(s)
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <CurrencyDollarIcon className="h-5 w-5 text-gray-400" />
                  <span className="text-sm text-gray-500">
                    Total: {formatCurrency(
                      filteredMouvements.reduce((sum, m) => 
                        m.type === 'RECETTE' ? sum + Number(m.montant) : sum - Number(m.montant), 0
                      )
                    )}
                  </span>
                </div>
              </div>
            </div>

            {filteredMouvements.length === 0 ? (
              <div className="text-center py-12">
                <div className="mx-auto h-24 w-24 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                  <CurrencyDollarIcon className="h-12 w-12 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">Aucun mouvement trouvé</h3>
                <p className="text-gray-500 mb-6">
                  {searchTerm || filterType !== 'ALL' || filterEntreprise !== 'ALL'
                    ? 'Aucun mouvement ne correspond à vos critères de recherche'
                    : 'Commencez par ajouter votre premier mouvement de trésorerie'
                  }
                </p>
                <Link href="/mouvements/nouveau" className="smt-btn-primary">
                  {/* <PlusIcon className="h-4 w-4 mr-2" /> */}
                  Créer mouvement
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="smt-table">
                  <thead>
                    <tr>
                      <th>Type</th>
                      <th>Description</th>
                      <th>Entreprise</th>
                      <th>Montant</th>
                      <th>Date</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredMouvements.map((mouvement) => (
                      <tr key={mouvement.id} className="hover:bg-gray-50">
                        <td>
                          <div className="flex items-center space-x-2">
                            <span className="text-lg">{getTypeIcon(mouvement.type)}</span>
                            <span className={`smt-badge ${getTypeBadge(mouvement.type)}`}>
                              {mouvement.type}
                            </span>
                          </div>
                        </td>
                        <td>
                          <div className="max-w-xs">
                            <p className="text-sm font-medium text-gray-900 truncate">
                              {mouvement.description}
                            </p>
                            {mouvement.reference && (
                              <p className="text-xs text-gray-500">
                                Ref: {mouvement.reference}
                              </p>
                            )}
                          </div>
                        </td>
                        <td>
                          <div className="flex items-center space-x-2">
                            <BuildingOfficeIcon className="h-4 w-4 text-gray-400" />
                            <span className="text-sm text-gray-900">
                              {mouvement.entreprise?.nom || 'N/A'}
                            </span>
                          </div>
                        </td>
                        <td>
                          <span className={`text-sm font-semibold ${
                            mouvement.type === 'RECETTE' ? 'text-green-600' : 'text-red-600'
                          }`}>
                            {mouvement.type === 'RECETTE' ? '+' : '-'}{formatCurrency(Number(mouvement.montant))}
                          </span>
                        </td>
                        <td>
                          <div className="flex items-center space-x-2">
                            <CalendarIcon className="h-4 w-4 text-gray-400" />
                            <span className="text-sm text-gray-900">
                              {formatDateTime(mouvement.dateMouvement)}
                            </span>
                          </div>
                        </td>
                                                 <td>
                           <div className="flex items-center space-x-1">
                             <Link
                               href={`/mouvements/${mouvement.id}`}
                               className="smt-btn-action smt-btn-action-primary"
                               title="Voir les détails"
                             >
                               <EyeIcon className="h-4 w-4" />
                             </Link>
                             <Link
                               href={`/mouvements/${mouvement.id}/edit`}
                               className="smt-btn-action smt-btn-action-secondary"
                               title="Modifier"
                             >
                               <PencilIcon className="h-4 w-4" />
                             </Link>
                             <button
                               onClick={() => handleDelete(mouvement.id)}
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