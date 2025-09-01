// Types for the SMT application

export type TypeMouvement = 'RECETTE' | 'DEPENSE';

export type StatutEntreprise = 'ACTIF' | 'INACTIF' | 'EN_SUSPENSION';

export type Role = 'ADMIN_FISCAL' | 'ENTREPRISE' | 'AGENT_FISCAL';

export interface Utilisateur {
  id: string;
  nomComplet: string;
  email: string;
  motDePasse?: string;
  role: Role;
  telephone: string;
  dateCreation: string;
}

export interface Entreprise {
  id: string;
  nom: string;
  nif: string;
  secteurActivite: string;
  chiffreAffaireAnnuel: number;
  adresse: string;
  telephone: string;
  statut: StatutEntreprise;
  dateCreation: string;
  utilisateur?: Utilisateur;
  mouvementsTresorerie?: MouvementTresorerie[];
  rapportsSMT?: RapportSMT[];
}

export interface MouvementTresorerie {
  id: string;
  type: TypeMouvement;
  montant: number;
  dateMouvement: string;
  description?: string;
  entrepriseId: string;
  entreprise?: Entreprise;
}

export interface RapportSMT {
  id: string;
  periodeDebut: string;
  periodeFin: string;
  totalRecettes: number;
  totalDepenses: number;
  solde?: number;
  dateGeneration: string;
  valideParAgent: boolean;
  entrepriseId: string;
  valideParId?: string;
  entreprise?: Entreprise;
  validePar?: Utilisateur;
}

export interface JournalAudit {
  id: string;
  action: string;
  description?: string;
  dateAction: string;
  utilisateurId: string;
  utilisateur?: Utilisateur;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

export interface PaginatedResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}

// Authentication types
export interface LoginRequest {
  email: string;
  motDePasse: string;
}

export interface LoginResponse {
  utilisateur: Utilisateur;
  token: string;
}

export interface AuthContextType {
  user: Utilisateur | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  isLoading: boolean;
}
