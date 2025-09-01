'use client';

import { useState, useEffect } from 'react';
import { 
  MagnifyingGlassIcon,
  EyeIcon,
  ClockIcon,
  UserIcon
} from '@heroicons/react/24/outline';
import { auditsApi, utilisateursApi } from '@/services/api';
import { JournalAudit, Utilisateur } from '@/types';
import { formatDateTime, truncateText } from '@/utils';
import Layout from '@/components/Layout';
import toast from 'react-hot-toast';

export default function AuditPage() {
  const [audits, setAudits] = useState<JournalAudit[]>([]);
  const [utilisateurs, setUtilisateurs] = useState<Utilisateur[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterUtilisateur, setFilterUtilisateur] = useState('ALL');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [auditsResponse, utilisateursResponse] = await Promise.all([
        auditsApi.getAll(),
        utilisateursApi.getAll()
      ]);
      setAudits(auditsResponse.data);
      setUtilisateurs(utilisateursResponse.data);
    } catch (error) {
      toast.error('Erreur lors du chargement des données');
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getUtilisateurName = (utilisateurId: string) => {
    const utilisateur = utilisateurs.find(u => u.id === utilisateurId);
    return utilisateur ? utilisateur.nomComplet : 'Utilisateur inconnu';
  };

  const filteredAudits = audits.filter(audit => {
    const matchesSearch = audit.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         audit.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         getUtilisateurName(audit.utilisateurId).toLowerCase().includes(searchTerm.toLowerCase());
    const matchesUtilisateur = filterUtilisateur === 'ALL' || audit.utilisateurId === filterUtilisateur;
    return matchesSearch && matchesUtilisateur;
  });

  // Trier par date décroissante (plus récent en premier)
  const sortedAudits = [...filteredAudits].sort((a, b) => 
    new Date(b.dateAction).getTime() - new Date(a.dateAction).getTime()
  );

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
            <h1 className="text-3xl font-bold text-gray-900">Journal d'Audit</h1>
            <p className="mt-2 text-gray-700">
              Historique des actions effectuées dans le système
            </p>
          </div>
        </div>

        {/* Summary Card */}
        <div className="mt-8">
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center">
              <ClockIcon className="h-8 w-8 text-primary-600 mr-4" />
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Total Actions</h3>
                <p className="text-2xl font-bold text-primary-600">{sortedAudits.length}</p>
              </div>
            </div>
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
              placeholder="Rechercher par action, description ou utilisateur..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field pl-10"
            />
          </div>
          <select
            value={filterUtilisateur}
            onChange={(e) => setFilterUtilisateur(e.target.value)}
            className="input-field sm:w-48"
          >
            <option value="ALL">Tous les utilisateurs</option>
            {utilisateurs.map((utilisateur) => (
              <option key={utilisateur.id} value={utilisateur.id}>
                {utilisateur.nomComplet}
              </option>
            ))}
          </select>
        </div>

        {/* Audit Log */}
        <div className="mt-8 flow-root">
          <div className="-mx-4 -my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
            <div className="inline-block min-w-full py-2 align-middle sm:px-6 lg:px-8">
              <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
                <table className="min-w-full divide-y divide-gray-300">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Action
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Description
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Utilisateur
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
                    {sortedAudits.map((audit) => (
                      <tr key={audit.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="h-8 w-8 flex-shrink-0">
                              <div className="h-8 w-8 rounded-full bg-primary-100 flex items-center justify-center">
                                <span className="text-sm font-medium text-primary-600">
                                  {audit.action.charAt(0).toUpperCase()}
                                </span>
                              </div>
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900">
                                {audit.action}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900">
                          {audit.description ? truncateText(audit.description, 100) : '-'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="h-8 w-8 flex-shrink-0">
                              <div className="h-8 w-8 rounded-full bg-secondary-100 flex items-center justify-center">
                                <UserIcon className="h-4 w-4 text-secondary-600" />
                              </div>
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900">
                                {getUtilisateurName(audit.utilisateurId)}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {formatDateTime(audit.dateAction)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <button
                            onClick={() => window.location.href = `/audit/${audit.id}`}
                            className="text-primary-600 hover:text-primary-900"
                          >
                            <EyeIcon className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        {sortedAudits.length === 0 && (
          <div className="text-center py-12">
            <ClockIcon className="h-12 w-12 mx-auto mb-4 text-gray-300" />
            <p className="text-gray-500">Aucune action d'audit trouvée</p>
          </div>
        )}
      </div>
    </Layout>
  );
}
