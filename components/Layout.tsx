'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import NetworkStatus from './NetworkStatus';
import {
  HomeIcon,
  BuildingOfficeIcon,
  UserGroupIcon,
  CurrencyDollarIcon,
  DocumentTextIcon,
  ClipboardDocumentListIcon,
  Bars3Icon,
  XMarkIcon,
  ArrowRightOnRectangleIcon,
  UserIcon,
  ChartBarIcon,
  DocumentChartBarIcon,
} from '@heroicons/react/24/outline';

export default function Layout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname();
  const { user, logout } = useAuth();

  // Define navigation based on user role
  const getNavigation = () => {
    if (!user) return [];

    const baseNavigation = [
      { name: 'Tableau de bord', href: '/', icon: HomeIcon, color: 'text-red-600' },
    ];

    switch (user.role) {
      case 'ADMIN_FISCAL':
        return [
          ...baseNavigation,
          { name: 'Entreprises', href: '/entreprises', icon: BuildingOfficeIcon, color: 'text-green-600' },
          { name: 'Utilisateurs', href: '/utilisateurs', icon: UserGroupIcon, color: 'text-blue-600' },
          { name: 'Mouvements', href: '/mouvements', icon: CurrencyDollarIcon, color: 'text-orange-600' },
          { name: 'Rapports SMT', href: '/rapports', icon: DocumentTextIcon, color: 'text-purple-600' },
          { name: 'Journal d\'Audit', href: '/audit', icon: ClipboardDocumentListIcon, color: 'text-indigo-600' },
        ];
      
      case 'AGENT_FISCAL':
        return [
          ...baseNavigation,
          { name: 'Entreprises', href: '/entreprises', icon: BuildingOfficeIcon, color: 'text-green-600' },
          { name: 'Rapports SMT', href: '/rapports', icon: DocumentTextIcon, color: 'text-purple-600' },
          { name: 'Journal d\'Audit', href: '/audit', icon: ClipboardDocumentListIcon, color: 'text-indigo-600' },
        ];
      
      case 'ENTREPRISE':
        return [
          ...baseNavigation,
          { name: 'Mouvements', href: '/mouvements', icon: CurrencyDollarIcon, color: 'text-orange-600' },
          { name: 'Rapports SMT', href: '/rapports', icon: DocumentTextIcon, color: 'text-purple-600' },
        ];
      
      default:
        return baseNavigation;
    }
  };

  const navigation = getNavigation();

  const isActive = (href: string) => {
    if (href === '/') {
      return pathname === '/';
    }
    return pathname.startsWith(href);
  };

  const getRoleDisplayName = (role: string) => {
    switch (role) {
      case 'ADMIN_FISCAL':
        return 'Administrateur Fiscal';
      case 'AGENT_FISCAL':
        return 'Agent Fiscal';
      case 'ENTREPRISE':
        return 'Entreprise';
      default:
        return role;
    }
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'ADMIN_FISCAL':
        return 'bg-red-100 text-red-800';
      case 'AGENT_FISCAL':
        return 'bg-blue-100 text-blue-800';
      case 'ENTREPRISE':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile sidebar */}
      <div className={`fixed inset-0 z-50 lg:hidden ${sidebarOpen ? 'block' : 'hidden'}`}>
        <div className="fixed inset-0 bg-gray-600 bg-opacity-75" onClick={() => setSidebarOpen(false)} />
        <div className="fixed inset-y-0 left-0 flex w-72 flex-col bg-white shadow-xl">
          {/* Mobile sidebar header */}
          <div className="smt-sidebar-header">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="smt-sidebar-title">SMT Madagascar</h1>
                <p className="smt-sidebar-subtitle">Système de Management de Trésorerie</p>
              </div>
              <button
                onClick={() => setSidebarOpen(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors duration-200"
              >
                <XMarkIcon className="h-6 w-6" />
              </button>
            </div>
          </div>
          
          {/* Mobile navigation */}
          <nav className="flex-1 px-4 py-4 space-y-2">
            {navigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className={`smt-nav-item ${isActive(item.href) ? 'smt-nav-item-active' : ''}`}
                onClick={() => setSidebarOpen(false)}
              >
                <item.icon className={`mr-3 h-5 w-5 ${isActive(item.href) ? 'text-red-600' : item.color}`} />
                {item.name}
              </Link>
            ))}
          </nav>
          
          {/* Mobile user info */}
          <div className="p-4 border-t border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="flex-shrink-0">
                <div className="h-8 w-8 rounded-full bg-red-100 flex items-center justify-center">
                  <UserIcon className="h-5 w-5 text-red-600" />
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {user?.nomComplet}
                </p>
                <p className={`text-xs smt-badge ${getRoleBadgeColor(user?.role || '')}`}>
                  {getRoleDisplayName(user?.role || '')}
                </p>
              </div>
            </div>
            <button
              onClick={logout}
              className="mt-3 w-full smt-btn-ghost text-left"
            >
              <ArrowRightOnRectangleIcon className="h-4 w-4 mr-2 inline" />
              Déconnexion
            </button>
          </div>
        </div>
      </div>

      {/* Desktop sidebar */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-72 lg:flex-col">
        <div className="smt-sidebar h-screen">
          {/* Desktop sidebar header */}
          <div className="smt-sidebar-header">
            <div className="flex items-center space-x-3">
              <div className="flex-shrink-0">
                <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-red-600 to-red-700 flex items-center justify-center">
                  <span className="text-white font-bold text-lg">S</span>
                </div>
              </div>
              <div>
                <h1 className="smt-sidebar-title">SMT Madagascar</h1>
                <p className="smt-sidebar-subtitle">Système de Management de Trésorerie</p>
              </div>
            </div>
          </div>
          
          {/* Desktop navigation */}
          <nav className="flex-1 px-4 py-4 space-y-2">
            {navigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className={`smt-nav-item ${isActive(item.href) ? 'smt-nav-item-active' : ''}`}
              >
                <item.icon className={`mr-3 h-5 w-5 ${isActive(item.href) ? 'text-red-600' : item.color}`} />
                {item.name}
              </Link>
            ))}
          </nav>
          
          {/* Desktop user info */}
          <div className="p-4 border-t border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="flex-shrink-0">
                <div className="h-10 w-10 rounded-full bg-red-100 flex items-center justify-center">
                  <UserIcon className="h-6 w-6 text-red-600" />
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {user?.nomComplet}
                </p>
                <p className={`text-xs smt-badge ${getRoleBadgeColor(user?.role || '')}`}>
                  {getRoleDisplayName(user?.role || '')}
                </p>
              </div>
            </div>
            <button
              onClick={logout}
              className="mt-3 w-full smt-btn-ghost text-left"
            >
              <ArrowRightOnRectangleIcon className="h-4 w-4 mr-2 inline" />
              Déconnexion
            </button>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="lg:pl-72">
        {/* Top bar */}
        <div className="smt-header">
          <div className="flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
            <div className="flex items-center">
              <button
                type="button"
                className="text-gray-500 hover:text-gray-600 lg:hidden"
                onClick={() => setSidebarOpen(true)}
              >
                <Bars3Icon className="h-6 w-6" />
              </button>
              <div className="ml-4 lg:ml-0">
                <h2 className="text-lg font-semibold text-gray-900">
                  {navigation.find(item => isActive(item.href))?.name || 'SMT Madagascar'}
                </h2>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <NetworkStatus />
              <div className="flex items-center space-x-3">
                <div className="hidden sm:block">
                  <p className="text-sm font-medium text-gray-900">
                    {user?.nomComplet}
                  </p>
                  <p className={`text-xs smt-badge ${getRoleBadgeColor(user?.role || '')}`}>
                    {getRoleDisplayName(user?.role || '')}
                  </p>
                </div>
                <button
                  onClick={logout}
                  className="smt-btn-ghost"
                  title="Déconnexion"
                >
                  <ArrowRightOnRectangleIcon className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Page content */}
        <main className="py-6">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="smt-fade-in">
              {children}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}