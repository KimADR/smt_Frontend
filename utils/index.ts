import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';

// Currency formatting
export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('fr-MG', {
    style: 'currency',
    currency: 'MGA',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

// Date formatting
export const formatDate = (dateString: string): string => {
  try {
    const date = parseISO(dateString);
    return format(date, 'dd/MM/yyyy', { locale: fr });
  } catch {
    return dateString;
  }
};

export const formatDateTime = (dateString: string): string => {
  try {
    const date = parseISO(dateString);
    return format(date, 'dd/MM/yyyy HH:mm', { locale: fr });
  } catch {
    return dateString;
  }
};

export const formatDateInput = (dateString: string): string => {
  try {
    const date = parseISO(dateString);
    return format(date, 'yyyy-MM-dd', { locale: fr });
  } catch {
    return dateString;
  }
};

// Validation functions
export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validateNIF = (nif: string): boolean => {
  // NIF validation for Madagascar (13 digits)
  const nifRegex = /^\d{13}$/;
  return nifRegex.test(nif);
};

export const validatePhone = (phone: string): boolean => {
  // Phone validation for Madagascar
  const phoneRegex = /^(\+261|0)?[3-9]\d{8}$/;
  return phoneRegex.test(phone);
};

// Color utility functions
export const getStatusColor = (status: string): string => {
  switch (status) {
    case 'ACTIF':
      return 'bg-green-100 text-green-800';
    case 'INACTIF':
      return 'bg-red-100 text-red-800';
    case 'EN_SUSPENSION':
      return 'bg-yellow-100 text-yellow-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

export const getTypeColor = (type: string): string => {
  switch (type) {
    case 'RECETTE':
      return 'bg-green-100 text-green-800';
    case 'DEPENSE':
      return 'bg-red-100 text-red-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

export const getRoleColor = (role: string): string => {
  switch (role) {
    case 'ADMIN_FISCAL':
      return 'bg-purple-100 text-purple-800';
    case 'AGENT_FISCAL':
      return 'bg-blue-100 text-blue-800';
    case 'ENTREPRISE':
      return 'bg-green-100 text-green-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

// Text utility functions
export const truncateText = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) {
    return text;
  }
  return text.substring(0, maxLength) + '...';
};

// ID generation
export const generateId = (): string => {
  return Math.random().toString(36).substr(2, 9);
};
