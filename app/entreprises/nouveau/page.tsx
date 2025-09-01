'use client';

import Layout from '@/components/Layout';
import EntrepriseForm from '@/components/EntrepriseForm';

export default function NouvelleEntreprisePage() {
  return (
    <Layout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Nouvelle Entreprise</h1>
          <p className="mt-2 text-gray-700">
            Créer une nouvelle entreprise dans le système
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <EntrepriseForm />
        </div>
      </div>
    </Layout>
  );
}
