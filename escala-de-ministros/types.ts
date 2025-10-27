export enum UserRole {
  ADMIN = 'Administrador',
  MINISTER = 'Ministro',
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  password: string; // Required for login checks
}

export enum MinisterialFunction {
  PALAVRA = 'Ministro da Palavra',
  OFERTAS = 'Dízimos e Ofertas',
  DIRIGENTE = 'Dirigente',
}

export interface Availability {
  id: string; // unique ID, e.g., `userId-dateString`
  userId: number;
  userName: string;
  date: string; // YYYY-MM-DD format
  observation?: string;
  assignedFunction?: MinisterialFunction;
}

export interface ValidatedMonths {
  [key: string]: boolean; // e.g., "2024-08": true
}
