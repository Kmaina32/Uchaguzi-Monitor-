
import { UserRole } from '../types';

/**
 * DATABASE SCHEMA ARCHITECTURE
 * 
 * This file defines the data models and relationships for the Uchaguzi Monitor system.
 * It serves as the single source of truth for the simulated backend structure.
 */

// Initial Seed Data for Authentication
export const USERS_TABLE = [
  {
    id: 'u1',
    email: 'admin@uchaguzi.ke',
    password: 'password', // In production, this would be bcrypt hashed
    name: 'Maina Admin',
    role: UserRole.ADMIN,
    avatarUrl: 'https://ui-avatars.com/api/?name=Maina+Admin&background=0D8ABC&color=fff'
  },
  {
    id: 'u2',
    email: 'agent@uchaguzi.ke',
    password: 'password',
    name: 'John Kamau',
    role: UserRole.OBSERVER,
    stationId: '1', // Linked to Nairobi
    avatarUrl: 'https://ui-avatars.com/api/?name=John+Kamau&background=random'
  }
];
