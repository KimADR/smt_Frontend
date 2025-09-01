'use client';

import { useState, useEffect } from 'react';
import { 
  PlusIcon, 
  MagnifyingGlassIcon,
  PencilIcon,
  TrashIcon,
  EyeIcon,
  CheckCircleIcon,
  XCircleIcon
} from '@heroicons/react/24/outline';
import { rapportsApi, entreprisesApi } from '@/services/api';
import { RapportSMT, Entreprise } from '@/types';
import { formatCurrency, formatDate, truncateText } from '@/utils';
import Layout from '@/components/Layout';
import toast from 'react-hot-toast';

export default function RapportsPage() {
  const [rapports, setRapports] = useState<RapportSMT[]>([]);
  const [entreprises, setEntreprises] = useState<Entreprise[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterEntreprise, setFilterEntreprise] = useState('ALL');
  const [filterValidation, setFilterValidation] = useState('ALL');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [rapportsResponse, entreprisesResponse] = await Promise.all([
        rapportsApi.getAll(),
        entreprisesApi.getAll()
      ]);
      setRapports(rapportsResponse.data);
      setEntreprises(entreprisesResponse.data);
    } catch (error) {
      toast.error('Erreur lors du chargement des données');
      console.error('Error fetching data:', error);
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
    } catch (error) {
      toast.error('Erreur lors de la suppression');
      console.error('Error deleting rapport:', error);
    }
  };

  const getEntrepriseName = (entrepriseId: string) => {
    const entreprise = entreprises.find(e => e.id === entrepriseId);
    return entreprise ? entreprise.nom : 'Entreprise inconnue';
  };

  const filteredRapports = rapports.filter(rapport => {
    const matchesSearch = getEntrepriseName(rapport.entrepriseId).toLowerCase().includes(searchTerm.toLowerCase());
    const matchesEntreprise = filterEntreprise === 'ALL' || rapport.entrepriseId === filterEntreprise;
    const matchesValidation = filterValidation === 'ALL' || 
      (filterValidation === 'VALIDATED' && rapport.valideParAgent) ||
      (filterValidation === 'PENDING' && !rapport.valideParAgent);
    return matchesSearch && matchesEntreprise && matchesValidation;
  });

  const totalRecettes = filteredRapports.reduce((sum, r) => sum + r.totalRecettes, 0);
  const totalDepenses = filteredRapports.reduce((sum, r) => sum + r.totalDepenses, 0);
  const totalSolde = totalRecettes - totalDepenses;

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
            <h1 className="text-3xl font-bold text-gray-900">Rapports SMT</h1>
            <p className="mt-2 text-gray-700">
              Gestion des rapports de suivi mensuel de trésorerie
            </p>
          </div>
          <div className="mt-4 sm:ml-16 sm:mt-0 sm:flex-none">
            <button
              onClick={() => window.location.href = '/rapports/nouveau'}
              className="btn-primary flex items-center"
            >
              <PlusIcon className="h-5 w-5 mr-2" />
              Nouveau Rapport
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Total Rapports</h3>
            <p className="text-2xl font-bold text-blue-600">{filteredRapports.length}</p>
          </div>
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Total Recettes</h3>
            <p className="text-2xl font-bold text-green-600">{formatCurrency(totalRecettes)}</p>
          </div>
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Total Dépenses</h3>
            <p className="text-2xl font-bold text-red-600">{formatCurrency(totalDepenses)}</p>
          </div>
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Solde Global</h3>
            <p className={`text-2xl font-bold ${totalSolde >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {formatCurrency(totalSolde)}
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
              placeholder="Rechercher par entreprise..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field pl-10"
            />
          </div>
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
          <select
            value={filterValidation}
            onChange={(e) => setFilterValidation(e.target.value)}
            className="input-field sm:w-48"
          >
            <option value="ALL">Tous les statuts</option>
            <option value="VALIDATED">Validés</option>
            <option value="PENDING">En attente</option>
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
                        Entreprise
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Période
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Recettes
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Dépenses
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Solde
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Statut
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date Génération
                      </th>
                      <th className="relative px-6 py-3">
                        <span className="sr-only">Actions</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredRapports.map((rapport) => (
                      <tr key={rapport.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {getEntrepriseName(rapport.entrepriseId)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {formatDate(rapport.periodeDebut)} - {formatDate(rapport.periodeFin)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-green-600 font-medium">
                          {formatCurrency(rapport.totalRecettes)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-red-600 font-medium">
                          {formatCurrency(rapport.totalDepenses)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <span className={rapport.solde >= 0 ? 'text-green-600' : 'text-red-600'}>
                            {formatCurrency(rapport.solde)}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {rapport.valideParAgent ? (
                            <span className="inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full text-green-600 bg-green-100">
                              <CheckCircleIcon className="h-3 w-3 mr-1" />
                              Validé
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full text-yellow-600 bg-yellow-100">
                              <XCircleIcon className="h-3 w-3 mr-1" />
                              En attente
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {formatDate(rapport.dateGeneration)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <div className="flex items-center justify-end space-x-2">
                            <button
                              onClick={() => window.location.href = `/rapports/${rapport.id}`}
                              className="text-primary-600 hover:text-primary-900"
                            >
                              <EyeIcon className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => window.location.href = `/rapports/${rapport.id}/modifier`}
                              className="text-secondary-600 hover:text-secondary-900"
                            >
                              <PencilIcon className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(rapport.id)}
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

        {filteredRapports.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500">Aucun rapport trouvé</p>
          </div>
        )}
      </div>
    </Layout>
  );
}
