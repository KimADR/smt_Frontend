'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { utilisateursApi } from '@/services/api';
import { Utilisateur } from '@/types';
import { validateEmail, validatePhone } from '@/utils';
import toast from 'react-hot-toast';

interface UtilisateurFormProps {
  utilisateur?: Utilisateur;
  isEditing?: boolean;
}

interface FormData {
  nomComplet: string;
  email: string;
  motDePasse: string;
  role: 'ADMIN_FISCAL' | 'AGENT_FISCAL' | 'ENTREPRISE';
  telephone: string;
}

export default function UtilisateurForm({ utilisateur, isEditing = false }: UtilisateurFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch
  } = useForm<FormData>();

  useEffect(() => {
    if (utilisateur) {
      setValue('nomComplet', utilisateur.nomComplet);
      setValue('email', utilisateur.email);
      setValue('role', utilisateur.role);
      setValue('telephone', utilisateur.telephone);
      // Ne pas pré-remplir le mot de passe pour des raisons de sécurité
    }
  }, [utilisateur, setValue]);

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    try {
      const utilisateurData = {
        ...data,
        motDePasse: data.motDePasse || undefined // Ne pas envoyer si vide en mode édition
      };

      if (isEditing && utilisateur) {
        await utilisateursApi.update(utilisateur.id, utilisateurData);
        toast.success('Utilisateur mis à jour avec succès');
      } else {
        await utilisateursApi.create(utilisateurData);
        toast.success('Utilisateur créé avec succès');
      }
      
      router.push('/utilisateurs');
    } catch (error: any) {
      console.error('Error saving utilisateur:', error);
      if (error.response?.status === 401) {
        toast.error('Session expirée. Veuillez vous reconnecter.');
      } else if (error.response?.status === 400) {
        toast.error('Données invalides. Vérifiez vos informations.');
      } else if (error.response?.status === 409) {
        toast.error('Un utilisateur avec cet email existe déjà.');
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
        {/* Nom complet */}
        <div>
          <label htmlFor="nomComplet" className="block text-sm font-medium text-gray-700">
            Nom complet *
          </label>
          <input
            type="text"
            id="nomComplet"
            {...register('nomComplet', { required: 'Le nom complet est obligatoire' })}
            className="input-field mt-1"
            placeholder="Jean Dupont"
          />
          {errors.nomComplet && (
            <p className="mt-1 text-sm text-red-600">{errors.nomComplet.message}</p>
          )}
        </div>

        {/* Email */}
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-700">
            Email *
          </label>
          <input
            type="email"
            id="email"
            {...register('email', { 
              required: 'L\'email est obligatoire',
              validate: (value) => validateEmail(value) || 'Format d\'email invalide'
            })}
            className="input-field mt-1"
            placeholder="jean.dupont@example.com"
          />
          {errors.email && (
            <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
          )}
        </div>

        {/* Mot de passe */}
        <div>
          <label htmlFor="motDePasse" className="block text-sm font-medium text-gray-700">
            Mot de passe {isEditing ? '(laisser vide pour ne pas changer)' : '*'}
          </label>
          <input
            type="password"
            id="motDePasse"
            {...register('motDePasse', { 
              required: !isEditing ? 'Le mot de passe est obligatoire' : false,
              minLength: isEditing ? undefined : { value: 8, message: 'Le mot de passe doit contenir au moins 8 caractères' }
            })}
            className="input-field mt-1"
            placeholder={isEditing ? '••••••••' : 'MotDePasse@123'}
          />
          {errors.motDePasse && (
            <p className="mt-1 text-sm text-red-600">{errors.motDePasse.message}</p>
          )}
        </div>

        {/* Téléphone */}
        <div>
          <label htmlFor="telephone" className="block text-sm font-medium text-gray-700">
            Téléphone *
          </label>
          <input
            type="text"
            id="telephone"
            {...register('telephone', { 
              required: 'Le téléphone est obligatoire',
              validate: (value) => validatePhone(value) || 'Numéro de téléphone invalide'
            })}
            className="input-field mt-1"
            placeholder="+261341234567"
          />
          {errors.telephone && (
            <p className="mt-1 text-sm text-red-600">{errors.telephone.message}</p>
          )}
        </div>

        {/* Rôle */}
        <div>
          <label htmlFor="role" className="block text-sm font-medium text-gray-700">
            Rôle *
          </label>
          <select
            id="role"
            {...register('role', { required: 'Le rôle est obligatoire' })}
            className="input-field mt-1"
          >
            <option value="">Sélectionner un rôle</option>
            <option value="ADMIN_FISCAL">Admin Fiscal</option>
            <option value="AGENT_FISCAL">Agent Fiscal</option>
            <option value="ENTREPRISE">Entreprise</option>
          </select>
          {errors.role && (
            <p className="mt-1 text-sm text-red-600">{errors.role.message}</p>
          )}
        </div>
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
