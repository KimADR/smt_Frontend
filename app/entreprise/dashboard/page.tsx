'use client';

import { useState, useEffect } from 'react';
import { 
  BuildingOfficeIcon, 
  CurrencyDollarIcon, 
  DocumentTextIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  BanknotesIcon,
  ClockIcon,
  UserIcon
} from '@heroicons/react/24/outline';
import Layout from '@/components/Layout';
import ProtectedRoute from '@/components/ProtectedRoute';
import { entreprisesApi, mouvementsApi, rapportsApi } from '@/services/api';
import { Entreprise, MouvementTresorerie, RapportSMT } from '@/types';
import { formatCurrency } from '@/utils';
import { useAuth } from '@/contexts/AuthContext';
import toast from 'react-hot-toast';

export default function EntrepriseDashboardPage() {
  const { user } = useAuth();
  const [entreprise, setEntreprise] = useState<Entreprise | null>(null);
  const [stats, setStats] = useState({
    mouvements: 0,
    rapports: 0,
    totalRevenues: 0,
    totalDepenses: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;

      try {
        // Fetch user's entreprise
        const entreprises = await entreprisesApi.getAll();
        const userEntreprise = entreprises.find(e => e.utilisateur?.id === user.id);
        
        if (!userEntreprise) {
          toast.error('Aucune entreprise associée à votre compte');
          return;
        }

        setEntreprise(userEntreprise);

        // Fetch movements for this entreprise
        const mouvements = await mouvementsApi.getAll();
        const entrepriseMouvements = mouvements.filter(m => m.entrepriseId === userEntreprise.id);

        // Fetch reports for this entreprise
        const rapports = await rapportsApi.getAll();
        const entrepriseRapports = rapports.filter(r => r.entrepriseId === userEntreprise.id);

        const totalRevenues = entrepriseMouvements
          .filter(m => m.type === 'RECETTE')
          .reduce((sum, m) => sum + Number(m.montant), 0);

        const totalDepenses = entrepriseMouvements
          .filter(m => m.type === 'DEPENSE')
          .reduce((sum, m) => sum + Number(m.montant), 0);

        setStats({
          mouvements: entrepriseMouvements.length,
          rapports: entrepriseRapports.length,
          totalRevenues,
          totalDepenses,
        });
      } catch (error) {
        toast.error('Erreur lors du chargement des données');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  if (loading) {
    return (
      <ProtectedRoute requiredRole="ENTREPRISE">
        <Layout>
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
          </div>
        </Layout>
      </ProtectedRoute>
    );
  }

  if (!entreprise) {
    return (
      <ProtectedRoute requiredRole="ENTREPRISE">
        <Layout>
          <div className="text-center py-12">
            <p className="text-gray-500">Aucune entreprise associée à votre compte</p>
          </div>
        </Layout>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute requiredRole="ENTREPRISE">
      <Layout>
        <div className="space-y-6">
          {/* Header */}
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Tableau de Bord Entreprise</h1>
            <p className="mt-1 text-sm text-gray-500">
              Bienvenue, {user?.nomComplet} - {entreprise.nom}
            </p>
          </div>

          {/* Company Info Card */}
          <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
            <div className="flex items-center mb-4">
              <BuildingOfficeIcon className="h-8 w-8 text-blue-500 mr-3" />
              <h2 className="text-xl font-semibold text-gray-900">Informations de l'entreprise</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-500">Nom de l'entreprise</p>
                <p className="font-medium">{entreprise.nom}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">NIF</p>
                <p className="font-medium">{entreprise.nif}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Secteur d'activité</p>
                <p className="font-medium">{entreprise.secteurActivite}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Statut</p>
                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                  entreprise.statut === 'ACTIF' ? 'bg-green-100 text-green-800' :
                  entreprise.statut === 'INACTIF' ? 'bg-red-100 text-red-800' :
                  'bg-yellow-100 text-yellow-800'
                }`}>
                  {entreprise.statut}
                </span>
              </div>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <CurrencyDollarIcon className="h-6 w-6 text-gray-400" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        Mouvements
                      </dt>
                      <dd className="text-lg font-medium text-gray-900">
                        {stats.mouvements}
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <DocumentTextIcon className="h-6 w-6 text-gray-400" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        Rapports SMT
                      </dt>
                      <dd className="text-lg font-medium text-gray-900">
                        {stats.rapports}
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <UserIcon className="h-6 w-6 text-gray-400" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        Responsable
                      </dt>
                      <dd className="text-lg font-medium text-gray-900">
                        {user?.nomComplet}
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <BanknotesIcon className="h-6 w-6 text-gray-400" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        CA Annuel
                      </dt>
                      <dd className="text-lg font-medium text-gray-900">
                        {formatCurrency(entreprise.chiffreAffaireAnnuel)}
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Financial Summary */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <ArrowTrendingUpIcon className="h-6 w-6 text-green-400" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        Total Recettes
                      </dt>
                      <dd className="text-lg font-medium text-green-600">
                        {formatCurrency(stats.totalRevenues)}
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <ArrowTrendingDownIcon className="h-6 w-6 text-red-400" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        Total Dépenses
                      </dt>
                      <dd className="text-lg font-medium text-red-600">
                        {formatCurrency(stats.totalDepenses)}
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <BanknotesIcon className="h-6 w-6 text-blue-400" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        Solde
                      </dt>
                      <dd className={`text-lg font-medium ${
                        stats.totalRevenues - stats.totalDepenses >= 0 
                          ? 'text-green-600' 
                          : 'text-red-600'
                      }`}>
                        {formatCurrency(stats.totalRevenues - stats.totalDepenses)}
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Actions Rapides</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <button
                onClick={() => window.location.href = '/mouvements/nouveau'}
                className="flex items-center justify-center px-4 py-3 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors duration-200"
              >
                <CurrencyDollarIcon className="h-5 w-5 mr-2" />
                Nouveau Mouvement
              </button>
              <button
                onClick={() => window.location.href = '/rapports/nouveau'}
                className="flex items-center justify-center px-4 py-3 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors duration-200"
              >
                <DocumentTextIcon className="h-5 w-5 mr-2" />
                Nouveau Rapport
              </button>
              <button
                onClick={() => window.location.href = '/mouvements'}
                className="flex items-center justify-center px-4 py-3 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors duration-200"
              >
                <ClockIcon className="h-5 w-5 mr-2" />
                Voir Mouvements
              </button>
            </div>
          </div>
        </div>
      </Layout>
    </ProtectedRoute>
  );
}
