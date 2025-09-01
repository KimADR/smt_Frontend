'use client';

import { useState, useEffect } from 'react';
import { 
  DocumentTextIcon, 
  BuildingOfficeIcon, 
  CheckCircleIcon,
  ClockIcon,
  ExclamationTriangleIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  UserGroupIcon
} from '@heroicons/react/24/outline';
import Layout from '@/components/Layout';
import ProtectedRoute from '@/components/ProtectedRoute';
import { entreprisesApi, rapportsApi, utilisateursApi } from '@/services/api';
import { Entreprise, RapportSMT, Utilisateur } from '@/types';
import { formatCurrency } from '@/utils';
import { useAuth } from '@/contexts/AuthContext';
import toast from 'react-hot-toast';

export default function AgentDashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    entreprises: 0,
    rapports: 0,
    rapportsEnAttente: 0,
    rapportsValides: 0,
    totalRecettes: 0,
    totalDepenses: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [entreprises, rapports, utilisateurs] = await Promise.all([
          entreprisesApi.getAll(),
          rapportsApi.getAll(),
          utilisateursApi.getAll(),
        ]);

        const rapportsEnAttente = rapports.filter(r => !r.valideParAgent);
        const rapportsValides = rapports.filter(r => r.valideParAgent);

        const totalRecettes = rapports.reduce((sum, r) => sum + r.totalRecettes, 0);
        const totalDepenses = rapports.reduce((sum, r) => sum + r.totalDepenses, 0);

        setStats({
          entreprises: entreprises.length,
          rapports: rapports.length,
          rapportsEnAttente: rapportsEnAttente.length,
          rapportsValides: rapportsValides.length,
          totalRecettes,
          totalDepenses,
        });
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
      <ProtectedRoute requiredRole="AGENT_FISCAL">
        <Layout>
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
          </div>
        </Layout>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute requiredRole="AGENT_FISCAL">
      <Layout>
        <div className="space-y-6">
          {/* Header */}
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Tableau de Bord Agent Fiscal</h1>
            <p className="mt-1 text-sm text-gray-500">
              Bienvenue, {user?.nomComplet} - Gestion des rapports et validations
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
                    <DocumentTextIcon className="h-6 w-6 text-gray-400" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        Total Rapports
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
                    <ExclamationTriangleIcon className="h-6 w-6 text-yellow-400" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        En Attente
                      </dt>
                      <dd className="text-lg font-medium text-yellow-600">
                        {stats.rapportsEnAttente}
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
                    <CheckCircleIcon className="h-6 w-6 text-green-400" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        Validés
                      </dt>
                      <dd className="text-lg font-medium text-green-600">
                        {stats.rapportsValides}
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Financial Overview */}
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
                        {formatCurrency(stats.totalRecettes)}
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
                    <UserGroupIcon className="h-6 w-6 text-blue-400" />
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
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Actions Rapides</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <button
                onClick={() => window.location.href = '/rapports'}
                className="flex items-center justify-center px-4 py-3 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors duration-200"
              >
                <DocumentTextIcon className="h-5 w-5 mr-2" />
                Gérer les Rapports
              </button>
              <button
                onClick={() => window.location.href = '/entreprises'}
                className="flex items-center justify-center px-4 py-3 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors duration-200"
              >
                <BuildingOfficeIcon className="h-5 w-5 mr-2" />
                Voir les Entreprises
              </button>
              <button
                onClick={() => window.location.href = '/audit'}
                className="flex items-center justify-center px-4 py-3 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors duration-200"
              >
                <ClockIcon className="h-5 w-5 mr-2" />
                Journal d'Audit
              </button>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Activité Récente</h3>
            <div className="text-center text-gray-500 py-8">
              <ClockIcon className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p>Fonctionnalité d'activité récente à implémenter</p>
              <p className="text-sm mt-2">Historique des validations et actions récentes</p>
            </div>
          </div>
        </div>
      </Layout>
    </ProtectedRoute>
  );
}
