// types.ts

export enum UserRole {
  PUBLIC = 'PUBLIC',
  OBSERVER = 'OBSERVER',
  ADMIN = 'ADMIN'
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  stationId?: string; 
  avatarUrl?: string;
}

export enum ElectionPosition {
  PRESIDENT = 'PRESIDENT',
  GOVERNOR = 'GOVERNOR',
  SENATOR = 'SENATOR',
  MP = 'MP',
  WOMAN_REP = 'WOMAN_REP',
  MCA = 'MCA'
}

export interface Candidate {
  id: string;
  name: string;
  party: string;
  position: ElectionPosition;
  locationId: string; // 'ALL' for President, Station/Region ID for others
  color: string;
  avatarUrl: string;
}

export interface PollingStation {
  id: string;
  name: string;
  region: string; // County/Constituency name
  registeredVoters: number;
  lat?: number; 
  lng?: number; 
}

export interface TallyReport {
  id: string;
  stationId: string;
  position: ElectionPosition; // Track which election this tally is for
  votes: Record<string, number>; // CandidateId -> Count
  proofImageUrl?: string;
  formType: '34A' | '34B'; // 34A (Station), 34B (Constituency)
  timestamp: string; 
  verified: boolean;
  submittedBy: string;
  source: 'OBSERVER' | 'PUBLIC';
}

export interface IncidentReport {
  id: string;
  stationId: string;
  type: IncidentType;
  description: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  status: 'PENDING' | 'VERIFIED' | 'IN_PROGRESS' | 'RESOLVED' | 'DISMISSED';
  timestamp: string;
  aiAnalysis?: string; 
  mediaUrl?: string; 
  assignedTo?: string;
}

export enum IncidentType {
  LOGISTICS = 'Logistics Issue',
  INTIMIDATION = 'Voter Intimidation',
  FRAUD = 'Suspected Fraud',
  VIOLENCE = 'Violence',
  OTHER = 'Other'
}

export interface ElectionStats {
  totalVotes: number;
  reportingStations: number;
  totalStations: number;
  lastUpdated: string;
}

export interface Agent {
  id: string;
  name: string;
  stationId: string;
  partyAffiliation: string; 
  status: 'ONLINE' | 'OFFLINE';
  lastActive: string;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  content: string;
  timestamp: string;
  channel: 'GLOBAL' | 'HQ_SUPPORT';
  isAdmin?: boolean;
}

export interface LiveFeedUpdate {
  id: string;
  content: string;
  type: 'INFO' | 'ALERT' | 'RESULT';
  timestamp: string;
  author: string;
}

export interface BroadcastConfig {
  isActive: boolean;
  title: string;
  streamUrl: string; 
  startedAt: string;
}

export interface AdminUser {
    id: string;
    name: string;
    avatarUrl?: string;
}