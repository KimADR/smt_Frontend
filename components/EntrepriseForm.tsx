'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { entreprisesApi, utilisateursApi } from '@/services/api';
import { Entreprise, Utilisateur } from '@/types';
import { validateNIF, validatePhone } from '@/utils';
import toast from 'react-hot-toast';
import { 
  BuildingOfficeIcon, 
  UserIcon, 
  CurrencyDollarIcon,
  MapPinIcon,
  PhoneIcon,
  CheckCircleIcon,
  XCircleIcon
} from '@heroicons/react/24/outline';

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
      if (isEditing && entreprise) {
        await entreprisesApi.update(entreprise.id, data);
        toast.success('Entreprise mise à jour avec succès');
      } else {
        await entreprisesApi.create(data);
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

  const getStatutBadge = (statut: string) => {
    switch (statut) {
      case 'ACTIF':
        return 'smt-badge-success';
      case 'INACTIF':
        return 'smt-badge-error';
      case 'EN_SUSPENSION':
        return 'smt-badge-warning';
      default:
        return 'smt-badge-info';
    }
  };

  return (
    <div className="smt-card">
      <div className="smt-card-header">
        <div className="flex items-center space-x-3">
          <div className="h-10 w-10 rounded-lg bg-green-100 flex items-center justify-center">
            <BuildingOfficeIcon className="h-6 w-6 text-green-600" />
          </div>
          <div>
            <h2 className="smt-card-title">
              {isEditing ? 'Modifier l\'entreprise' : 'Nouvelle entreprise'}
            </h2>
            <p className="smt-card-subtitle">
              {isEditing ? 'Modifiez les informations de l\'entreprise' : 'Ajoutez une nouvelle entreprise au système'}
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        {/* Informations générales */}
        <div className="space-y-6">
          <div className="flex items-center space-x-2 mb-4">
            <BuildingOfficeIcon className="h-5 w-5 text-gray-400" />
            <h3 className="text-lg font-semibold text-gray-900">Informations générales</h3>
          </div>
          
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            {/* Nom de l'entreprise */}
            <div>
              <label className="smt-label">
                Nom de l'entreprise *
              </label>
              <input
                type="text"
                {...register('nom', { required: 'Le nom est requis' })}
                className={`smt-input ${errors.nom ? 'border-red-500 focus:ring-red-500' : ''}`}
                placeholder="Ex: Société ABC Madagascar"
              />
              {errors.nom && (
                <p className="mt-1 text-sm text-red-600 flex items-center">
                  <XCircleIcon className="h-4 w-4 mr-1" />
                  {errors.nom.message}
                </p>
              )}
            </div>

            {/* NIF */}
            <div>
              <label className="smt-label">
                NIF (Numéro d'Identification Fiscale) *
              </label>
              <input
                type="text"
                {...register('nif', { 
                  required: 'Le NIF est requis',
                  validate: (value) => validateNIF(value) || 'NIF invalide (13 chiffres requis)'
                })}
                className={`smt-input ${errors.nif ? 'border-red-500 focus:ring-red-500' : ''}`}
                placeholder="Ex: 1234567890123"
                maxLength={13}
              />
              {errors.nif && (
                <p className="mt-1 text-sm text-red-600 flex items-center">
                  <XCircleIcon className="h-4 w-4 mr-1" />
                  {errors.nif.message}
                </p>
              )}
            </div>
          </div>

          {/* Secteur d'activité */}
          <div>
            <label className="smt-label">
              Secteur d'activité *
            </label>
            <select
              {...register('secteurActivite', { required: 'Le secteur d\'activité est requis' })}
              className={`smt-select ${errors.secteurActivite ? 'border-red-500 focus:ring-red-500' : ''}`}
            >
              <option value="">Sélectionnez un secteur</option>
              <option value="AGRICULTURE">Agriculture</option>
              <option value="INDUSTRIE">Industrie</option>
              <option value="SERVICES">Services</option>
              <option value="COMMERCE">Commerce</option>
              <option value="TOURISME">Tourisme</option>
              <option value="TECHNOLOGIE">Technologie</option>
              <option value="FINANCE">Finance</option>
              <option value="AUTRE">Autre</option>
            </select>
            {errors.secteurActivite && (
              <p className="mt-1 text-sm text-red-600 flex items-center">
                <XCircleIcon className="h-4 w-4 mr-1" />
                {errors.secteurActivite.message}
              </p>
            )}
          </div>
        </div>

        {/* Informations financières */}
        <div className="space-y-6">
          <div className="flex items-center space-x-2 mb-4">
            <CurrencyDollarIcon className="h-5 w-5 text-gray-400" />
            <h3 className="text-lg font-semibold text-gray-900">Informations financières</h3>
          </div>
          
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            {/* Chiffre d'affaires annuel */}
            <div>
              <label className="smt-label">
                Chiffre d'affaires annuel (Ariary) *
              </label>
              <input
                type="number"
                {...register('chiffreAffaireAnnuel', { 
                  required: 'Le chiffre d\'affaires est requis',
                  min: { value: 0, message: 'Le chiffre d\'affaires doit être positif' }
                })}
                className={`smt-input ${errors.chiffreAffaireAnnuel ? 'border-red-500 focus:ring-red-500' : ''}`}
                placeholder="Ex: 100000000"
                min="0"
                step="1000"
              />
              {errors.chiffreAffaireAnnuel && (
                <p className="mt-1 text-sm text-red-600 flex items-center">
                  <XCircleIcon className="h-4 w-4 mr-1" />
                  {errors.chiffreAffaireAnnuel.message}
                </p>
              )}
            </div>

            {/* Statut */}
            <div>
              <label className="smt-label">
                Statut *
              </label>
              <select
                {...register('statut', { required: 'Le statut est requis' })}
                className={`smt-select ${errors.statut ? 'border-red-500 focus:ring-red-500' : ''}`}
              >
                <option value="">Sélectionnez un statut</option>
                <option value="ACTIF">Actif</option>
                <option value="INACTIF">Inactif</option>
                <option value="EN_SUSPENSION">En suspension</option>
              </select>
              {errors.statut && (
                <p className="mt-1 text-sm text-red-600 flex items-center">
                  <XCircleIcon className="h-4 w-4 mr-1" />
                  {errors.statut.message}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Informations de contact */}
        <div className="space-y-6">
          <div className="flex items-center space-x-2 mb-4">
            <MapPinIcon className="h-5 w-5 text-gray-400" />
            <h3 className="text-lg font-semibold text-gray-900">Informations de contact</h3>
          </div>
          
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            {/* Adresse */}
            <div className="sm:col-span-2">
              <label className="smt-label">
                Adresse *
              </label>
              <textarea
                {...register('adresse', { required: 'L\'adresse est requise' })}
                className={`smt-textarea ${errors.adresse ? 'border-red-500 focus:ring-red-500' : ''}`}
                placeholder="Ex: Lot II A 123, Antananarivo 101, Madagascar"
                rows={3}
              />
              {errors.adresse && (
                <p className="mt-1 text-sm text-red-600 flex items-center">
                  <XCircleIcon className="h-4 w-4 mr-1" />
                  {errors.adresse.message}
                </p>
              )}
            </div>

            {/* Téléphone */}
            <div>
              <label className="smt-label">
                Téléphone
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <PhoneIcon className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="tel"
                  {...register('telephone', {
                    validate: (value) => !value || validatePhone(value) || 'Numéro de téléphone invalide'
                  })}
                  className={`smt-input pl-10 ${errors.telephone ? 'border-red-500 focus:ring-red-500' : ''}`}
                  placeholder="Ex: +261 20 12 345 67"
                />
              </div>
              {errors.telephone && (
                <p className="mt-1 text-sm text-red-600 flex items-center">
                  <XCircleIcon className="h-4 w-4 mr-1" />
                  {errors.telephone.message}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Utilisateur responsable */}
        <div className="space-y-6">
          <div className="flex items-center space-x-2 mb-4">
            <UserIcon className="h-5 w-5 text-gray-400" />
            <h3 className="text-lg font-semibold text-gray-900">Utilisateur responsable</h3>
          </div>
          
          <div>
            <label className="smt-label">
              Utilisateur responsable
            </label>
            <select
              {...register('utilisateurId')}
              className="smt-select"
            >
              <option value="">Sélectionnez un utilisateur (optionnel)</option>
              {utilisateurs.map((utilisateur) => (
                <option key={utilisateur.id} value={utilisateur.id}>
                  {utilisateur.nomComplet} ({utilisateur.role})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end space-x-4 pt-6 border-t border-gray-200">
          <button
            type="button"
            onClick={() => router.back()}
            className="smt-btn-outline"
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
              <div className="flex items-center">
                <CheckCircleIcon className="h-4 w-4 mr-2" />
                {isEditing ? 'Mettre à jour' : 'Créer l\'entreprise'}
              </div>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}