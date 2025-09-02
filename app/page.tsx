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
  ClockIcon,
  ChartBarIcon,
  PlusIcon
} from '@heroicons/react/24/outline';
import Layout from '@/components/Layout';
import ProtectedRoute from '@/components/ProtectedRoute';
import DashboardCharts from '@/components/DashboardCharts';
import { entreprisesApi, utilisateursApi, mouvementsApi, rapportsApi } from '@/services/api';
import { Entreprise, Utilisateur, MouvementTresorerie, RapportSMT } from '@/types';
import { formatCurrency } from '@/utils';
import toast from 'react-hot-toast';
import Link from 'next/link';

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
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-red-600"></div>
          </div>
        </Layout>
      </ProtectedRoute>
    );
  }

  const solde = stats.totalRevenues - stats.totalDepenses;

  return (
    <ProtectedRoute>
      <Layout>
        <div className="space-y-8">
          {/* Header avec actions rapides */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="smt-header-title">Tableau de Bord SMT</h1>
              <p className="smt-header-subtitle">
                Vue d'ensemble du système de management de trésorerie - Madagascar
              </p>
            </div>
            <div className="mt-4 sm:mt-0 flex space-x-3">
              <Link href="/mouvements/nouveau" className="smt-btn-primary">
                <PlusIcon className="h-4 w-4 mr-2" />
                Nouveau Mouvement
              </Link>
              <Link href="/entreprises/nouveau" className="smt-btn-secondary">
                <PlusIcon className="h-4 w-4 mr-2" />
                Nouvelle Entreprise
              </Link>
            </div>
          </div>

          {/* Stats Cards principales */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {/* Entreprises */}
            <div className="smt-stat-card group">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="h-12 w-12 rounded-lg bg-green-100 flex items-center justify-center group-hover:bg-green-200 transition-colors duration-200">
                    <BuildingOfficeIcon className="h-6 w-6 text-green-600" />
                  </div>
                </div>
                <div className="ml-4 flex-1">
                  <p className="smt-stat-label">Entreprises</p>
                  <p className="smt-stat-value">{stats.entreprises}</p>
                  <div className="flex items-center mt-1">
                    <span className="smt-stat-change smt-stat-change-positive">
                      +{stats.entreprises} actives
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Utilisateurs */}
            <div className="smt-stat-card group">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="h-12 w-12 rounded-lg bg-blue-100 flex items-center justify-center group-hover:bg-blue-200 transition-colors duration-200">
                    <UserGroupIcon className="h-6 w-6 text-blue-600" />
                  </div>
                </div>
                <div className="ml-4 flex-1">
                  <p className="smt-stat-label">Utilisateurs</p>
                  <p className="smt-stat-value">{stats.utilisateurs}</p>
                  <div className="flex items-center mt-1">
                    <span className="smt-stat-change smt-stat-change-positive">
                      +{stats.utilisateurs} connectés
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Mouvements */}
            <div className="smt-stat-card group">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="h-12 w-12 rounded-lg bg-orange-100 flex items-center justify-center group-hover:bg-orange-200 transition-colors duration-200">
                    <CurrencyDollarIcon className="h-6 w-6 text-orange-600" />
                  </div>
                </div>
                <div className="ml-4 flex-1">
                  <p className="smt-stat-label">Mouvements</p>
                  <p className="smt-stat-value">{stats.mouvements}</p>
                  <div className="flex items-center mt-1">
                    <span className="smt-stat-change smt-stat-change-positive">
                      +{stats.mouvements} transactions
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Rapports */}
            <div className="smt-stat-card group">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="h-12 w-12 rounded-lg bg-purple-100 flex items-center justify-center group-hover:bg-purple-200 transition-colors duration-200">
                    <DocumentTextIcon className="h-6 w-6 text-purple-600" />
                  </div>
                </div>
                <div className="ml-4 flex-1">
                  <p className="smt-stat-label">Rapports SMT</p>
                  <p className="smt-stat-value">{stats.rapports}</p>
                  <div className="flex items-center mt-1">
                    <span className="smt-stat-change smt-stat-change-positive">
                      +{stats.rapports} générés
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Résumé financier */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Total Recettes */}
            <div className="smt-stat-card group">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="h-12 w-12 rounded-lg bg-green-100 flex items-center justify-center group-hover:bg-green-200 transition-colors duration-200">
                    <ArrowTrendingUpIcon className="h-6 w-6 text-green-600" />
                  </div>
                </div>
                <div className="ml-4 flex-1">
                  <p className="smt-stat-label">Total Recettes</p>
                  <p className="smt-stat-value text-green-600">{formatCurrency(stats.totalRevenues)}</p>
                  <div className="flex items-center mt-1">
                    <span className="smt-stat-change smt-stat-change-positive">
                      <ArrowTrendingUpIcon className="h-3 w-3 mr-1" />
                      Recettes totales
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Total Dépenses */}
            <div className="smt-stat-card group">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="h-12 w-12 rounded-lg bg-red-100 flex items-center justify-center group-hover:bg-red-200 transition-colors duration-200">
                    <ArrowTrendingDownIcon className="h-6 w-6 text-red-600" />
                  </div>
                </div>
                <div className="ml-4 flex-1">
                  <p className="smt-stat-label">Total Dépenses</p>
                  <p className="smt-stat-value text-red-600">{formatCurrency(stats.totalDepenses)}</p>
                  <div className="flex items-center mt-1">
                    <span className="smt-stat-change smt-stat-change-negative">
                      <ArrowTrendingDownIcon className="h-3 w-3 mr-1" />
                      Dépenses totales
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Solde */}
            <div className="smt-stat-card group">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className={`h-12 w-12 rounded-lg flex items-center justify-center group-hover:opacity-80 transition-colors duration-200 ${
                    solde >= 0 ? 'bg-green-100' : 'bg-red-100'
                  }`}>
                    <BanknotesIcon className={`h-6 w-6 ${solde >= 0 ? 'text-green-600' : 'text-red-600'}`} />
                  </div>
                </div>
                <div className="ml-4 flex-1">
                  <p className="smt-stat-label">Solde Net</p>
                  <p className={`smt-stat-value ${solde >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {formatCurrency(solde)}
                  </p>
                  <div className="flex items-center mt-1">
                    <span className={`smt-stat-change ${solde >= 0 ? 'smt-stat-change-positive' : 'smt-stat-change-negative'}`}>
                      {solde >= 0 ? (
                        <>
                          <ArrowTrendingUpIcon className="h-3 w-3 mr-1" />
                          Bénéfice
                        </>
                      ) : (
                        <>
                          <ArrowTrendingDownIcon className="h-3 w-3 mr-1" />
                          Déficit
                        </>
                      )}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Section Graphiques */}
          <div className="smt-card">
            <div className="smt-card-header">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="smt-card-title">Analyses et Graphiques</h3>
                  <p className="smt-card-subtitle">Évolution des mouvements de trésorerie</p>
                </div>
                <div className="flex items-center space-x-2">
                  <ChartBarIcon className="h-5 w-5 text-gray-400" />
                  <span className="text-sm text-gray-500">{mouvements.length} mouvements</span>
                </div>
              </div>
            </div>
            
            {mouvements.length > 0 ? (
              <DashboardCharts mouvements={mouvements} />
            ) : (
              <div className="text-center py-12">
                <div className="mx-auto h-24 w-24 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                  <ClockIcon className="h-12 w-12 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">Aucun mouvement disponible</h3>
                <p className="text-gray-500 mb-6">Les graphiques s'afficheront une fois que des mouvements seront ajoutés</p>
                <Link href="/mouvements/nouveau" className="smt-btn-primary">
                  {/* <PlusIcon className="h-4 w-4 mr-2" /> */}
                  Créer le premier mouvement
                </Link>
              </div>
            )}
          </div>


        </div>
      </Layout>
    </ProtectedRoute>
  );
}