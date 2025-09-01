import axios from 'axios';
import { 
  Utilisateur, 
  Entreprise, 
  MouvementTresorerie, 
  RapportSMT, 
  JournalAudit 
} from '@/types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptors for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error);
    return Promise.reject(error);
  }
);

// Utilisateurs API
export const utilisateursApi = {
  getAll: () => api.get<Utilisateur[]>('/utilisateurs'),
  getById: (id: string) => api.get<Utilisateur>(`/utilisateurs/${id}`),
  getByEmail: (email: string) => api.get<Utilisateur>(`/utilisateurs/email/${email}`),
  create: (utilisateur: Partial<Utilisateur>) => api.post<Utilisateur>('/utilisateurs', utilisateur),
  update: (id: string, utilisateur: Partial<Utilisateur>) => api.put<Utilisateur>(`/utilisateurs/${id}`, utilisateur),
  delete: (id: string) => api.delete(`/utilisateurs/${id}`),
  getByRole: (role: string) => api.get<Utilisateur[]>(`/utilisateurs/role/${role}`),
};

// Entreprises API
export const entreprisesApi = {
  getAll: () => api.get<Entreprise[]>('/entreprises'),
  getById: (id: string) => api.get<Entreprise>(`/entreprises/${id}`),
  getByNif: (nif: string) => api.get<Entreprise>(`/entreprises/nif/${nif}`),
  create: (entreprise: Partial<Entreprise>) => api.post<Entreprise>('/entreprises', entreprise),
  update: (id: string, entreprise: Partial<Entreprise>) => api.put<Entreprise>(`/entreprises/${id}`, entreprise),
  delete: (id: string) => api.delete(`/entreprises/${id}`),
  getByUtilisateur: (utilisateurId: string) => api.get<Entreprise[]>(`/entreprises/utilisateur/${utilisateurId}`),
  getBySecteur: (secteur: string) => api.get<Entreprise[]>(`/entreprises/secteur/${secteur}`),
};

// Mouvements de Trésorerie API
export const mouvementsApi = {
  getAll: () => api.get<MouvementTresorerie[]>('/mouvements'),
  getById: (id: string) => api.get<MouvementTresorerie>(`/mouvements/${id}`),
  getByEntreprise: (entrepriseId: string) => api.get<MouvementTresorerie[]>(`/mouvements/entreprise/${entrepriseId}`),
  getByType: (type: string) => api.get<MouvementTresorerie[]>(`/mouvements/type/${type}`),
  create: (mouvement: Partial<MouvementTresorerie>) => api.post<MouvementTresorerie>('/mouvements', mouvement),
  update: (id: string, mouvement: Partial<MouvementTresorerie>) => api.put<MouvementTresorerie>(`/mouvements/${id}`, mouvement),
  delete: (id: string) => api.delete(`/mouvements/${id}`),
};

// Rapports SMT API
export const rapportsApi = {
  getAll: () => api.get<RapportSMT[]>('/rapports'),
  getById: (id: string) => api.get<RapportSMT>(`/rapports/${id}`),
  getByEntreprise: (entrepriseId: string) => api.get<RapportSMT[]>(`/rapports/entreprise/${entrepriseId}`),
  getByValidation: (valide: boolean) => api.get<RapportSMT[]>(`/rapports/valides/${valide}`),
  create: (rapport: Partial<RapportSMT>) => api.post<RapportSMT>('/rapports', rapport),
  update: (id: string, rapport: Partial<RapportSMT>) => api.put<RapportSMT>(`/rapports/${id}`, rapport),
  valider: (rapportId: string, agentFiscalId: string) => api.patch<RapportSMT>(`/rapports/${rapportId}/valider/${agentFiscalId}`),
  delete: (id: string) => api.delete(`/rapports/${id}`),
};

// Journal d'Audit API
export const auditsApi = {
  getAll: () => api.get<JournalAudit[]>('/audits'),
  getById: (id: string) => api.get<JournalAudit>(`/audits/${id}`),
  getByUtilisateur: (utilisateurId: string) => api.get<JournalAudit[]>(`/audits/utilisateur/${utilisateurId}`),
  create: (audit: Partial<JournalAudit>) => api.post<JournalAudit>('/audits', audit),
  update: (id: string, audit: Partial<JournalAudit>) => api.put<JournalAudit>(`/audits/${id}`, audit),
  delete: (id: string) => api.delete(`/audits/${id}`),
};

// Authentication API
export const authApi = {
  login: async (credentials: { email: string; motDePasse: string }) => {
    const response = await api.post('/auth/login', credentials);
    return response.data;
  },
  
  logout: async () => {
    const response = await api.post('/auth/logout');
    return response.data;
  },
  
  getCurrentUser: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  },
};

// Add auth interceptor to include token in requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Add response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('authToken');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
