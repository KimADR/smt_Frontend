'use client';

import { useState, useEffect } from 'react';
import { 
  PlusIcon, 
  MagnifyingGlassIcon, 
  FunnelIcon,
  DocumentArrowDownIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon
} from '@heroicons/react/24/outline';
import Link from 'next/link';
import Layout from '@/components/Layout';
import ProtectedRoute from '@/components/ProtectedRoute';
import Pagination from '@/components/Pagination';
import { entreprisesApi } from '@/services/api';
import { Entreprise } from '@/types';
import { formatCurrency, getStatusColor, truncateText } from '@/utils';
import { exportEntreprisesPDF } from '@/utils/pdfExport';
import toast from 'react-hot-toast';

const ITEMS_PER_PAGE = 10;

export default function EntreprisesPage() {
  const [entreprises, setEntreprises] = useState<Entreprise[]>([]);
  const [filteredEntreprises, setFilteredEntreprises] = useState<Entreprise[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    fetchEntreprises();
  }, []);

  useEffect(() => {
    filterEntreprises();
  }, [entreprises, searchTerm, statusFilter]);

  const fetchEntreprises = async () => {
    try {
      const response = await entreprisesApi.getAll();
      setEntreprises(response.data);
    } catch (error: any) {
      console.error('Error fetching entreprises:', error);
      if (error.response?.status === 401) {
        toast.error('Session expirée. Veuillez vous reconnecter.');
      } else {
        toast.error('Erreur lors du chargement des entreprises');
      }
    } finally {
      setLoading(false);
    }
  };

  const filterEntreprises = () => {
    let filtered = entreprises;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(entreprise =>
        entreprise.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
        entreprise.nif.includes(searchTerm) ||
        entreprise.secteurActivite.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(entreprise => entreprise.statut === statusFilter);
    }

    setFilteredEntreprises(filtered);
    setCurrentPage(1); // Reset to first page when filtering
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cette entreprise ?')) {
      try {
        await entreprisesApi.delete(id);
        toast.success('Entreprise supprimée avec succès');
        fetchEntreprises();
      } catch (error: any) {
        console.error('Error deleting entreprise:', error);
        if (error.response?.status === 401) {
          toast.error('Session expirée. Veuillez vous reconnecter.');
        } else if (error.response?.status === 404) {
          toast.error('Entreprise non trouvée.');
        } else if (error.response?.status === 409) {
          toast.error('Impossible de supprimer cette entreprise car elle a des mouvements associés.');
        } else {
          toast.error('Erreur lors de la suppression');
        }
      }
    }
  };

  const handleExportPDF = () => {
    try {
      exportEntreprisesPDF(entreprises);
      toast.success('Export PDF généré avec succès');
    } catch (error) {
      toast.error('Erreur lors de la génération du PDF');
    }
  };

  // Pagination
  const totalPages = Math.ceil(filteredEntreprises.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const currentEntreprises = filteredEntreprises.slice(startIndex, endIndex);

  if (loading) {
    return (
      <ProtectedRoute>
        <Layout>
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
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
              <h1 className="text-2xl font-bold text-gray-900">Entreprises</h1>
              <p className="mt-1 text-sm text-gray-500">
                Gestion des entreprises et de leurs informations
              </p>
            </div>
            <div className="mt-4 sm:mt-0 flex gap-3">
              <button
                onClick={handleExportPDF}
                className="btn-secondary flex items-center gap-2"
              >
                <DocumentArrowDownIcon className="h-4 w-4" />
                Export PDF
              </button>
              <Link href="/entreprises/nouveau" className="btn-primary flex items-center gap-2">
                <PlusIcon className="h-4 w-4" />
                Nouvelle Entreprise
              </Link>
            </div>
          </div>

          {/* Filters */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="relative">
                <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Rechercher par nom, NIF ou secteur..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="input-field pl-10"
                />
              </div>
              <div className="relative">
                <FunnelIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="input-field pl-10"
                >
                  <option value="all">Tous les statuts</option>
                  <option value="ACTIF">Actif</option>
                  <option value="INACTIF">Inactif</option>
                  <option value="SUSPENDU">Suspendu</option>
                </select>
              </div>
            </div>
          </div>

          {/* Results count */}
          <div className="text-sm text-gray-500">
            {filteredEntreprises.length} entreprise(s) trouvée(s)
          </div>

          {/* Table */}
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Entreprise
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      NIF
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Secteur
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Chiffre d'affaires
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Statut
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {currentEntreprises.map((entreprise) => (
                    <tr key={entreprise.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {entreprise.nom}
                          </div>
                          <div className="text-sm text-gray-500">
                            {truncateText(entreprise.adresse, 50)}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {entreprise.nif}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {entreprise.secteurActivite}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatCurrency(entreprise.chiffreAffaireAnnuel)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(entreprise.statut)}`}>
                          {entreprise.statut}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => window.location.href = `/entreprises/${entreprise.id}`}
                            className="text-primary hover:text-primary/80"
                          >
                            <EyeIcon className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => window.location.href = `/entreprises/${entreprise.id}/edit`}
                            className="text-secondary hover:text-secondary/80"
                          >
                            <PencilIcon className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(entreprise.id)}
                            className="text-red-600 hover:text-red-800"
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

            {/* Pagination */}
            {totalPages > 1 && (
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
                totalItems={filteredEntreprises.length}
                itemsPerPage={ITEMS_PER_PAGE}
              />
            )}
          </div>

          {/* Empty state */}
          {filteredEntreprises.length === 0 && (
            <div className="text-center py-12">
              <div className="text-gray-400 mb-4">
                <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Aucune entreprise trouvée
              </h3>
              <p className="text-gray-500 mb-6">
                {searchTerm || statusFilter !== 'all' 
                  ? 'Essayez de modifier vos critères de recherche'
                  : 'Commencez par ajouter votre première entreprise'
                }
              </p>
              {!searchTerm && statusFilter === 'all' && (
                <Link href="/entreprises/nouveau" className="btn-primary">
                  <PlusIcon className="h-4 w-4 mr-2" />
                  Ajouter une entreprise
                </Link>
              )}
            </div>
          )}
        </div>
      </Layout>
    </ProtectedRoute>
  );
}
