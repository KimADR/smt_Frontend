'use client';

import Layout from '@/components/Layout';
import UtilisateurForm from '@/components/UtilisateurForm';

export default function NouvelUtilisateurPage() {
  return (
    <Layout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Nouvel Utilisateur</h1>
          <p className="mt-2 text-gray-700">
            Créer un nouvel utilisateur dans le système
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <UtilisateurForm />
        </div>
      </div>
    </Layout>
  );
}
