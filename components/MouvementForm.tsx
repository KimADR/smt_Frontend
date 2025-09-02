'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { mouvementsApi, entreprisesApi } from '@/services/api';
import { MouvementTresorerie, Entreprise } from '@/types';
import toast from 'react-hot-toast';

interface MouvementFormProps {
  mouvement?: MouvementTresorerie;
  isEditing?: boolean;
}

interface FormData {
  type: 'RECETTE' | 'DEPENSE';
  montant: number;
  dateMouvement: string;
  description?: string;
  entrepriseId: string;
}

export default function MouvementForm({ mouvement, isEditing = false }: MouvementFormProps) {
  const router = useRouter();
  const [entreprises, setEntreprises] = useState<Entreprise[]>([]);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch
  } = useForm<FormData>();

  useEffect(() => {
    fetchEntreprises();
    if (mouvement) {
      setValue('type', mouvement.type);
      setValue('montant', mouvement.montant);
      setValue('dateMouvement', formatDateForInput(mouvement.dateMouvement));
      setValue('description', mouvement.description || '');
      setValue('entrepriseId', mouvement.entrepriseId);
    } else {
      // Définir la date par défaut à aujourd'hui
      setValue('dateMouvement', new Date().toISOString().split('T')[0]);
    }
  }, [mouvement, setValue]);

  const fetchEntreprises = async () => {
    try {
      const response = await entreprisesApi.getAll();
      setEntreprises(response.data);
    } catch (error: any) {
      console.error('Error fetching entreprises:', error);
      if (error.response?.status === 401) {
        toast.error('Session expirée. Veuillez vous reconnecter.');
      } else {
        toast.error('Erreur lors du chargement des entreprises');
      }
    }
  };

  const formatDateForInput = (dateString: string): string => {
    try {
      const date = new Date(dateString);
      return date.toISOString().split('T')[0];
    } catch {
      return new Date().toISOString().split('T')[0];
    }
  };

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    try {
      const mouvementData = {
        ...data,
        montant: Number(data.montant),
        dateMouvement: new Date(data.dateMouvement).toISOString(),
        description: data.description || undefined
      };

      if (isEditing && mouvement) {
        await mouvementsApi.update(mouvement.id, mouvementData);
        toast.success('Mouvement mis à jour avec succès');
      } else {
        await mouvementsApi.create(mouvementData);
        toast.success('Mouvement créé avec succès');
      }
      
      router.push('/mouvements');
    } catch (error: any) {
      console.error('Error saving mouvement:', error);
      if (error.response?.status === 401) {
        toast.error('Session expirée. Veuillez vous reconnecter.');
      } else if (error.response?.status === 400) {
        toast.error('Données invalides. Vérifiez vos informations.');
      } else if (error.response?.status === 404) {
        toast.error('Entreprise non trouvée.');
      } else {
        toast.error(isEditing ? 'Erreur lors de la mise à jour' : 'Erreur lors de la création');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Type */}
        <div>
          <label htmlFor="type" className="block text-sm font-medium text-gray-700">
            Type de mouvement *
          </label>
          <select
            id="type"
            {...register('type', { required: 'Le type est obligatoire' })}
            className="input-field mt-1"
          >
            <option value="">Sélectionner un type</option>
            <option value="RECETTE">Recette</option>
            <option value="DEPENSE">Dépense</option>
          </select>
          {errors.type && (
            <p className="mt-1 text-sm text-red-600">{errors.type.message}</p>
          )}
        </div>

        {/* Montant */}
        <div>
          <label htmlFor="montant" className="block text-sm font-medium text-gray-700">
            Montant (MGA) *
          </label>
          <input
            type="number"
            id="montant"
            step="0.01"
            min="0"
            {...register('montant', { 
              required: 'Le montant est obligatoire',
              min: { value: 0, message: 'Le montant doit être positif' }
            })}
            className="input-field mt-1"
            placeholder="1000000"
          />
          {errors.montant && (
            <p className="mt-1 text-sm text-red-600">{errors.montant.message}</p>
          )}
        </div>

        {/* Date */}
        <div>
          <label htmlFor="dateMouvement" className="block text-sm font-medium text-gray-700">
            Date du mouvement *
          </label>
          <input
            type="date"
            id="dateMouvement"
            {...register('dateMouvement', { required: 'La date est obligatoire' })}
            className="input-field mt-1"
          />
          {errors.dateMouvement && (
            <p className="mt-1 text-sm text-red-600">{errors.dateMouvement.message}</p>
          )}
        </div>

        {/* Entreprise */}
        <div>
          <label htmlFor="entrepriseId" className="block text-sm font-medium text-gray-700">
            Entreprise *
          </label>
          <select
            id="entrepriseId"
            {...register('entrepriseId', { required: 'L\'entreprise est obligatoire' })}
            className="input-field mt-1"
          >
            <option value="">Sélectionner une entreprise</option>
            {entreprises.map((entreprise) => (
              <option key={entreprise.id} value={entreprise.id}>
                {entreprise.nom} - {entreprise.nif}
              </option>
            ))}
          </select>
          {errors.entrepriseId && (
            <p className="mt-1 text-sm text-red-600">{errors.entrepriseId.message}</p>
          )}
        </div>
      </div>

      {/* Description */}
      <div>
        <label htmlFor="description" className="block text-sm font-medium text-gray-700">
          Description
        </label>
        <textarea
          id="description"
          rows={3}
          {...register('description')}
          className="input-field mt-1"
          placeholder="Description du mouvement (optionnel)"
        />
        {errors.description && (
          <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
        )}
      </div>

      {/* Buttons */}
      <div className="flex justify-end space-x-4">
        <button
          type="button"
          onClick={() => router.back()}
          className="btn-secondary"
          disabled={loading}
        >
          Annuler
        </button>
        <button
          type="submit"
                          className="smt-btn-primary"
          disabled={loading}
        >
          {loading ? (
            <div className="flex items-center">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              {isEditing ? 'Mise à jour...' : 'Création...'}
            </div>
          ) : (
            isEditing ? 'Mettre à jour' : 'Créer'
          )}
        </button>
      </div>
    </form>
  );
}
