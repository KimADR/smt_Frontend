'use client';

import { useState } from 'react';
import { 
  entreprisesApi, 
  utilisateursApi, 
  mouvementsApi, 
  rapportsApi, 
  auditsApi 
} from '@/services/api';
import { Entreprise, Utilisateur, MouvementTresorerie, RapportSMT, JournalAudit } from '@/types';
import toast from 'react-hot-toast';

export default function ApiTest() {
  const [testResults, setTestResults] = useState<{[key: string]: any}>({});
  const [loading, setLoading] = useState(false);

  const runApiTests = async () => {
    setLoading(true);
    const results: {[key: string]: any} = {};

    try {
      // Test Entreprises API
      console.log('Testing Entreprises API...');
      try {
        const entreprisesResponse = await entreprisesApi.getAll();
        results.entreprises = {
          success: true,
          count: entreprisesResponse.data?.length || 0,
          data: entreprisesResponse.data
        };
        console.log('✅ Entreprises API working:', entreprisesResponse.data);
      } catch (error: any) {
        results.entreprises = {
          success: false,
          error: error.message,
          status: error.response?.status
        };
        console.error('❌ Entreprises API failed:', error);
      }

      // Test Utilisateurs API
      console.log('Testing Utilisateurs API...');
      try {
        const utilisateursResponse = await utilisateursApi.getAll();
        results.utilisateurs = {
          success: true,
          count: utilisateursResponse.data?.length || 0,
          data: utilisateursResponse.data
        };
        console.log('✅ Utilisateurs API working:', utilisateursResponse.data);
      } catch (error: any) {
        results.utilisateurs = {
          success: false,
          error: error.message,
          status: error.response?.status
        };
        console.error('❌ Utilisateurs API failed:', error);
      }

      // Test Mouvements API
      console.log('Testing Mouvements API...');
      try {
        const mouvementsResponse = await mouvementsApi.getAll();
        results.mouvements = {
          success: true,
          count: mouvementsResponse.data?.length || 0,
          data: mouvementsResponse.data
        };
        console.log('✅ Mouvements API working:', mouvementsResponse.data);
      } catch (error: any) {
        results.mouvements = {
          success: false,
          error: error.message,
          status: error.response?.status
        };
        console.error('❌ Mouvements API failed:', error);
      }

      // Test Rapports API
      console.log('Testing Rapports API...');
      try {
        const rapportsResponse = await rapportsApi.getAll();
        results.rapports = {
          success: true,
          count: rapportsResponse.data?.length || 0,
          data: rapportsResponse.data
        };
        console.log('✅ Rapports API working:', rapportsResponse.data);
      } catch (error: any) {
        results.rapports = {
          success: false,
          error: error.message,
          status: error.response?.status
        };
        console.error('❌ Rapports API failed:', error);
      }

      // Test Audits API
      console.log('Testing Audits API...');
      try {
        const auditsResponse = await auditsApi.getAll();
        results.audits = {
          success: true,
          count: auditsResponse.data?.length || 0,
          data: auditsResponse.data
        };
        console.log('✅ Audits API working:', auditsResponse.data);
      } catch (error: any) {
        results.audits = {
          success: false,
          error: error.message,
          status: error.response?.status
        };
        console.error('❌ Audits API failed:', error);
      }

      setTestResults(results);
      toast.success('Tests des APIs terminés. Vérifiez la console pour plus de détails.');
    } catch (error) {
      console.error('Error running API tests:', error);
      toast.error('Erreur lors des tests des APIs');
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (success: boolean) => {
    return success ? '✅' : '❌';
  };

  const getStatusColor = (success: boolean) => {
    return success ? 'text-green-600' : 'text-red-600';
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Test des APIs</h2>
        <p className="text-gray-600 mb-4">
          Ce composant teste le bon fonctionnement de toutes les APIs de votre application.
        </p>
        <button
          onClick={runApiTests}
          disabled={loading}
          className="btn-primary"
        >
          {loading ? (
            <div className="flex items-center">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              Test en cours...
            </div>
          ) : (
            'Lancer les tests des APIs'
          )}
        </button>
      </div>

      {Object.keys(testResults).length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-medium text-gray-900">Résultats des tests :</h3>
          
          {Object.entries(testResults).map(([apiName, result]) => (
            <div key={apiName} className="border rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium text-gray-900 capitalize">{apiName}</h4>
                <span className={`text-lg ${getStatusColor(result.success)}`}>
                  {getStatusIcon(result.success)}
                </span>
              </div>
              
              {result.success ? (
                <div className="text-sm text-gray-600">
                  <p>✅ API fonctionne correctement</p>
                  <p>Nombre d'éléments : {result.count}</p>
                  {result.data && result.data.length > 0 && (
                    <details className="mt-2">
                      <summary className="cursor-pointer text-primary hover:text-primary/80">
                        Voir les données
                      </summary>
                      <pre className="mt-2 text-xs bg-gray-100 p-2 rounded overflow-auto max-h-32">
                        {JSON.stringify(result.data, null, 2)}
                      </pre>
                    </details>
                  )}
                </div>
              ) : (
                <div className="text-sm text-red-600">
                  <p>❌ Erreur : {result.error}</p>
                  {result.status && <p>Code d'erreur : {result.status}</p>}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="mt-6 p-4 bg-blue-50 rounded-lg">
        <h4 className="font-medium text-blue-900 mb-2">Instructions :</h4>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• Cliquez sur "Lancer les tests des APIs" pour vérifier le bon fonctionnement</li>
          <li>• Vérifiez la console du navigateur pour plus de détails</li>
          <li>• Les APIs qui fonctionnent afficheront ✅, les autres ❌</li>
          <li>• Assurez-vous que votre backend est démarré sur http://localhost:8080</li>
        </ul>
      </div>
    </div>
  );
}
