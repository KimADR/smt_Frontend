'use client';

import { useState, useEffect } from 'react';
import { 
  PlusIcon, 
  MagnifyingGlassIcon, 
  FunnelIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon
} from '@heroicons/react/24/outline';
import Link from 'next/link';
import Layout from '@/components/Layout';
import ProtectedRoute from '@/components/ProtectedRoute';
import Pagination from '@/components/Pagination';
import { utilisateursApi } from '@/services/api';
import { Utilisateur } from '@/types';
import { formatDate, getRoleColor, truncateText } from '@/utils';
import toast from 'react-hot-toast';

const ITEMS_PER_PAGE = 10;

export default function UtilisateursPage() {
  const [utilisateurs, setUtilisateurs] = useState<Utilisateur[]>([]);
  const [filteredUtilisateurs, setFilteredUtilisateurs] = useState<Utilisateur[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    fetchUtilisateurs();
  }, []);

  useEffect(() => {
    filterUtilisateurs();
  }, [utilisateurs, searchTerm, roleFilter]);

  const fetchUtilisateurs = async () => {
    try {
      const response = await utilisateursApi.getAll();
      setUtilisateurs(response.data || []);
    } catch (error: any) {
      console.error('Error fetching utilisateurs:', error);
      if (error.response?.status === 401) {
        toast.error('Session expirée. Veuillez vous reconnecter.');
      } else if (error.response?.status === 500) {
        toast.error('Erreur serveur. Veuillez réessayer plus tard.');
      } else {
        toast.error('Erreur lors du chargement des utilisateurs');
      }
    } finally {
      setLoading(false);
    }
  };

  const filterUtilisateurs = () => {
    let filtered = utilisateurs;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(utilisateur =>
        utilisateur.nomComplet.toLowerCase().includes(searchTerm.toLowerCase()) ||
        utilisateur.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        utilisateur.telephone.includes(searchTerm)
      );
    }

    // Role filter
    if (roleFilter !== 'all') {
      filtered = filtered.filter(utilisateur => utilisateur.role === roleFilter);
    }

    setFilteredUtilisateurs(filtered);
    setCurrentPage(1); // Reset to first page when filtering
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cet utilisateur ?')) {
      try {
        await utilisateursApi.delete(id);
        toast.success('Utilisateur supprimé avec succès');
        fetchUtilisateurs();
      } catch (error: any) {
        console.error('Error deleting utilisateur:', error);
        if (error.response?.status === 401) {
          toast.error('Session expirée. Veuillez vous reconnecter.');
        } else if (error.response?.status === 404) {
          toast.error('Utilisateur non trouvé.');
        } else if (error.response?.status === 409) {
          toast.error('Impossible de supprimer cet utilisateur car il a des données associées.');
        } else if (error.response?.status === 500) {
          toast.error('Erreur serveur. Veuillez réessayer plus tard.');
        } else {
          toast.error('Erreur lors de la suppression');
        }
      }
    }
  };

  // Pagination
  const totalPages = Math.ceil(filteredUtilisateurs.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const currentUtilisateurs = filteredUtilisateurs.slice(startIndex, endIndex);

  if (loading) {
    return (
      <ProtectedRoute requiredRole="ADMIN_FISCAL">
        <Layout>
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
          </div>
        </Layout>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute requiredRole="ADMIN_FISCAL">
      <Layout>
        <div className="space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Utilisateurs</h1>
              <p className="mt-1 text-sm text-gray-500">
                Gestion des utilisateurs du système
              </p>
            </div>
            <div className="mt-4 sm:mt-0">
              <Link href="/utilisateurs/nouveau" className="btn-primary flex items-center gap-2">
                <PlusIcon className="h-4 w-4" />
                Nouvel Utilisateur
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
                  placeholder="Rechercher par nom, email ou téléphone..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="input-field pl-10"
                />
              </div>
              <div className="relative">
                <FunnelIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  className="input-field pl-10"
                >
                  <option value="all">Tous les rôles</option>
                  <option value="ADMIN_FISCAL">Administrateur Fiscal</option>
                  <option value="AGENT_FISCAL">Agent Fiscal</option>
                  <option value="ENTREPRISE">Entreprise</option>
                </select>
              </div>
            </div>
          </div>

          {/* Results count */}
          <div className="text-sm text-gray-500">
            {filteredUtilisateurs.length} utilisateur(s) trouvé(s)
          </div>

          {/* Table */}
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Utilisateur
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Email
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Téléphone
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Rôle
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date de création
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {currentUtilisateurs.map((utilisateur) => (
                    <tr key={utilisateur.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {utilisateur.nomComplet}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {utilisateur.email}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {utilisateur.telephone}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getRoleColor(utilisateur.role)}`}>
                          {utilisateur.role}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatDate(utilisateur.dateCreation)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => window.location.href = `/utilisateurs/${utilisateur.id}`}
                            className="text-primary hover:text-primary/80"
                          >
                            <EyeIcon className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => window.location.href = `/utilisateurs/${utilisateur.id}/edit`}
                            className="text-secondary hover:text-secondary/80"
                          >
                            <PencilIcon className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(utilisateur.id)}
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
                totalItems={filteredUtilisateurs.length}
                itemsPerPage={ITEMS_PER_PAGE}
              />
            )}
          </div>

          {/* Empty state */}
          {filteredUtilisateurs.length === 0 && (
            <div className="text-center py-12">
              <div className="text-gray-400 mb-4">
                <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                </svg>
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Aucun utilisateur trouvé
              </h3>
              <p className="text-gray-500 mb-6">
                {searchTerm || roleFilter !== 'all' 
                  ? 'Essayez de modifier vos critères de recherche'
                  : 'Commencez par ajouter votre premier utilisateur'
                }
              </p>
              {!searchTerm && roleFilter === 'all' && (
                <Link href="/utilisateurs/nouveau" className="btn-primary">
                  <PlusIcon className="h-4 w-4 mr-2" />
                  Ajouter un utilisateur
                </Link>
              )}
            </div>
          )}
        </div>
      </Layout>
    </ProtectedRoute>
  );
}
