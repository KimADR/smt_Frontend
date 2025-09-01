'use client';

import { useState, useEffect } from 'react';
import { 
  BuildingOfficeIcon, 
  UserGroupIcon, 
  CurrencyDollarIcon, 
  DocumentTextIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  BanknotesIcon,
  ClockIcon
} from '@heroicons/react/24/outline';
import Layout from '@/components/Layout';
import ProtectedRoute from '@/components/ProtectedRoute';
import DashboardCharts from '@/components/DashboardCharts';
import ApiTest from '@/components/ApiTest';
import { entreprisesApi, utilisateursApi, mouvementsApi, rapportsApi } from '@/services/api';
import { Entreprise, Utilisateur, MouvementTresorerie, RapportSMT } from '@/types';
import { formatCurrency } from '@/utils';
import toast from 'react-hot-toast';

export default function DashboardPage() {
  const [stats, setStats] = useState({
    entreprises: 0,
    utilisateurs: 0,
    mouvements: 0,
    rapports: 0,
    totalRevenues: 0,
    totalDepenses: 0,
  });
  const [mouvements, setMouvements] = useState<MouvementTresorerie[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [entreprisesResponse, utilisateursResponse, mouvementsResponse, rapportsResponse] = await Promise.all([
          entreprisesApi.getAll(),
          utilisateursApi.getAll(),
          mouvementsApi.getAll(),
          rapportsApi.getAll(),
        ]);

        const entreprises = entreprisesResponse.data || [];
        const utilisateurs = utilisateursResponse.data || [];
        const mouvementsData = mouvementsResponse.data || [];
        const rapports = rapportsResponse.data || [];

        const totalRevenues = mouvementsData
          .filter(m => m.type === 'RECETTE')
          .reduce((sum, m) => sum + Number(m.montant), 0);

        const totalDepenses = mouvementsData
          .filter(m => m.type === 'DEPENSE')
          .reduce((sum, m) => sum + Number(m.montant), 0);

        setStats({
          entreprises: entreprises.length,
          utilisateurs: utilisateurs.length,
          mouvements: mouvementsData.length,
          rapports: rapports.length,
          totalRevenues,
          totalDepenses,
        });

        setMouvements(mouvementsData);
      } catch (error) {
        toast.error('Erreur lors du chargement des données');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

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
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Tableau de Bord</h1>
            <p className="mt-1 text-sm text-gray-500">
              Vue d'ensemble du système de management de trésorerie
            </p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <BuildingOfficeIcon className="h-6 w-6 text-gray-400" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        Entreprises
                      </dt>
                      <dd className="text-lg font-medium text-gray-900">
                        {stats.entreprises}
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
                    <UserGroupIcon className="h-6 w-6 text-gray-400" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        Utilisateurs
                      </dt>
                      <dd className="text-lg font-medium text-gray-900">
                        {stats.utilisateurs}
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

          {/* Charts Section */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Analyses et Graphiques</h3>
            {mouvements.length > 0 ? (
              <DashboardCharts mouvements={mouvements} />
            ) : (
              <div className="text-center text-gray-500 py-8">
                <ClockIcon className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p>Aucun mouvement disponible pour les graphiques</p>
                <p className="text-sm mt-2">Les graphiques s'afficheront une fois que des mouvements seront ajoutés</p>
              </div>
            )}
          </div>

          {/* API Test Section */}
          <ApiTest />
        </div>
      </Layout>
    </ProtectedRoute>
  );
}
