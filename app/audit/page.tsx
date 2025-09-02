'use client';

import { useState, useEffect, useRef } from 'react';
import { 
  MagnifyingGlassIcon,
  EyeIcon,
  ClockIcon,
  UserIcon,
  ClipboardDocumentListIcon,
  CalendarIcon,
  InformationCircleIcon
} from '@heroicons/react/24/outline';
import { auditsApi, utilisateursApi } from '@/services/api';
import { JournalAudit, Utilisateur } from '@/types';
import { formatDateTime, truncateText } from '@/utils';
import Layout from '@/components/Layout';
import ProtectedRoute from '@/components/ProtectedRoute';
import PdfExport from '@/components/PdfExport';
import toast from 'react-hot-toast';

export default function AuditPage() {
  const [audits, setAudits] = useState<JournalAudit[]>([]);
  const [utilisateurs, setUtilisateurs] = useState<Utilisateur[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterUtilisateur, setFilterUtilisateur] = useState('ALL');
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [auditsResponse, utilisateursResponse] = await Promise.all([
        auditsApi.getAll(),
        utilisateursApi.getAll()
      ]);
      setAudits(auditsResponse.data || []);
      setUtilisateurs(utilisateursResponse.data || []);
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

  const filteredAudits = audits.filter(audit => {
    const matchesSearch = audit.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         audit.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         audit.utilisateur?.nomComplet.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesUtilisateur = filterUtilisateur === 'ALL' || audit.utilisateurId === filterUtilisateur;
    return matchesSearch && matchesUtilisateur;
  });

  // Trier par date décroissante (plus récent en premier)
  const sortedAudits = [...filteredAudits].sort((a, b) => 
    new Date(b.dateAction).getTime() - new Date(a.dateAction).getTime()
  );

  const getActionBadge = (action: string) => {
    switch (action.toLowerCase()) {
      case 'create':
      case 'créer':
        return 'smt-badge-success';
      case 'update':
      case 'modifier':
        return 'smt-badge-info';
      case 'delete':
      case 'supprimer':
        return 'smt-badge-error';
      case 'login':
      case 'connexion':
        return 'smt-badge-warning';
      default:
        return 'smt-badge-info';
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
              <h1 className="smt-header-title">Journal d'Audit</h1>
              <p className="smt-header-subtitle">
                Historique des actions effectuées dans le système SMT
              </p>
            </div>
            <div className="mt-4 sm:mt-0">
              <PdfExport
                title="Journal d'Audit SMT"
                contentRef={contentRef}
                filename="journal_audit_smt"
              />
            </div>
          </div>

          {/* Statistiques */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            <div className="smt-stat-card">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="h-12 w-12 rounded-lg bg-indigo-100 flex items-center justify-center">
                    <ClipboardDocumentListIcon className="h-6 w-6 text-indigo-600" />
                  </div>
                </div>
                <div className="ml-4 flex-1">
                  <p className="smt-stat-label">Total Actions</p>
                  <p className="smt-stat-value">{sortedAudits.length}</p>
                  <div className="flex items-center mt-1">
                    <span className="smt-stat-change smt-stat-change-positive">
                      Journal complet
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="smt-stat-card">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="h-12 w-12 rounded-lg bg-green-100 flex items-center justify-center">
                    <UserIcon className="h-6 w-6 text-green-600" />
                  </div>
                </div>
                <div className="ml-4 flex-1">
                  <p className="smt-stat-label">Utilisateurs Actifs</p>
                  <p className="smt-stat-value">
                    {new Set(sortedAudits.map(a => a.utilisateurId)).size}
                  </p>
                  <div className="flex items-center mt-1">
                    <span className="smt-stat-change smt-stat-change-positive">
                      Utilisateurs uniques
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="smt-stat-card">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="h-12 w-12 rounded-lg bg-blue-100 flex items-center justify-center">
                    <ClockIcon className="h-6 w-6 text-blue-600" />
                  </div>
                </div>
                <div className="ml-4 flex-1">
                  <p className="smt-stat-label">Dernière Action</p>
                  <p className="text-sm font-semibold text-gray-900">
                    {sortedAudits.length > 0 ? formatDateTime(sortedAudits[0].dateAction) : 'Aucune'}
                  </p>
                  <div className="flex items-center mt-1">
                    <span className="smt-stat-change smt-stat-change-info">
                      Activité récente
                    </span>
                  </div>
                </div>
              </div>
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
                placeholder="Rechercher par action, description ou utilisateur..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="smt-input pl-10"
              />
            </div>
            <select
              value={filterUtilisateur}
              onChange={(e) => setFilterUtilisateur(e.target.value)}
              className="smt-select sm:w-48"
            >
              <option value="ALL">Tous les utilisateurs</option>
              {utilisateurs.map((utilisateur) => (
                <option key={utilisateur.id} value={utilisateur.id}>
                  {utilisateur.nomComplet}
                </option>
              ))}
            </select>
            <div className="flex items-center space-x-2 text-sm text-gray-500 sm:ml-4">
              <InformationCircleIcon className="h-5 w-5" />
              <span>{filteredAudits.length} action(s) trouvée(s)</span>
            </div>
          </div>

          {/* Tableau des audits */}
          <div className="smt-card" ref={contentRef}>
            <div className="smt-card-header">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="smt-card-title">Historique des Actions</h3>
                  <p className="smt-card-subtitle">
                    Journal complet des activités du système
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <ClockIcon className="h-5 w-5 text-gray-400" />
                  <span className="text-sm text-gray-500">
                    Trié par date (plus récent)
                  </span>
                </div>
              </div>
            </div>

            {sortedAudits.length === 0 ? (
              <div className="text-center py-12">
                <div className="mx-auto h-24 w-24 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                  <ClipboardDocumentListIcon className="h-12 w-12 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">Aucune action trouvée</h3>
                <p className="text-gray-500">
                  {searchTerm || filterUtilisateur !== 'ALL'
                    ? 'Aucune action ne correspond à vos critères de recherche'
                    : 'Le journal d\'audit sera rempli au fur et à mesure des actions'
                  }
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="smt-table">
                  <thead>
                    <tr>
                      <th>Action</th>
                      <th>Utilisateur</th>
                      <th>Description</th>
                      <th>Date</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sortedAudits.map((audit) => (
                      <tr key={audit.id} className="hover:bg-gray-50">
                        <td>
                          <div className="flex items-center space-x-2">
                            <span className={`smt-badge ${getActionBadge(audit.action)}`}>
                              {audit.action}
                            </span>
                          </div>
                        </td>
                        <td>
                          <div className="flex items-center space-x-2">
                            <UserIcon className="h-4 w-4 text-gray-400" />
                            <span className="text-sm text-gray-900">
                              {audit.utilisateur?.nomComplet || 'Utilisateur inconnu'}
                            </span>
                          </div>
                        </td>
                        <td>
                          <div className="max-w-xs">
                            <p className="text-sm text-gray-900 truncate">
                              {audit.description || 'Aucune description'}
                            </p>
                            {audit.details && (
                              <p className="text-xs text-gray-500 truncate">
                                {truncateText(audit.details, 60)}
                              </p>
                            )}
                          </div>
                        </td>
                        <td>
                          <div className="flex items-center space-x-2">
                            <CalendarIcon className="h-4 w-4 text-gray-400" />
                            <span className="text-sm text-gray-900">
                              {formatDateTime(audit.dateAction)}
                            </span>
                          </div>
                        </td>
                                                 <td>
                           <div className="flex items-center space-x-1">
                             <button
                               className="smt-btn-action smt-btn-action-primary"
                               title="Voir les détails"
                               onClick={() => {
                                 // Afficher les détails dans une modal ou une page dédiée
                                 alert(`Détails de l'action:\n\nAction: ${audit.action}\nUtilisateur: ${audit.utilisateur?.nomComplet}\nDescription: ${audit.description}\nDétails: ${audit.details || 'Aucun détail'}\nDate: ${formatDateTime(audit.dateAction)}`);
                               }}
                             >
                               <EyeIcon className="h-4 w-4" />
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
