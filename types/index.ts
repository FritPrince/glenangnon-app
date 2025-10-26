export interface User {
  name: string;
  prenom: string;
  email: string;
  telephone: string | null;
  adresse: string | null;
  age: number | null;
  sexe: string;
}

export interface Agriculteur {
  id: number;
  contact_urgence: string;
  antecedents_medi: string | null;
  user: User;
}

export interface Bracelet {
  id: number;
  numero_serie: string;
  date_activation: string;
  statut: string;
  agriculteur: Agriculteur;
}