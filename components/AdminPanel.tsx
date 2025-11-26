import React, { useState, useEffect, useRef, useMemo } from 'react';
import { MockDb, PARTIES } from '../services/mockDb';
import { analyzeIncident } from '../services/geminiService';
import { IncidentReport, TallyReport, Candidate, Agent, ChatMessage, IncidentType, BroadcastConfig, ElectionPosition } from '../types';
import { Check, X, Search, AlertCircle, Bot, RefreshCw, Filter, ChevronDown, UserPlus, Trash2, ArrowRight, LayoutList, Calendar, Map, MessageSquare, Radio, Send, Lock, XCircle, Video, MonitorPlay, Save, Briefcase, Edit2, Users, LayoutGrid, List, Mic, MicOff, Camera, CameraOff, Upload, Layers, MapPin } from 'lucide-react';

export const AdminPanel: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'INCIDENTS' | 'TALLIES' | 'CAMPAIGN' | 'AGENTS' | 'COMMS' | 'BROADCAST'>('INCIDENTS');
  const [incidents, setIncidents] = useState<IncidentReport[]>([]);
  const [tallies, setTallies] = useState<TallyReport[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [agents, setAgents] = useState<Agent[]>([]);
  
  // Selection State
  const [selectedIncidentId, setSelectedIncidentId] = useState<string | null>(null);
  const [selectedTallyId, setSelectedTallyId] = useState<string | null>(null);
  const [analyzingId, setAnalyzingId] = useState<string | null>(null);

  const refreshData = () => {
    setIncidents(MockDb.getIncidents());
    setTallies(MockDb.getTallies());
    setCandidates(MockDb.getCandidates());
    setAgents(MockDb.getAgents());
  };

  useEffect(() => {
    refreshData();
  }, []);

  // KPI Metrics
  const pendingIncidents = incidents.filter(i => i.status === 'PENDING').length;
  const criticalIncidents = incidents.filter(i => i.severity === 'CRITICAL' || i.severity === 'HIGH').length;
  const onlineAgents = agents.filter(a => a.status === 'ONLINE').length;

  return (
    <div className="h-full w-full flex flex-col gap-4 overflow-hidden">
      
      {/* Top HUD - Compact */}
      <div className="grid grid-cols-4 gap-3 flex-shrink-0 h-20">
          {/* Stats Cards */}
          <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-center">
             <p className="text-[10px] font-bold text-slate-500 uppercase">Pending</p>
             <p className="text-xl font-black text-slate-900">{pendingIncidents}</p>
          </div>
          <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-center">
             <p className="text-[10px] font-bold text-slate-500 uppercase">Critical</p>
             <p className="text-xl font-black text-red-600">{criticalIncidents}</p>
          </div>
          <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-center">
             <p className="text-[10px] font-bold text-slate-500 uppercase">Agents</p>
             <p className="text-xl font-black text-green-600">{onlineAgents}/{agents.length}</p>
          </div>
           <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm flex items-center justify-center cursor-pointer hover:bg-slate-50">
             <button onClick={refreshData} className="flex flex-col items-center text-slate-500">
                <RefreshCw size={18} />
                <span className="text-[10px] font-bold mt-1">Refresh</span>
             </button>
          </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 flex-shrink-0 overflow-x-auto pb-2">
         {[
            { id: 'INCIDENTS', label: 'Incidents' },
            { id: 'TALLIES', label: 'Tallies' },
            { id: 'CAMPAIGN', label: 'Campaign' },
            { id: 'AGENTS', label: 'Field Agents' },
            { id: 'COMMS', label: 'Comms' },
            { id: 'BROADCAST', label: 'Broadcast' },
         ].map(tab => (
            <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-4 py-2 text-xs font-bold rounded-lg border transition-all whitespace-nowrap ${
                    activeTab === tab.id 
                    ? 'bg-black text-white border-black' 
                    : 'bg-white text-slate-600 border-slate-200 hover:text-black'
                }`}
            >
                {tab.label}
            </button>
         ))}
      </div>

      {/* Main Module Area - Fills remaining height */}
      <div className="flex-1 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden min-h-0 relative flex flex-col">
         {activeTab === 'INCIDENTS' && <IncidentsModule incidents={incidents} selectedId={selectedIncidentId} onSelect={setSelectedIncidentId} onUpdate={refreshData} onAnalyze={(i) => {setAnalyzingId(i.id); analyzeIncident(i.description, i.type).then(res => {MockDb.updateIncidentAnalysis(i.id, res.analysis, res.severity); refreshData(); setAnalyzingId(null)})}} analyzingId={analyzingId} />}
         {activeTab === 'TALLIES' && <TalliesModule tallies={tallies} selectedId={selectedTallyId} onSelect={setSelectedTallyId} onVerify={(id) => {MockDb.verifyTally(id); refreshData();}} />}
         {activeTab === 'CAMPAIGN' && <CampaignManager candidates={candidates} onUpdate={refreshData} />}
         {activeTab === 'AGENTS' && <AgentsModule agents={agents} candidates={candidates} onUpdate={refreshData} />}
         {activeTab === 'COMMS' && <CommsModule />}
         {activeTab === 'BROADCAST' && <BroadcastModule />}
      </div>
    </div>
  );
};

const CampaignManager: React.FC<{candidates: Candidate[], onUpdate: () => void}> = ({candidates, onUpdate}) => {
    const [viewMode, setViewMode] = useState<'HIERARCHY' | 'PARTY' | 'COUNTY'>('HIERARCHY');
    const [editingCandidate, setEditingCandidate] = useState<Candidate | null>(null);
    const [showAdd, setShowAdd] = useState(false);
    const stations = MockDb.getStations();
    
    // Form State (for both Add and Edit)
    const [formName, setFormName] = useState('');
    const [formParty, setFormParty] = useState(PARTIES[0].name);
    const [formPosition, setFormPosition] = useState<ElectionPosition>(ElectionPosition.PRESIDENT);
    const [formLocation, setFormLocation] = useState('ALL');

    // Populate form when editing
    useEffect(() => {
        if (editingCandidate) {
            setFormName(editingCandidate.name);
            setFormParty(editingCandidate.party);
            setFormPosition(editingCandidate.position);
            setFormLocation(editingCandidate.locationId);
            setShowAdd(true);
        } else {
            // Reset for Add mode
            setFormName('');
            setFormParty(PARTIES[0].name);
            setFormPosition(ElectionPosition.PRESIDENT);
            setFormLocation('ALL');
        }
    }, [editingCandidate]);

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        
        if (editingCandidate) {
             MockDb.updateCandidate(editingCandidate.id, {
                name: formName,
                party: formParty,
                position: formPosition,
                locationId: formLocation
            });
        } else {
            MockDb.addCandidate({
                name: formName,
                party: formParty,
                position: formPosition,
                locationId: formLocation
            });
        }
        
        closeModal();
        onUpdate();
    };

    const handleDelete = (id: string) => {
        if(window.confirm("Are you sure? This will remove the candidate from all analytics.")) {
            MockDb.deleteCandidate(id);
            onUpdate();
        }
    }

    const closeModal = () => {
        setShowAdd(false);
        setEditingCandidate(null);
    }

    // Component for a single candidate item
    const CandidateCard: React.FC<{ c: Candidate, hideParty?: boolean, hideLocation?: boolean }> = ({ c, hideParty, hideLocation }) => {
        const locationName = c.locationId === 'ALL' ? 'Nationwide' : stations.find(s => s.id === c.locationId)?.name || 'Unknown';
        
        return (
            <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between group hover:border-black/20 transition-all hover:shadow-md">
                <div className="flex items-center gap-3 overflow-hidden">
                    <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-white shadow-sm flex-shrink-0 relative">
                        <div className="absolute inset-0 opacity-20" style={{backgroundColor: c.color}}></div>
                        <img src={c.avatarUrl} alt={c.name} className="w-full h-full object-cover relative z-10" />
                    </div>
                    <div className="min-w-0">
                        <h4 className="font-bold text-slate-900 text-sm leading-tight truncate">{c.name}</h4>
                        <div className="flex items-center gap-1.5 mt-0.5">
                            {!hideParty && (
                                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 truncate">
                                    {c.party}
                                </span>
                            )}
                            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 truncate">
                                {c.position.replace('_', ' ')}
                            </span>
                            {!hideLocation && (
                                <span className="text-[9px] font-medium text-slate-400 truncate flex items-center gap-0.5">
                                    <MapPin size={8} /> {locationName}
                                </span>
                            )}
                        </div>
                    </div>
                </div>
                <div className="flex gap-1 pl-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => setEditingCandidate(c)} className="p-1.5 hover:bg-slate-100 text-slate-400 hover:text-blue-600 rounded-lg transition-colors" title="Edit">
                        <Edit2 size={14} />
                    </button>
                    <button onClick={() => handleDelete(c.id)} className="p-1.5 hover:bg-slate-100 text-slate-400 hover:text-red-600 rounded-lg transition-colors" title="Delete">
                        <Trash2 size={14} />
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="flex flex-col h-full w-full">
            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50 flex-shrink-0">
                <div>
                    <h3 className="font-bold text-sm text-slate-900">Campaign Configuration</h3>
                    <p className="text-xs text-slate-500">Manage candidate rosters</p>
                </div>
                <div className="flex gap-3">
                    <div className="flex bg-white rounded-lg border border-slate-200 p-1 shadow-sm">
                        <button 
                            onClick={() => setViewMode('HIERARCHY')} 
                            className={`flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-bold transition-colors ${viewMode === 'HIERARCHY' ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-500 hover:bg-slate-50'}`}
                        >
                            <Layers size={14} /> <span className="hidden sm:inline">Hierarchy</span>
                        </button>
                        <button 
                            onClick={() => setViewMode('PARTY')} 
                            className={`flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-bold transition-colors ${viewMode === 'PARTY' ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-500 hover:bg-slate-50'}`}
                        >
                            <Users size={14} /> <span className="hidden sm:inline">Party</span>
                        </button>
                        <button 
                            onClick={() => setViewMode('COUNTY')} 
                            className={`flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-bold transition-colors ${viewMode === 'COUNTY' ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-500 hover:bg-slate-50'}`}
                        >
                            <Map size={14} /> <span className="hidden sm:inline">Region</span>
                        </button>
                    </div>
                    <button onClick={() => setShowAdd(true)} className="bg-black text-white px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-2 shadow-lg hover:bg-slate-800 transition-colors">
                        <UserPlus size={14} /> <span className="hidden sm:inline">Add Candidate</span>
                    </button>
                </div>
            </div>

            {showAdd && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
                    <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl animate-fade-in overflow-hidden">
                         <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                            <h4 className="font-bold text-sm uppercase text-slate-500">{editingCandidate ? 'Edit Candidate' : 'New Candidate'}</h4>
                            <button onClick={closeModal} className="p-2 hover:bg-slate-200 rounded-full text-slate-500"><X size={18} /></button>
                         </div>
                         <form onSubmit={handleSave} className="p-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                                <div>
                                    <label className="text-xs font-bold text-slate-500 mb-1 block">Candidate Name</label>
                                    <input className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold outline-none focus:border-black" placeholder="e.g. John Doe" value={formName} onChange={e => setFormName(e.target.value)} required />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-slate-500 mb-1 block">Political Party</label>
                                    <select className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium outline-none" value={formParty} onChange={e => setFormParty(e.target.value)}>
                                        {PARTIES.map(p => <option key={p.name} value={p.name}>{p.name} - {p.fullName}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-slate-500 mb-1 block">Position</label>
                                    <select className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium outline-none" value={formPosition} onChange={e => setFormPosition(e.target.value as ElectionPosition)}>
                                        {Object.values(ElectionPosition).map(p => <option key={p} value={p}>{p}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-slate-500 mb-1 block">Representation (Location)</label>
                                    <select 
                                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium outline-none" 
                                        value={formLocation} 
                                        onChange={e => setFormLocation(e.target.value)}
                                        disabled={formPosition === ElectionPosition.PRESIDENT}
                                    >
                                        {formPosition === ElectionPosition.PRESIDENT ? (
                                            <option value="ALL">Nationwide (Kenya)</option>
                                        ) : (
                                            <>
                                                <option value="">Select County/Constituency</option>
                                                {stations.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                                            </>
                                        )}
                                    </select>
                                </div>
                            </div>
                            <div className="flex justify-end gap-3">
                                <button type="button" onClick={closeModal} className="px-4 py-2 text-sm font-bold text-slate-500 hover:bg-slate-100 rounded-lg">Cancel</button>
                                <button type="submit" className="px-6 py-2 bg-black text-white text-sm font-bold rounded-lg shadow-md hover:bg-slate-800">{editingCandidate ? 'Update' : 'Save'} Candidate</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <div className="flex-1 overflow-y-auto p-6 bg-slate-50 min-h-0">
                
                {/* VIEW: HIERARCHY */}
                {viewMode === 'HIERARCHY' && (
                    <div className="space-y-8">
                        {Object.values(ElectionPosition).map(pos => {
                            const posCandidates = candidates.filter(c => c.position === pos);
                            if (posCandidates.length === 0) return null;
                            
                            return (
                                <div key={pos} className="animate-fade-in">
                                    <div className="flex items-center gap-2 mb-3">
                                        <div className="h-px bg-slate-200 flex-1"></div>
                                        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">{pos.replace('_', ' ')}</h4>
                                        <div className="h-px bg-slate-200 flex-1"></div>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                                        {posCandidates.map(c => <CandidateCard key={c.id} c={c} />)}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                {/* VIEW: PARTY */}
                {viewMode === 'PARTY' && (
                    <div className="grid grid-cols-1 gap-6">
                        {PARTIES.map(party => {
                            const partyCandidates = candidates.filter(c => c.party === party.name);
                            if (partyCandidates.length === 0) return null;
                            
                            return (
                                <div key={party.name} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden animate-fade-in">
                                    <div className="p-3 border-b border-slate-100 flex items-center gap-3 bg-slate-50/50">
                                        <div className="w-8 h-8 rounded-lg shadow-sm flex items-center justify-center text-white font-bold text-xs" style={{backgroundColor: party.color}}>
                                            {party.name.substring(0,2)}
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-slate-900 leading-tight">{party.name}</h4>
                                            <p className="text-[10px] text-slate-500 uppercase">{party.fullName}</p>
                                        </div>
                                        <span className="ml-auto text-xs font-bold bg-slate-100 px-2 py-1 rounded-full text-slate-600 border border-slate-200">
                                            {partyCandidates.length} Candidates
                                        </span>
                                    </div>
                                    <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                                        {partyCandidates.map(c => <CandidateCard key={c.id} c={c} hideParty />)}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                {/* VIEW: COUNTY */}
                {viewMode === 'COUNTY' && (
                    <div className="space-y-6">
                        {/* National Candidates First */}
                        <div className="bg-slate-900 rounded-2xl p-4 shadow-lg animate-fade-in">
                             <div className="flex items-center gap-2 mb-4 text-white">
                                 <MapPin size={16} />
                                 <h4 className="font-bold text-sm uppercase tracking-wide">National Level</h4>
                             </div>
                             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                                {candidates.filter(c => c.locationId === 'ALL').map(c => <CandidateCard key={c.id} c={c} hideLocation />)}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {stations.map(station => {
                                const stationCandidates = candidates.filter(c => c.locationId === station.id);
                                if (stationCandidates.length === 0) return null;

                                return (
                                    <div key={station.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 animate-fade-in">
                                        <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-2">
                                            <h4 className="font-bold text-slate-900">{station.name}</h4>
                                            <span className="text-[10px] text-slate-400 font-bold uppercase">{station.region}</span>
                                        </div>
                                        <div className="space-y-3">
                                            {stationCandidates.map(c => <CandidateCard key={c.id} c={c} hideLocation />)}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
};

const AgentsModule: React.FC<{agents: Agent[], candidates: Candidate[], onUpdate: () => void}> = ({agents, candidates, onUpdate}) => {
    const [showAdd, setShowAdd] = useState(false);
    const [editingAgent, setEditingAgent] = useState<Agent | null>(null);
    const [formAgent, setFormAgent] = useState({ name: '', stationId: MockDb.getStations()[0].id, partyAffiliation: PARTIES[0].name });

    useEffect(() => {
        if(editingAgent) {
            setFormAgent({
                name: editingAgent.name,
                stationId: editingAgent.stationId,
                partyAffiliation: editingAgent.partyAffiliation
            });
            setShowAdd(true);
        } else {
             setFormAgent({
                name: '',
                stationId: MockDb.getStations()[0].id,
                partyAffiliation: PARTIES[0].name
            });
        }
    }, [editingAgent]);

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        if (editingAgent) {
            MockDb.updateAgent(editingAgent.id, formAgent);
        } else {
            MockDb.addAgent({
                id: `AGT-${Math.floor(Math.random()*1000)}`, 
                ...formAgent, 
                status: 'OFFLINE', 
                lastActive: new Date().toISOString()
            });
        }
        setShowAdd(false);
        setEditingAgent(null);
        onUpdate();
    }

    const handleDelete = (id: string) => {
        if(window.confirm("Revoke agent access?")) {
            MockDb.deleteAgent(id);
            onUpdate();
        }
    }

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (evt) => {
            const text = evt.target?.result as string;
            const lines = text.split(/\r\n|\n/);
            let importedCount = 0;
            let errorCount = 0;
            
            // Heuristic: skip header if first line looks like header (e.g. contains 'name' or 'station')
            const startIndex = lines[0]?.toLowerCase().includes('name') ? 1 : 0;

            for (let i = startIndex; i < lines.length; i++) {
                const line = lines[i].trim();
                if (!line) continue;
                
                // Format: Name, StationID, Party
                const parts = line.split(',');
                if (parts.length < 2) {
                    errorCount++;
                    continue;
                }

                const name = parts[0].trim();
                const stationId = parts[1].trim();
                const party = parts[2]?.trim() || 'Independent';

                if (name && stationId) {
                     MockDb.addAgent({
                        id: `AGT-${Date.now()}-${Math.floor(Math.random()*1000)}`, 
                        name, 
                        stationId, 
                        partyAffiliation: party, 
                        status: 'OFFLINE', 
                        lastActive: new Date().toISOString()
                    });
                    importedCount++;
                } else {
                    errorCount++;
                }
            }
            alert(`Import complete.\nAdded: ${importedCount}\nSkipped/Errors: ${errorCount}`);
            onUpdate();
            // Reset input
            e.target.value = '';
        };
        reader.readAsText(file);
    };

    return (
        <div className="flex flex-col h-full w-full">
            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50 flex-shrink-0">
                <h3 className="font-bold text-sm">Roster Management</h3>
                <div className="flex gap-2">
                    <label className="cursor-pointer bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-2 transition-colors">
                        <Upload size={14} /> <span>Import CSV</span>
                        <input type="file" accept=".csv" className="hidden" onChange={handleFileUpload} />
                    </label>
                    <button onClick={() => {setEditingAgent(null); setShowAdd(true)}} className="bg-black text-white px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-2">
                        <UserPlus size={14} /> Add Agent
                    </button>
                </div>
            </div>
            
            {showAdd && (
                <div className="p-4 bg-slate-100 border-b border-slate-200 animate-fade-in flex-shrink-0">
                    <form onSubmit={handleSave} className="flex gap-2 items-end flex-wrap">
                        <div className="flex-1 min-w-[200px]">
                            <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Name</label>
                            <input className="p-2 border rounded-lg text-xs w-full" placeholder="Name" value={formAgent.name} onChange={e => setFormAgent({...formAgent, name: e.target.value})} required />
                        </div>
                        <div className="flex-1 min-w-[150px]">
                             <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Party</label>
                            <select className="p-2 border rounded-lg text-xs w-full" value={formAgent.partyAffiliation} onChange={e => setFormAgent({...formAgent, partyAffiliation: e.target.value})}>
                                {PARTIES.map(p => <option key={p.name} value={p.name}>{p.name}</option>)}
                            </select>
                        </div>
                        <div className="flex-1 min-w-[200px]">
                            <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Station</label>
                            <select className="p-2 border rounded-lg text-xs w-full" value={formAgent.stationId} onChange={e => setFormAgent({...formAgent, stationId: e.target.value})}>
                                {MockDb.getStations().map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                            </select>
                        </div>
                        <div className="flex gap-2">
                             <button type="button" onClick={() => {setShowAdd(false); setEditingAgent(null)}} className="bg-white border border-slate-300 text-slate-500 px-3 py-2 rounded-lg text-xs font-bold">Cancel</button>
                             <button type="submit" className="bg-green-600 text-white px-4 py-2 rounded-lg text-xs font-bold shadow-sm">{editingAgent ? 'Update' : 'Save'}</button>
                        </div>
                    </form>
                </div>
            )}
            
            <div className="flex-1 overflow-y-auto p-0 min-h-0">
                <table className="w-full text-left border-collapse">
                    <thead className="sticky top-0 bg-white shadow-sm z-10">
                        <tr className="text-[10px] font-bold text-slate-400 uppercase border-b border-slate-100">
                            <th className="py-3 pl-4">Status</th>
                            <th className="py-3">Agent</th>
                            <th className="py-3">Affiliation</th>
                            <th className="py-3">Station</th>
                            <th className="py-3">Active</th>
                            <th className="py-3 pr-4 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="text-xs">
                        {agents.map(agent => (
                            <tr key={agent.id} className="border-b border-slate-50 hover:bg-slate-50">
                                <td className="py-3 pl-4"><span className={`w-2 h-2 rounded-full inline-block ${agent.status === 'ONLINE' ? 'bg-green-500' : 'bg-slate-300'}`}></span></td>
                                <td className="font-bold text-slate-900">{agent.name}</td>
                                <td><span className="bg-slate-100 px-1.5 py-0.5 rounded text-[10px]">{agent.partyAffiliation}</span></td>
                                <td>{MockDb.getStations().find(s => s.id === agent.stationId)?.name}</td>
                                <td className="text-slate-400">{new Date(agent.lastActive).toLocaleTimeString()}</td>
                                <td className="py-3 pr-4 text-right">
                                    <div className="flex justify-end gap-2">
                                        <button onClick={() => setEditingAgent(agent)} className="text-slate-400 hover:text-blue-600"><Edit2 size={14} /></button>
                                        <button onClick={() => handleDelete(agent.id)} className="text-slate-400 hover:text-red-600"><Trash2 size={14} /></button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

const CommsModule: React.FC = () => {
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [input, setInput] = useState("");
    const messagesEndRef = useRef<HTMLDivElement>(null);
    useEffect(() => { const i = setInterval(() => setMessages(MockDb.getMessages()), 2000); return () => clearInterval(i); }, []);
    useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);
    const handleSend = (e: React.FormEvent) => {
        e.preventDefault();
        if(!input.trim()) return;
        MockDb.sendMessage({id: Math.random().toString(), senderId: 'admin', senderName: 'HQ Ops', content: input, timestamp: new Date().toISOString(), channel: 'GLOBAL', isAdmin: true});
        setInput("");
        setMessages(MockDb.getMessages());
    }
    return (
        <div className="flex h-full w-full">
            <div className="w-48 border-r border-slate-100 bg-slate-50 p-4 hidden md:block flex-shrink-0">
                <h4 className="font-bold text-[10px] text-slate-400 uppercase mb-3">Channels</h4>
                <div className="bg-white p-2 rounded-lg border border-slate-200 shadow-sm font-bold text-xs flex items-center justify-between"><span># global-ops</span><div className="w-1.5 h-1.5 rounded-full bg-green-500"></div></div>
            </div>
            <div className="flex-1 flex flex-col min-w-0">
                <div className="p-3 border-b border-slate-100 bg-white flex justify-between items-center flex-shrink-0"><span className="text-xs font-bold">Global Ops Channel</span><Lock size={12} className="text-green-500" /></div>
                <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/30">
                    {messages.map(msg => (
                        <div key={msg.id} className={`flex flex-col ${msg.isAdmin ? 'items-end' : 'items-start'}`}>
                             <div className={`max-w-[80%] p-2 rounded-xl text-xs ${msg.isAdmin ? 'bg-slate-900 text-white rounded-br-none' : 'bg-white border border-slate-200 shadow-sm rounded-bl-none'}`}>
                                {!msg.isAdmin && <p className="text-[9px] font-bold text-blue-600 mb-0.5">{msg.senderName}</p>}{msg.content}
                            </div>
                        </div>
                    ))}
                    <div ref={messagesEndRef} />
                </div>
                <div className="p-3 bg-white border-t border-slate-100 flex-shrink-0"><form onSubmit={handleSend} className="flex gap-2"><input className="flex-1 bg-slate-100 rounded-lg px-3 py-2 text-xs outline-none" placeholder="Message..." value={input} onChange={e => setInput(e.target.value)} /><button className="bg-blue-600 text-white px-4 py-2 rounded-lg text-xs font-bold">Send</button></form></div>
            </div>
        </div>
    )
}

const BroadcastModule: React.FC = () => {
    const [feed, setFeed] = useState(MockDb.getLiveFeed());
    const [message, setMessage] = useState("");
    const [type, setType] = useState<'INFO' | 'ALERT' | 'RESULT'>('INFO');
    const [broadcastConfig, setBroadcastConfig] = useState<BroadcastConfig>(MockDb.getBroadcastConfig());
    const videoRef = useRef<HTMLVideoElement>(null);

    const handlePublish = (e: React.FormEvent) => {
        e.preventDefault();
        if(!message) return;
        MockDb.addLiveFeedItem({id: Math.random().toString(), content: message, type, timestamp: new Date().toISOString(), author: 'Admin'});
        setMessage("");
        setFeed(MockDb.getLiveFeed());
    }

    // Effect to re-attach stream if navigating back to this component
    useEffect(() => {
        if (broadcastConfig.isActive) {
            const currentStream = MockDb.getBroadcastStream();
            if (currentStream && videoRef.current) {
                videoRef.current.srcObject = currentStream;
                videoRef.current.play();
            }
        }
    }, [broadcastConfig.isActive]);

    const toggleBroadcast = async () => {
        if (!broadcastConfig.isActive) {
            // Start Camera
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                    videoRef.current.play();
                }
                // Save stream to "global" mock state so it persists across tab changes
                MockDb.setBroadcastStream(stream);
                
                const newConfig = MockDb.updateBroadcastConfig({ 
                    isActive: true, 
                    startedAt: new Date().toISOString()
                });
                setBroadcastConfig(newConfig);
            } catch (err) {
                console.error("Error accessing camera:", err);
                alert("Could not access camera. Please allow permissions.");
            }
        } else {
            // Stop Camera
            // We only stop tracks if explicitly stopping broadcast
            const stream = videoRef.current?.srcObject as MediaStream;
            if (stream) {
                stream.getTracks().forEach(track => track.stop());
            }
            if (videoRef.current) {
                videoRef.current.srcObject = null;
            }
            MockDb.setBroadcastStream(null);

            const newConfig = MockDb.updateBroadcastConfig({ 
                isActive: false, 
                startedAt: ''
            });
            setBroadcastConfig(newConfig);
        }
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 h-full w-full">
            {/* Left Column: Text Feed */}
            <div className="flex flex-col border-r border-slate-100 h-full overflow-hidden">
                <div className="p-6 border-b border-slate-100 flex-shrink-0">
                    <h3 className="font-bold text-sm mb-4 flex items-center gap-2">
                        <MessageSquare size={16} /> Text Broadcast
                    </h3>
                    <form onSubmit={handlePublish} className="space-y-4">
                        <div className="flex gap-2">
                            {(['INFO', 'ALERT', 'RESULT'] as const).map(t => (
                                <button key={t} type="button" onClick={() => setType(t)} className={`flex-1 py-1.5 rounded-lg text-xs font-bold border ${type === t ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-500 border-slate-200'}`}>{t}</button>
                            ))}
                        </div>
                        <textarea className="w-full h-24 p-3 bg-slate-50 border border-slate-200 rounded-xl resize-none text-xs outline-none" placeholder="Type update..." value={message} onChange={e => setMessage(e.target.value)} />
                        <button className="w-full py-3 bg-slate-900 text-white rounded-xl font-bold text-sm hover:bg-black transition-colors">Publish Update</button>
                    </form>
                </div>
                <div className="flex-1 overflow-y-auto p-6 bg-slate-50/50">
                    <div className="space-y-3">
                        {feed.map(item => (
                            <div key={item.id} className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm">
                                <div className="flex justify-between mb-1">
                                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${item.type === 'ALERT' ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'}`}>{item.type}</span>
                                    <span className="text-[10px] text-slate-400">{new Date(item.timestamp).toLocaleTimeString()}</span>
                                </div>
                                <p className="text-xs text-slate-800">{item.content}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Right Column: Video Control */}
            <div className="p-8 h-full overflow-y-auto bg-slate-50">
                 <h3 className="font-bold text-sm mb-6 flex items-center gap-2">
                    <MonitorPlay size={16} className="text-red-600" /> One-Way Live Stream
                </h3>
                
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                    <div className="mb-6">
                        <div className={`aspect-video rounded-xl bg-black flex items-center justify-center relative overflow-hidden group`}>
                             <video ref={videoRef} className="w-full h-full object-cover transform scale-x-[-1]" autoPlay muted playsInline />
                             
                             {!broadcastConfig.isActive && !videoRef.current?.srcObject && (
                                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                                    <CameraOff size={48} className="text-slate-700 mb-2" />
                                    <p className="text-slate-500 text-xs">Camera Inactive</p>
                                </div>
                             )}

                             <div className="absolute top-2 right-2 px-2 py-1 rounded bg-black/60 text-white text-[10px] font-bold flex items-center gap-1">
                                 <div className={`w-1.5 h-1.5 rounded-full ${broadcastConfig.isActive ? 'bg-red-500 animate-pulse' : 'bg-slate-400'}`}></div>
                                 {broadcastConfig.isActive ? 'ON AIR' : 'OFFLINE'}
                             </div>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <p className="text-xs text-slate-500 font-medium">
                            <strong className="text-slate-900">Broadcast Instructions:</strong> This will activate your camera and stream directly to the Public Dashboard. Ensure you have a stable connection.
                        </p>

                        <div className="flex items-center gap-4 pt-2">
                            <button 
                                onClick={toggleBroadcast}
                                className={`w-full py-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-lg ${
                                    broadcastConfig.isActive 
                                    ? 'bg-red-600 text-white hover:bg-red-700' 
                                    : 'bg-slate-900 text-white hover:bg-black'
                                }`}
                            >
                                {broadcastConfig.isActive ? (
                                    <><XCircle size={20} /> End Live Stream</>
                                ) : (
                                    <><Camera size={20} /> Start Live Broadcast</>
                                )}
                            </button>
                        </div>
                         
                        {broadcastConfig.isActive && (
                            <div className="p-3 bg-red-50 text-red-700 text-xs rounded-lg border border-red-100 text-center animate-pulse font-bold">
                                You are LIVE. All public users can see this feed.
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}

const IncidentsModule: React.FC<{
    incidents: IncidentReport[];
    selectedId: string | null;
    onSelect: (id: string) => void;
    onAnalyze: (incident: IncidentReport) => void;
    onUpdate: () => void;
    analyzingId: string | null;
}> = ({incidents, selectedId, onSelect, onAnalyze, onUpdate, analyzingId}) => {
    // Filter State
    const [filterType, setFilterType] = useState<string>('ALL');
    const [filterSeverity, setFilterSeverity] = useState<string>('ALL');
    const [filterStatus, setFilterStatus] = useState<string>('ALL');
    const [dateFrom, setDateFrom] = useState<string>('');
    const [dateTo, setDateTo] = useState<string>('');
    const [sortOrder, setSortOrder] = useState<string>('NEWEST');
    const [showFilters, setShowFilters] = useState(false);
    
    // Triage State
    const [triageChanges, setTriageChanges] = useState<Partial<IncidentReport>>({});

    // Staff
    const staff = MockDb.getStaff();

    // Effect to reset triage changes when selection changes
    useEffect(() => {
        if (selectedId) {
            const incident = incidents.find(i => i.id === selectedId);
            if (incident) {
                setTriageChanges({
                    assignedTo: incident.assignedTo || '',
                    status: incident.status,
                    severity: incident.severity
                });
            }
        }
    }, [selectedId, incidents]);

    // Apply filters
    const filteredIncidents = incidents.filter(inc => {
        if (filterType !== 'ALL' && inc.type !== filterType) return false;
        if (filterSeverity !== 'ALL' && inc.severity !== filterSeverity) return false;
        if (filterStatus !== 'ALL' && inc.status !== filterStatus) return false;
        
        if (dateFrom) {
            const incDate = new Date(inc.timestamp);
            const fromDate = new Date(dateFrom);
            if (incDate < fromDate) return false;
        }
        if (dateTo) {
            const incDate = new Date(inc.timestamp);
            const toDate = new Date(dateTo);
            toDate.setHours(23, 59, 59, 999);
            if (incDate > toDate) return false;
        }

        return true;
    }).sort((a, b) => {
        if (sortOrder === 'NEWEST') return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
        if (sortOrder === 'OLDEST') return new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime();
        if (sortOrder === 'SEVERITY_DESC') {
            const severityMap: Record<string, number> = { 'CRITICAL': 3, 'HIGH': 2, 'MEDIUM': 1, 'LOW': 0 };
            return (severityMap[b.severity] || 0) - (severityMap[a.severity] || 0);
        }
        return 0;
    });

    const resetFilters = () => {
        setFilterType('ALL');
        setFilterSeverity('ALL');
        setFilterStatus('ALL');
        setDateFrom('');
        setDateTo('');
        setSortOrder('NEWEST');
    }

    const handleSaveTriage = () => {
        if (selectedId) {
            MockDb.updateIncidentStatus(selectedId, triageChanges);
            onUpdate();
        }
    }

    const currentIncident = incidents.find(i => i.id === selectedId);

    return (
        <div className="flex h-full w-full">
            <div className="w-1/3 border-r border-slate-100 flex flex-col bg-white">
                {/* Header / Filter Toggle */}
                <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-white sticky top-0 z-10 flex-shrink-0">
                    <h3 className="font-bold text-sm text-slate-700 flex items-center gap-2">
                        <AlertCircle size={16} /> Reports ({filteredIncidents.length})
                    </h3>
                    <button 
                        onClick={() => setShowFilters(!showFilters)} 
                        className={`p-2 rounded-lg transition-colors flex items-center gap-1 text-xs font-bold ${showFilters ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                    >
                        <Filter size={14} /> Filters
                    </button>
                </div>

                {/* Filter Panel */}
                {showFilters && (
                    <div className="p-4 bg-slate-50 border-b border-slate-100 animate-fade-in space-y-3 shadow-inner flex-shrink-0">
                        <div className="grid grid-cols-2 gap-2">
                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-slate-400 uppercase">Type</label>
                                <select className="w-full text-xs p-2 rounded-lg border border-slate-200 outline-none" value={filterType} onChange={e => setFilterType(e.target.value)}>
                                    <option value="ALL">All Types</option>
                                    {Object.values(IncidentType).map(t => <option key={t} value={t}>{t}</option>)}
                                </select>
                            </div>
                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-slate-400 uppercase">Severity</label>
                                <select className="w-full text-xs p-2 rounded-lg border border-slate-200 outline-none" value={filterSeverity} onChange={e => setFilterSeverity(e.target.value)}>
                                    <option value="ALL">All Levels</option>
                                    {['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].map(s => <option key={s} value={s}>{s}</option>)}
                                </select>
                            </div>
                             <div className="space-y-1">
                                <label className="text-[10px] font-bold text-slate-400 uppercase">Status</label>
                                <select className="w-full text-xs p-2 rounded-lg border border-slate-200 outline-none" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
                                    <option value="ALL">All Status</option>
                                    {['PENDING', 'IN_PROGRESS', 'RESOLVED', 'DISMISSED'].map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
                                </select>
                            </div>
                             <div className="space-y-1">
                                <label className="text-[10px] font-bold text-slate-400 uppercase">Sort By</label>
                                <select className="w-full text-xs p-2 rounded-lg border border-slate-200 outline-none" value={sortOrder} onChange={e => setSortOrder(e.target.value)}>
                                    <option value="NEWEST">Newest First</option>
                                    <option value="OLDEST">Oldest First</option>
                                    <option value="SEVERITY_DESC">Highest Severity</option>
                                </select>
                            </div>
                        </div>

                        <div className="space-y-1 pt-1 border-t border-slate-200">
                             <label className="text-[10px] font-bold text-slate-400 uppercase">Date Range</label>
                             <div className="flex gap-2">
                                <input type="date" className="w-full text-xs p-1.5 rounded-lg border border-slate-200" value={dateFrom} onChange={e => setDateFrom(e.target.value)} />
                                <span className="text-slate-400 self-center">-</span>
                                <input type="date" className="w-full text-xs p-1.5 rounded-lg border border-slate-200" value={dateTo} onChange={e => setDateTo(e.target.value)} />
                             </div>
                        </div>

                        <div className="flex justify-end pt-2">
                            <button onClick={resetFilters} className="text-xs text-red-600 hover:text-red-700 font-bold flex items-center gap-1">
                                <XCircle size={12} /> Clear Filters
                            </button>
                        </div>
                    </div>
                )}

                {/* List */}
                <div className="flex-1 overflow-y-auto p-2 space-y-2 bg-slate-50/30">
                    {filteredIncidents.length === 0 ? (
                        <div className="text-center py-10 text-slate-400">
                            <Filter size={24} className="mx-auto mb-2 opacity-20" />
                            <p className="text-xs">No incidents match filters.</p>
                        </div>
                    ) : (
                        filteredIncidents.map((inc: IncidentReport) => (
                            <div 
                                key={inc.id}
                                onClick={() => onSelect(inc.id)}
                                className={`p-3 rounded-xl cursor-pointer transition-all border ${
                                    selectedId === inc.id 
                                    ? 'bg-slate-900 text-white border-slate-900 shadow-md transform scale-[1.02]' 
                                    : 'bg-white hover:bg-slate-50 border-transparent hover:border-slate-200 shadow-sm'
                                }`}
                            >
                                <div className="flex justify-between items-start mb-1">
                                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                                        selectedId === inc.id 
                                        ? 'bg-white/20 text-white' 
                                        : inc.severity === 'CRITICAL' ? 'bg-red-100 text-red-700' : inc.severity === 'HIGH' ? 'bg-orange-100 text-orange-700' : 'bg-slate-100 text-slate-600'
                                    }`}>
                                        {inc.severity}
                                    </span>
                                    <span className={`text-[10px] font-mono ${selectedId === inc.id ? 'text-slate-400' : 'text-slate-400'}`}>
                                        {new Date(inc.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                    </span>
                                </div>
                                <h4 className="font-bold text-sm truncate">{inc.type}</h4>
                                <p className={`text-xs mt-1 truncate ${selectedId === inc.id ? 'text-slate-300' : 'text-slate-500'}`}>
                                    {inc.description}
                                </p>
                            </div>
                        ))
                    )}
                </div>
            </div>
            <div className="w-2/3 p-6 overflow-y-auto min-h-0">
                {currentIncident ? (
                    <div className="space-y-6">
                        <div className="flex justify-between items-start">
                            <div>
                                <h2 className="text-2xl font-bold text-slate-900">Incident Report</h2>
                                <p className="text-sm text-slate-500">ID: {selectedId}</p>
                            </div>
                            <span className={`px-3 py-1 text-xs font-bold rounded-full uppercase ${currentIncident.status === 'RESOLVED' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                {currentIncident.status.replace('_', ' ')}
                            </span>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Main Content */}
                            <div className="space-y-4">
                                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                                    <p className="text-slate-800 leading-relaxed font-medium">
                                        {currentIncident.description}
                                    </p>
                                </div>

                                {currentIncident.mediaUrl && (
                                    <div className="rounded-xl overflow-hidden border border-slate-200">
                                        <img src={currentIncident.mediaUrl} className="w-full h-48 object-cover" />
                                        <div className="p-2 bg-slate-100 text-xs text-center text-slate-500 font-bold">Attached Evidence</div>
                                    </div>
                                )}

                                <div className="border border-indigo-100 bg-indigo-50/50 rounded-xl p-5">
                                    <div className="flex items-center gap-2 mb-3">
                                        <Bot className="text-indigo-600" size={18} />
                                        <h4 className="font-bold text-indigo-900 text-sm">AI Assessment</h4>
                                    </div>
                                    {currentIncident.aiAnalysis ? (
                                        <p className="text-sm text-indigo-800">{currentIncident.aiAnalysis}</p>
                                    ) : (
                                        <button 
                                            onClick={() => onAnalyze(currentIncident)}
                                            disabled={analyzingId === selectedId}
                                            className="px-4 py-2 bg-indigo-600 text-white text-xs font-bold rounded-lg hover:bg-indigo-700"
                                        >
                                            {analyzingId === selectedId ? 'Analyzing...' : 'Run Analysis'}
                                        </button>
                                    )}
                                </div>
                            </div>
                            
                            {/* Triage / Workflow Panel */}
                            <div className="space-y-4">
                                <div className="p-5 bg-white border border-slate-200 rounded-xl shadow-sm">
                                    <h3 className="font-bold text-sm text-slate-900 mb-4 border-b border-slate-100 pb-2">Triage & Resolution</h3>
                                    
                                    <div className="space-y-4">
                                        <div>
                                            <label className="text-xs font-bold text-slate-400 uppercase block mb-1">Assignee</label>
                                            <select 
                                                className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium outline-none focus:ring-1 focus:ring-black"
                                                value={triageChanges.assignedTo || ''}
                                                onChange={e => setTriageChanges({...triageChanges, assignedTo: e.target.value})}
                                            >
                                                <option value="">-- Unassigned --</option>
                                                {staff.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                                            </select>
                                        </div>

                                        <div>
                                            <label className="text-xs font-bold text-slate-400 uppercase block mb-1">Workflow Status</label>
                                            <select 
                                                className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium outline-none focus:ring-1 focus:ring-black"
                                                value={triageChanges.status || 'PENDING'}
                                                onChange={e => setTriageChanges({...triageChanges, status: e.target.value as any})}
                                            >
                                                {['PENDING', 'IN_PROGRESS', 'RESOLVED', 'DISMISSED'].map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
                                            </select>
                                        </div>

                                        <div>
                                            <label className="text-xs font-bold text-slate-400 uppercase block mb-1">Priority Level</label>
                                            <select 
                                                className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium outline-none focus:ring-1 focus:ring-black"
                                                value={triageChanges.severity || 'LOW'}
                                                onChange={e => setTriageChanges({...triageChanges, severity: e.target.value as any})}
                                            >
                                                {['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].map(s => <option key={s} value={s}>{s}</option>)}
                                            </select>
                                        </div>

                                        <button 
                                            onClick={handleSaveTriage}
                                            className="w-full mt-2 bg-black text-white py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-2 hover:bg-slate-800 transition-colors"
                                        >
                                            <Save size={14} /> Update Ticket
                                        </button>
                                    </div>
                                </div>
                                
                                <div className="p-4 bg-slate-50 rounded-xl text-xs text-slate-500">
                                    <p className="font-bold mb-1">Audit Log</p>
                                    <p>Ticket created at {new Date(currentIncident.timestamp).toLocaleString()}</p>
                                    {currentIncident.assignedTo && <p className="mt-1">Assigned to: {staff.find(s=>s.id === currentIncident.assignedTo)?.name || currentIncident.assignedTo}</p>}
                                </div>
                            </div>
                        </div>
                    </div>
                ) : <div className="flex items-center justify-center h-full text-slate-400">Select an incident to view details</div>}
            </div>
        </div>
    );
};

const TalliesModule: React.FC<any> = ({tallies, selectedId, onSelect, onVerify}) => (
    <div className="flex h-full w-full">
        <div className="w-1/3 border-r border-slate-100 overflow-y-auto p-2 space-y-2 bg-white flex-shrink-0">
            {tallies.length === 0 && <div className="p-4 text-center text-slate-400 text-xs">No tallies submitted yet.</div>}
            {tallies.map((tally: TallyReport) => (
                <div 
                    key={tally.id}
                    onClick={() => onSelect(tally.id)}
                    className={`p-3 rounded-xl cursor-pointer transition-all border ${
                        selectedId === tally.id 
                        ? 'bg-slate-900 text-white border-slate-900 shadow-md' 
                        : 'bg-white hover:bg-slate-50 border-transparent hover:border-slate-200'
                    }`}
                >
                        <div className="flex justify-between items-center mb-1">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                            selectedId === tally.id 
                            ? 'bg-white/20 text-white' 
                            : tally.verified ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
                        }`}>
                            {tally.verified ? 'Verified' : 'Pending'}
                        </span>
                        <span className="text-[10px] font-bold opacity-60">Form {tally.formType} • {tally.position}</span>
                        </div>
                        <h4 className="font-bold text-sm truncate">{MockDb.getStations().find(s => s.id === tally.stationId)?.name}</h4>
                </div>
            ))}
        </div>
        <div className="w-2/3 p-6 overflow-y-auto min-h-0">
             {selectedId && tallies.find((t:any) => t.id === selectedId) ? (
                 <div className="space-y-6">
                     <div className="flex justify-between items-center">
                        <div>
                            <h2 className="text-xl font-bold">
                                {MockDb.getStations().find(s => s.id === tallies.find((t:any) => t.id === selectedId)?.stationId)?.name}
                            </h2>
                            <p className="text-sm text-slate-500 font-bold uppercase">{tallies.find((t:any) => t.id === selectedId)?.position} Tally</p>
                        </div>
                        {!tallies.find((t:any) => t.id === selectedId)?.verified && (
                            <button onClick={() => onVerify(selectedId)} className="bg-green-600 text-white px-4 py-2 rounded-lg font-bold text-sm">Verify Tally</button>
                        )}
                     </div>
                     <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                         {Object.entries(tallies.find((t:any) => t.id === selectedId)?.votes || {}).map(([cId, count]) => {
                             const c = MockDb.getCandidates().find(cand => cand.id === cId);
                             return (
                                 <div key={cId} className="flex justify-between py-2 border-b border-slate-200 last:border-0">
                                     <div className="flex items-center gap-2">
                                        <div className="w-3 h-3 rounded-full" style={{backgroundColor: c?.color || '#000'}}></div>
                                        <span className="font-medium text-slate-700">{c?.name || 'Unknown Candidate'}</span>
                                     </div>
                                     <span className="font-bold">{count as number}</span>
                                 </div>
                             )
                         })}
                     </div>
                     {tallies.find((t:any) => t.id === selectedId)?.proofImageUrl && (
                        <div className="rounded-xl overflow-hidden border border-slate-200">
                             <img src={tallies.find((t:any) => t.id === selectedId)?.proofImageUrl} className="w-full object-contain" />
                        </div>
                    )}
                 </div>
             ) : <div className="flex items-center justify-center h-full text-slate-400">Select a tally</div>}
        </div>
    </div>
);