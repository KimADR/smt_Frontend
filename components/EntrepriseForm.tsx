'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { entreprisesApi, utilisateursApi } from '@/services/api';
import { Entreprise, Utilisateur } from '@/types';
import { validateNIF, validatePhone } from '@/utils';
import toast from 'react-hot-toast';

interface EntrepriseFormProps {
  entreprise?: Entreprise;
  isEditing?: boolean;
}

interface FormData {
  nom: string;
  nif: string;
  secteurActivite: string;
  chiffreAffaireAnnuel: number;
  adresse: string;
  telephone?: string;
  statut: 'ACTIF' | 'INACTIF' | 'EN_SUSPENSION';
  utilisateurId?: string;
}

export default function EntrepriseForm({ entreprise, isEditing = false }: EntrepriseFormProps) {
  const router = useRouter();
  const [utilisateurs, setUtilisateurs] = useState<Utilisateur[]>([]);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch
  } = useForm<FormData>();

  useEffect(() => {
    fetchUtilisateurs();
    if (entreprise) {
      setValue('nom', entreprise.nom);
      setValue('nif', entreprise.nif);
      setValue('secteurActivite', entreprise.secteurActivite);
      setValue('chiffreAffaireAnnuel', entreprise.chiffreAffaireAnnuel);
      setValue('adresse', entreprise.adresse);
      setValue('telephone', entreprise.telephone || '');
      setValue('statut', entreprise.statut);
      if (entreprise.utilisateur) {
        setValue('utilisateurId', entreprise.utilisateur.id);
      }
    }
  }, [entreprise, setValue]);

  const fetchUtilisateurs = async () => {
    try {
      const response = await utilisateursApi.getAll();
      setUtilisateurs(response.data);
    } catch (error: any) {
      console.error('Error fetching utilisateurs:', error);
      if (error.response?.status === 401) {
        toast.error('Session expirée. Veuillez vous reconnecter.');
      } else {
        toast.error('Erreur lors du chargement des utilisateurs');
      }
    }
  };

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    try {
      const entrepriseData = {
        ...data,
        chiffreAffaireAnnuel: Number(data.chiffreAffaireAnnuel),
        telephone: data.telephone || undefined,
        utilisateur: data.utilisateurId ? { id: data.utilisateurId } : undefined
      };

      if (isEditing && entreprise) {
        await entreprisesApi.update(entreprise.id, entrepriseData);
        toast.success('Entreprise mise à jour avec succès');
      } else {
        await entreprisesApi.create(entrepriseData);
        toast.success('Entreprise créée avec succès');
      }
      
      router.push('/entreprises');
    } catch (error: any) {
      console.error('Error saving entreprise:', error);
      if (error.response?.status === 401) {
        toast.error('Session expirée. Veuillez vous reconnecter.');
      } else if (error.response?.status === 400) {
        toast.error('Données invalides. Vérifiez vos informations.');
      } else if (error.response?.status === 409) {
        toast.error('Une entreprise avec ce NIF existe déjà.');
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
        {/* Nom */}
        <div>
          <label htmlFor="nom" className="block text-sm font-medium text-gray-700">
            Nom de l'entreprise *
          </label>
          <input
            type="text"
            id="nom"
            {...register('nom', { required: 'Le nom est obligatoire' })}
            className="input-field mt-1"
            placeholder="Nom de l'entreprise"
          />
          {errors.nom && (
            <p className="mt-1 text-sm text-red-600">{errors.nom.message}</p>
          )}
        </div>

        {/* NIF */}
        <div>
          <label htmlFor="nif" className="block text-sm font-medium text-gray-700">
            NIF *
          </label>
          <input
            type="text"
            id="nif"
            {...register('nif', { 
              required: 'Le NIF est obligatoire',
              validate: (value) => validateNIF(value) || 'NIF invalide (13 chiffres requis)'
            })}
            className="input-field mt-1"
            placeholder="300123456789123"
          />
          {errors.nif && (
            <p className="mt-1 text-sm text-red-600">{errors.nif.message}</p>
          )}
        </div>

        {/* Secteur d'activité */}
        <div>
          <label htmlFor="secteurActivite" className="block text-sm font-medium text-gray-700">
            Secteur d'activité *
          </label>
          <input
            type="text"
            id="secteurActivite"
            {...register('secteurActivite', { required: 'Le secteur d\'activité est obligatoire' })}
            className="input-field mt-1"
            placeholder="Informatique, Commerce, etc."
          />
          {errors.secteurActivite && (
            <p className="mt-1 text-sm text-red-600">{errors.secteurActivite.message}</p>
          )}
        </div>

        {/* Chiffre d'affaires */}
        <div>
          <label htmlFor="chiffreAffaireAnnuel" className="block text-sm font-medium text-gray-700">
            Chiffre d'affaires annuel *
          </label>
          <input
            type="number"
            id="chiffreAffaireAnnuel"
            {...register('chiffreAffaireAnnuel', { 
              required: 'Le chiffre d\'affaires est obligatoire',
              min: { value: 0, message: 'Le chiffre d\'affaires doit être positif' }
            })}
            className="input-field mt-1"
            placeholder="500000000"
          />
          {errors.chiffreAffaireAnnuel && (
            <p className="mt-1 text-sm text-red-600">{errors.chiffreAffaireAnnuel.message}</p>
          )}
        </div>

        {/* Téléphone */}
        <div>
          <label htmlFor="telephone" className="block text-sm font-medium text-gray-700">
            Téléphone
          </label>
          <input
            type="text"
            id="telephone"
            {...register('telephone', {
              validate: (value) => !value || validatePhone(value) || 'Numéro de téléphone invalide'
            })}
            className="input-field mt-1"
            placeholder="+261341234567"
          />
          {errors.telephone && (
            <p className="mt-1 text-sm text-red-600">{errors.telephone.message}</p>
          )}
        </div>

        {/* Statut */}
        <div>
          <label htmlFor="statut" className="block text-sm font-medium text-gray-700">
            Statut *
          </label>
          <select
            id="statut"
            {...register('statut', { required: 'Le statut est obligatoire' })}
            className="input-field mt-1"
          >
            <option value="ACTIF">Actif</option>
            <option value="INACTIF">Inactif</option>
            <option value="EN_SUSPENSION">En suspension</option>
          </select>
          {errors.statut && (
            <p className="mt-1 text-sm text-red-600">{errors.statut.message}</p>
          )}
        </div>
      </div>

      {/* Adresse */}
      <div>
        <label htmlFor="adresse" className="block text-sm font-medium text-gray-700">
          Adresse *
        </label>
        <textarea
          id="adresse"
          rows={3}
          {...register('adresse', { required: 'L\'adresse est obligatoire' })}
          className="input-field mt-1"
          placeholder="Adresse complète de l'entreprise"
        />
        {errors.adresse && (
          <p className="mt-1 text-sm text-red-600">{errors.adresse.message}</p>
        )}
      </div>

      {/* Utilisateur associé */}
      <div>
        <label htmlFor="utilisateurId" className="block text-sm font-medium text-gray-700">
          Utilisateur associé
        </label>
        <select
          id="utilisateurId"
          {...register('utilisateurId')}
          className="input-field mt-1"
        >
          <option value="">Sélectionner un utilisateur</option>
          {utilisateurs.map((utilisateur) => (
            <option key={utilisateur.id} value={utilisateur.id}>
              {utilisateur.nomComplet} ({utilisateur.email})
            </option>
          ))}
        </select>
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
          className="btn-primary"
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
