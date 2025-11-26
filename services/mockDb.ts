import { Candidate, IncidentReport, IncidentType, PollingStation, TallyReport, Agent, ChatMessage, LiveFeedUpdate, BroadcastConfig, AdminUser, ElectionPosition } from '../types';

// Real Kenyan Political Parties (Top 10)
export const PARTIES = [
  { name: 'UDA', color: '#FFD700', fullName: 'United Democratic Alliance' }, // Yellow
  { name: 'ODM', color: '#FFA500', fullName: 'Orange Democratic Movement' }, // Orange
  { name: 'Jubilee', color: '#DC2626', fullName: 'Jubilee Party' }, // Red
  { name: 'Wiper', color: '#2563EB', fullName: 'Wiper Democratic Movement' }, // Blue
  { name: 'KANU', color: '#000000', fullName: 'Kenya African National Union' }, // Black/Red/Green
  { name: 'ANC', color: '#10B981', fullName: 'Amani National Congress' }, // Green
  { name: 'FORD-K', color: '#059669', fullName: 'FORD Kenya' }, // Green
  { name: 'DAP-K', color: '#3B82F6', fullName: 'Democratic Action Party' }, // Blue
  { name: 'MCCP', color: '#FCD34D', fullName: 'Maendeleo Chap Chap' }, // Yellow/Purple
  { name: 'Independent', color: '#94A3B8', fullName: 'Independent' } // Grey
];

// Candidates - Start empty or with a few examples for the "Client"
// In a SaaS model, these would be populated by the Admin on setup.
export let CANDIDATES: Candidate[] = [
  { 
    id: 'pres1', 
    name: 'Dr. William Ruto', 
    party: 'UDA', 
    position: ElectionPosition.PRESIDENT, 
    locationId: 'ALL', 
    color: '#FFD700', 
    avatarUrl: 'https://ui-avatars.com/api/?name=William+Ruto&background=FFD700&color=000' 
  }, 
  { 
    id: 'pres2', 
    name: 'Raila Odinga', 
    party: 'ODM', 
    position: ElectionPosition.PRESIDENT, 
    locationId: 'ALL', 
    color: '#FFA500', 
    avatarUrl: 'https://ui-avatars.com/api/?name=Raila+Odinga&background=FFA500&color=fff' 
  },
  {
    id: 'gov1',
    name: 'Johnson Sakaja',
    party: 'UDA',
    position: ElectionPosition.GOVERNOR,
    locationId: '1', // Nairobi
    color: '#FFD700',
    avatarUrl: 'https://ui-avatars.com/api/?name=Johnson+Sakaja&background=FFD700&color=000'
  },
  {
    id: 'gov2',
    name: 'Edwin Sifuna',
    party: 'ODM', 
    position: ElectionPosition.GOVERNOR,
    locationId: '1', // Nairobi
    color: '#FFA500', 
    avatarUrl: 'https://ui-avatars.com/api/?name=Edwin+Sifuna&background=FFA500&color=fff'
  },
  // Adding MPs and Woman Reps for AI detection demo
  {
      id: 'mp1',
      name: 'Felix Odiwuor',
      party: 'ODM',
      position: ElectionPosition.MP,
      locationId: '1', // Langata (using Nairobi ID for demo)
      color: '#FFA500',
      avatarUrl: 'https://ui-avatars.com/api/?name=Felix+Odiwuor&background=FFA500&color=fff'
  },
  {
      id: 'wr1',
      name: 'Esther Passaris',
      party: 'ODM',
      position: ElectionPosition.WOMAN_REP,
      locationId: '1',
      color: '#FFA500',
      avatarUrl: 'https://ui-avatars.com/api/?name=Esther+Passaris&background=FFA500&color=fff'
  }
];

// Official Registered Voters Data (2022/2027 Projection) with Coordinates
// Using ID as the location key for Governors/Senators
export const STATIONS: PollingStation[] = [
  { id: '1', name: 'NAIROBI CITY', region: 'Nairobi', registeredVoters: 2415310, lat: -1.2921, lng: 36.8219 },
  { id: '2', name: 'KIAMBU', region: 'Central', registeredVoters: 1275008, lat: -1.1714, lng: 36.8356 },
  { id: '3', name: 'NAKURU', region: 'Rift Valley', registeredVoters: 1054856, lat: -0.3031, lng: 36.0800 },
  { id: '4', name: 'KAKAMEGA', region: 'Western', registeredVoters: 844551, lat: 0.2827, lng: 34.7519 },
  { id: '5', name: 'MERU', region: 'Eastern', registeredVoters: 772139, lat: 0.0463, lng: 37.6559 },
  { id: '6', name: 'MACHAKOS', region: 'Eastern', registeredVoters: 687565, lat: -1.5177, lng: 37.2634 },
  { id: '7', name: 'BUNGOMA', region: 'Western', registeredVoters: 646598, lat: 0.5635, lng: 34.5606 },
  { id: '8', name: 'MOMBASA', region: 'Coast', registeredVoters: 641913, lat: -4.0435, lng: 39.6682 },
  { id: '9', name: 'KISII', region: 'Nyanza', registeredVoters: 637010, lat: -0.6817, lng: 34.7667 },
  { id: '10', name: 'MURANG\'A', region: 'Central', registeredVoters: 620929, lat: -0.7172, lng: 37.1498 },
  { id: '11', name: 'KISUMU', region: 'Nyanza', registeredVoters: 606754, lat: -0.0917, lng: 34.7680 },
  { id: '12', name: 'KILIFI', region: 'Coast', registeredVoters: 588602, lat: -3.5107, lng: 39.9093 },
  { id: '13', name: 'HOMA BAY', region: 'Nyanza', registeredVoters: 551071, lat: -0.5273, lng: 34.4571 },
  { id: '14', name: 'SIAYA', region: 'Nyanza', registeredVoters: 533595, lat: 0.0667, lng: 34.2833 },
  { id: '15', name: 'KITUI', region: 'Eastern', registeredVoters: 532758, lat: -1.3741, lng: 38.0106 },
  { id: '16', name: 'UASIN GISHU', region: 'Rift Valley', registeredVoters: 506138, lat: 0.5143, lng: 35.2698 },
  { id: '17', name: 'NYERI', region: 'Central', registeredVoters: 481632, lat: -0.4155, lng: 36.9422 },
  { id: '18', name: 'MAKUENI', region: 'Eastern', registeredVoters: 479401, lat: -1.8041, lng: 37.6203 },
  { id: '19', name: 'MIGORI', region: 'Nyanza', registeredVoters: 469019, lat: -1.0667, lng: 34.4667 },
  { id: '20', name: 'KAJIADO', region: 'Rift Valley', registeredVoters: 463273, lat: -1.8524, lng: 36.7768 },
  { id: '21', name: 'KERICHO', region: 'Rift Valley', registeredVoters: 428067, lat: -0.3667, lng: 35.2833 },
  { id: '22', name: 'BUSIA', region: 'Western', registeredVoters: 416756, lat: 0.4608, lng: 34.1115 },
  { id: '23', name: 'NANDI', region: 'Rift Valley', registeredVoters: 406288, lat: 0.1836, lng: 35.1008 },
  { id: '24', name: 'TRANS NZOIA', region: 'Rift Valley', registeredVoters: 398981, lat: 1.0161, lng: 35.0001 },
  { id: '25', name: 'NAROK', region: 'Rift Valley', registeredVoters: 398784, lat: -1.0783, lng: 35.8601 },
  { id: '26', name: 'BOMET', region: 'Rift Valley', registeredVoters: 376985, lat: -0.7833, lng: 35.3500 },
  { id: '27', name: 'KIRINYAGA', region: 'Central', registeredVoters: 376001, lat: -0.5057, lng: 37.2773 },
  { id: '28', name: 'NYANDARUA', region: 'Central', registeredVoters: 361165, lat: -0.1800, lng: 36.3718 },
  { id: '29', name: 'EMBU', region: 'Eastern', registeredVoters: 334302, lat: -0.5380, lng: 37.4582 },
  { id: '30', name: 'KWALE', region: 'Coast', registeredVoters: 328253, lat: -4.1737, lng: 39.4606 },
  { id: '31', name: 'NYAMIRA', region: 'Nyanza', registeredVoters: 323283, lat: -0.5633, lng: 34.9358 },
  { id: '32', name: 'VIHIGA', region: 'Western', registeredVoters: 310043, lat: 0.0833, lng: 34.7167 },
  { id: '33', name: 'BARINGO', region: 'Rift Valley', registeredVoters: 281053, lat: 0.6500, lng: 35.7500 },
  { id: '34', name: 'LAIKIPIA', region: 'Rift Valley', registeredVoters: 263012, lat: 0.3333, lng: 36.8333 },
  { id: '35', name: 'TURKANA', region: 'Rift Valley', registeredVoters: 238528, lat: 3.1164, lng: 35.5966 },
  { id: '36', name: 'THARAKA - NITHI', region: 'Eastern', registeredVoters: 231932, lat: -0.2965, lng: 37.8742 },
  { id: '37', name: 'WEST POKOT', region: 'Rift Valley', registeredVoters: 220026, lat: 1.2359, lng: 35.1306 },
  { id: '38', name: 'MANDERA', region: 'North Eastern', registeredVoters: 217030, lat: 3.9373, lng: 41.8569 },
  { id: '39', name: 'ELGEYO/MARAKWET', region: 'Rift Valley', registeredVoters: 213884, lat: 0.8000, lng: 35.5000 },
  { id: '40', name: 'WAJIR', region: 'North Eastern', registeredVoters: 207758, lat: 1.7471, lng: 40.0573 },
  { id: '41', name: 'GARISSA', region: 'North Eastern', registeredVoters: 201473, lat: -0.4532, lng: 39.6460 },
  { id: '42', name: 'TAITA TAVETA', region: 'Coast', registeredVoters: 181827, lat: -3.3161, lng: 38.4833 },
  { id: '43', name: 'MARSABIT', region: 'Eastern', registeredVoters: 166912, lat: 2.3375, lng: 37.9899 },
  { id: '44', name: 'TANA RIVER', region: 'Coast', registeredVoters: 141096, lat: -1.5000, lng: 40.0000 },
  { id: '45', name: 'SAMBURU', region: 'Rift Valley', registeredVoters: 100014, lat: 1.2268, lng: 36.6865 },
  { id: '46', name: 'ISIOLO', region: 'Eastern', registeredVoters: 89504, lat: 0.3546, lng: 37.5822 },
  { id: '47', name: 'LAMU', region: 'Coast', registeredVoters: 81453, lat: -2.2696, lng: 40.9020 },
  { id: '48', name: 'DIASPORA', region: 'International', registeredVoters: 10443 },
  { id: '49', name: 'PRISONS', region: 'Special', registeredVoters: 7483 },
];

// Start with Empty Data for "Clean Slate"
let tallyReports: TallyReport[] = [];

let incidentReports: IncidentReport[] = [];

// New Data Stores
let agents: Agent[] = [
  { id: 'a1', name: 'John Kamau', stationId: '1', partyAffiliation: 'UDA', status: 'ONLINE', lastActive: new Date().toISOString() },
  { id: 'a2', name: 'Amina Yusuf', stationId: '8', partyAffiliation: 'ODM', status: 'OFFLINE', lastActive: new Date(Date.now() - 3600000).toISOString() },
];

let adminStaff: AdminUser[] = [
    { id: 'adm1', name: 'Maina Admin', avatarUrl: 'https://ui-avatars.com/api/?name=Maina+Admin&background=000&color=fff' },
    { id: 'adm2', name: 'Sarah Ochieng', avatarUrl: 'https://ui-avatars.com/api/?name=Sarah+Ochieng&background=2563eb&color=fff' },
];

let chatMessages: ChatMessage[] = [];

let liveFeedUpdates: LiveFeedUpdate[] = [];

let broadcastConfig: BroadcastConfig = {
  isActive: false,
  title: 'Campaign Command Center',
  streamUrl: '', 
  startedAt: ''
};

// Global variable to hold the stream in memory for single-SPA navigation
let activeStream: MediaStream | null = null;

// Helper to simulate DB persistence in memory
export const MockDb = {
  getTallies: () => [...tallyReports],
  getIncidents: () => [...incidentReports],
  getStations: () => [...STATIONS],
  
  // Updated Candidate Getter
  getCandidates: () => [...CANDIDATES],
  
  getParties: () => [...PARTIES],

  getCandidatesByPositionAndLocation: (position: ElectionPosition, locationId: string) => {
    return CANDIDATES.filter(c => {
        if (c.position !== position) return false;
        if (c.locationId === 'ALL') return true; // e.g., President
        return c.locationId === locationId;
    });
  },

  getStaff: () => [...adminStaff],
  
  // Agents
  getAgents: () => [...agents],
  addAgent: (agent: Agent) => {
    agents = [...agents, agent];
    return agent;
  },
  deleteAgent: (id: string) => {
    agents = agents.filter(a => a.id !== id);
  },
  updateAgent: (id: string, data: Partial<Agent>) => {
    agents = agents.map(a => a.id === id ? { ...a, ...data } : a);
  },
  
  // Chat
  getMessages: () => [...chatMessages],
  sendMessage: (msg: ChatMessage) => {
    chatMessages = [...chatMessages, msg];
    return msg;
  },

  // Live Feed
  getLiveFeed: () => [...liveFeedUpdates],
  addLiveFeedItem: (item: LiveFeedUpdate) => {
    liveFeedUpdates = [item, ...liveFeedUpdates];
    return item;
  },

  // Broadcast
  getBroadcastConfig: () => ({...broadcastConfig}),
  updateBroadcastConfig: (config: Partial<BroadcastConfig>) => {
    broadcastConfig = { ...broadcastConfig, ...config };
    return broadcastConfig;
  },
  // New Methods for Stream Persistence
  getBroadcastStream: () => activeStream,
  setBroadcastStream: (stream: MediaStream | null) => { activeStream = stream; },

  addTally: (report: TallyReport) => {
    // Unique check logic based on station, form type, AND position
    const existingVerified = tallyReports.find(t => 
      t.stationId === report.stationId && 
      t.verified && 
      t.formType === report.formType &&
      t.position === report.position
    );

    if (existingVerified && report.source === 'OBSERVER') {
      throw new Error(`A verified ${report.formType} for ${report.position} in this station already exists.`);
    }

    tallyReports = [report, ...tallyReports];
    return report;
  },

  checkDuplicatePublicSubmission: (stationId: string, formType: '34A' | '34B', position: ElectionPosition) => {
    return tallyReports.some(t => 
      t.stationId === stationId && 
      t.formType === formType && 
      t.source === 'PUBLIC' &&
      t.position === position
    );
  },
  
  addIncident: (report: IncidentReport) => {
    incidentReports = [report, ...incidentReports];
    return report;
  },

  verifyTally: (id: string) => {
    tallyReports = tallyReports.map(t => t.id === id ? { ...t, verified: true } : t);
  },

  updateIncidentAnalysis: (id: string, analysis: string, severity: 'LOW'|'MEDIUM'|'HIGH'|'CRITICAL') => {
    incidentReports = incidentReports.map(i => i.id === id ? { ...i, aiAnalysis: analysis, severity } : i);
  },

  updateIncidentStatus: (id: string, updates: Partial<IncidentReport>) => {
    incidentReports = incidentReports.map(i => i.id === id ? { ...i, ...updates } : i);
  },

  addCandidate: (candidate: Omit<Candidate, 'id' | 'color' | 'avatarUrl'>) => {
    const partyObj = PARTIES.find(p => p.name === candidate.party);
    const color = partyObj ? partyObj.color : '#cbd5e1';
    
    const newCandidate = { 
        ...candidate, 
        id: Math.random().toString(36).substr(2, 9),
        color,
        avatarUrl: `https://ui-avatars.com/api/?name=${encodeURIComponent(candidate.name)}&background=${color.replace('#','')}&color=fff`
    };
    CANDIDATES = [...CANDIDATES, newCandidate];
    return newCandidate;
  },

  updateCandidate: (id: string, data: Partial<Candidate>) => {
    CANDIDATES = CANDIDATES.map(c => {
        if (c.id === id) {
             const updated = { ...c, ...data };
             // Update color if party changed
             if (data.party) {
                 const partyObj = PARTIES.find(p => p.name === data.party);
                 if (partyObj) updated.color = partyObj.color;
             }
             return updated;
        }
        return c;
    });
  },

  deleteCandidate: (id: string) => {
    CANDIDATES = CANDIDATES.filter(c => c.id !== id);
  }
};