'use client';

import { useState, useEffect } from 'react';
import { 
  PlusIcon, 
  MagnifyingGlassIcon,
  PencilIcon,
  TrashIcon,
  EyeIcon,
  FunnelIcon
} from '@heroicons/react/24/outline';
import { mouvementsApi, entreprisesApi } from '@/services/api';
import { MouvementTresorerie, Entreprise } from '@/types';
import { formatCurrency, formatDateTime, getTypeColor, truncateText } from '@/utils';
import Layout from '@/components/Layout';
import toast from 'react-hot-toast';

export default function MouvementsPage() {
  const [mouvements, setMouvements] = useState<MouvementTresorerie[]>([]);
  const [entreprises, setEntreprises] = useState<Entreprise[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('ALL');
  const [filterEntreprise, setFilterEntreprise] = useState('ALL');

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
      } else if (error.response?.status === 500) {
        toast.error('Erreur serveur. Veuillez réessayer plus tard.');
      } else {
        toast.error('Erreur lors de la suppression');
      }
    }
  };

  const getEntrepriseName = (entrepriseId: string) => {
    const entreprise = entreprises.find(e => e.id === entrepriseId);
    return entreprise ? entreprise.nom : 'Entreprise inconnue';
  };

  const filteredMouvements = mouvements.filter(mouvement => {
    const matchesSearch = mouvement.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         getEntrepriseName(mouvement.entrepriseId).toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'ALL' || mouvement.type === filterType;
    const matchesEntreprise = filterEntreprise === 'ALL' || mouvement.entrepriseId === filterEntreprise;
    return matchesSearch && matchesType && matchesEntreprise;
  });

  const totalRecettes = filteredMouvements
    .filter(m => m.type === 'RECETTE')
    .reduce((sum, m) => sum + m.montant, 0);

  const totalDepenses = filteredMouvements
    .filter(m => m.type === 'DEPENSE')
    .reduce((sum, m) => sum + m.montant, 0);

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="sm:flex sm:items-center">
          <div className="sm:flex-auto">
            <h1 className="text-3xl font-bold text-gray-900">Mouvements de Trésorerie</h1>
            <p className="mt-2 text-gray-700">
              Gestion des mouvements financiers (recettes et dépenses)
            </p>
          </div>
          <div className="mt-4 sm:ml-16 sm:mt-0 sm:flex-none">
            <button
              onClick={() => window.location.href = '/mouvements/nouveau'}
              className="btn-primary flex items-center"
            >
              <PlusIcon className="h-5 w-5 mr-2" />
              Nouveau Mouvement
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Total Recettes</h3>
            <p className="text-2xl font-bold text-green-600">{formatCurrency(totalRecettes)}</p>
          </div>
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Total Dépenses</h3>
            <p className="text-2xl font-bold text-red-600">{formatCurrency(totalDepenses)}</p>
          </div>
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Solde</h3>
            <p className={`text-2xl font-bold ${totalRecettes - totalDepenses >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {formatCurrency(totalRecettes - totalDepenses)}
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="mt-8 flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Rechercher par description ou entreprise..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field pl-10"
            />
          </div>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="input-field sm:w-48"
          >
            <option value="ALL">Tous les types</option>
            <option value="RECETTE">Recettes</option>
            <option value="DEPENSE">Dépenses</option>
          </select>
          <select
            value={filterEntreprise}
            onChange={(e) => setFilterEntreprise(e.target.value)}
            className="input-field sm:w-48"
          >
            <option value="ALL">Toutes les entreprises</option>
            {entreprises.map((entreprise) => (
              <option key={entreprise.id} value={entreprise.id}>
                {entreprise.nom}
              </option>
            ))}
          </select>
        </div>

        {/* Table */}
        <div className="mt-8 flow-root">
          <div className="-mx-4 -my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
            <div className="inline-block min-w-full py-2 align-middle sm:px-6 lg:px-8">
              <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
                <table className="min-w-full divide-y divide-gray-300">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Type
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Montant
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Description
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Entreprise
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date
                      </th>
                      <th className="relative px-6 py-3">
                        <span className="sr-only">Actions</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredMouvements.map((mouvement) => (
                      <tr key={mouvement.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getTypeColor(mouvement.type)}`}>
                            {mouvement.type}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {formatCurrency(mouvement.montant)}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900">
                          {mouvement.description ? truncateText(mouvement.description, 50) : '-'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {getEntrepriseName(mouvement.entrepriseId)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {formatDateTime(mouvement.dateMouvement)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <div className="flex items-center justify-end space-x-2">
                            <button
                              onClick={() => window.location.href = `/mouvements/${mouvement.id}`}
                              className="text-primary-600 hover:text-primary-900"
                            >
                              <EyeIcon className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => window.location.href = `/mouvements/${mouvement.id}/modifier`}
                              className="text-secondary-600 hover:text-secondary-900"
                            >
                              <PencilIcon className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(mouvement.id)}
                              className="text-red-600 hover:text-red-900"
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
            </div>
          </div>
        </div>

        {filteredMouvements.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500">Aucun mouvement trouvé</p>
          </div>
        )}
      </div>
    </Layout>
  );
}
