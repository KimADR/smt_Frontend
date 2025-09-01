'use client';

import { useState, useEffect } from 'react';
import { 
  WifiIcon, 
  ExclamationTriangleIcon, 
  CheckCircleIcon 
} from '@heroicons/react/24/outline';
import { entreprisesApi } from '@/services/api';

export default function NetworkStatus() {
  const [status, setStatus] = useState<'checking' | 'online' | 'offline'>('checking');
  const [lastCheck, setLastCheck] = useState<Date | null>(null);

  const checkApiStatus = async () => {
    try {
      setStatus('checking');
      await entreprisesApi.getAll();
      setStatus('online');
      setLastCheck(new Date());
    } catch (error: any) {
      if (error.code === 'ERR_NETWORK' || error.message.includes('Network Error')) {
        setStatus('offline');
      } else {
        setStatus('online'); // API accessible mais peut-être une erreur d'authentification
      }
      setLastCheck(new Date());
    }
  };

  useEffect(() => {
    checkApiStatus();
    
    // Vérifier le statut toutes les 30 secondes
    const interval = setInterval(checkApiStatus, 30000);
    
    return () => clearInterval(interval);
  }, []);

  const getStatusIcon = () => {
    switch (status) {
      case 'online':
        return <CheckCircleIcon className="h-5 w-5 text-green-500" />;
      case 'offline':
        return <ExclamationTriangleIcon className="h-5 w-5 text-red-500" />;
      case 'checking':
        return <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-500"></div>;
    }
  };

  const getStatusText = () => {
    switch (status) {
      case 'online':
        return 'API accessible';
      case 'offline':
        return 'API inaccessible';
      case 'checking':
        return 'Vérification...';
    }
  };

  const getStatusColor = () => {
    switch (status) {
      case 'online':
        return 'text-green-600';
      case 'offline':
        return 'text-red-600';
      case 'checking':
        return 'text-blue-600';
    }
  };

  return (
    <div className="flex items-center space-x-2 text-sm">
      <WifiIcon className="h-4 w-4 text-gray-400" />
      <span className={getStatusColor()}>{getStatusText()}</span>
      {getStatusIcon()}
      {lastCheck && (
        <span className="text-xs text-gray-500">
          (dernière vérif. {lastCheck.toLocaleTimeString()})
        </span>
      )}
      <button
        onClick={checkApiStatus}
        className="text-xs text-blue-600 hover:text-blue-800 underline"
        disabled={status === 'checking'}
      >
        Vérifier
      </button>
    </div>
  );
}
