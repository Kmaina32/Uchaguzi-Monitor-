import React, { useState, useEffect, useRef, useMemo } from 'react';
import { MockDb } from '../services/mockDb';
import { IncidentType, ChatMessage, ElectionPosition } from '../types';
import { Camera, Send, AlertTriangle, FileText, Check, MapPin, ChevronRight, X, Clock, Shield, Lock, MessageCircle, CheckCircle, CheckCheck, Phone, Video, Mic, Wifi } from 'lucide-react';

export const ObserverPortal: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'TALLY' | 'INCIDENT' | 'CHAT'>('TALLY');
  const stations = MockDb.getStations();
  
  // Use a simulated agent ID for now
  const agent = MockDb.getAgents()[0]; 

  return (
    <div className="max-w-7xl mx-auto h-full flex flex-col">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-full">
        
        {/* LEFT COLUMN (3 cols) - Profile & Station Info */}
        <div className="lg:col-span-3 space-y-6">
          
          {/* Agent Card */}
          <div className="bg-black text-white p-6 rounded-3xl shadow-xl shadow-slate-200 relative overflow-hidden">
             <div className="absolute top-0 right-0 p-4 opacity-10">
                <Shield size={100} />
             </div>
             <div className="relative z-10">
                <div className="flex justify-between items-start mb-4">
                <div>
                    <h2 className="text-xl font-bold">Jambo, Agent.</h2>
                    <p className="text-slate-400 text-sm mt-1">ID: {agent.id}</p>
                </div>
                <div className="h-10 w-10 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                    <MapPin className="text-white h-5 w-5" />
                </div>
                </div>
                
                <div className="bg-white/10 rounded-xl p-3 backdrop-blur-sm mb-3">
                    <p className="text-[10px] uppercase text-slate-300 font-bold tracking-wider mb-1">Assigned Station</p>
                    <p className="font-bold text-sm">{stations.find(s=>s.id === agent.stationId)?.name}</p>
                    <p className="text-xs text-slate-300">{stations.find(s=>s.id === agent.stationId)?.region}</p>
                </div>

                <div className="bg-white/10 rounded-xl p-3 backdrop-blur-sm">
                    <p className="text-[10px] uppercase text-slate-300 font-bold tracking-wider mb-1">Affiliation</p>
                    <p className="font-bold text-sm">{agent.partyAffiliation}</p>
                </div>
            </div>
          </div>

          {/* Guidelines */}
          <div className="hidden lg:block bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
             <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
                <Check size={16} className="text-green-600" /> Observation Checklist
             </h3>
             <ul className="space-y-3">
                 {[
                    "Arrive at station by 5:30 AM",
                    "Verify ballot box is empty",
                    "Check KIEMS kit battery",
                    "Log turnout every 2 hours",
                    "Secure Form 34A photo"
                 ].map((item, i) => (
                     <li key={i} className="flex items-start gap-2 text-sm text-slate-600">
                         <div className="w-1.5 h-1.5 rounded-full bg-slate-300 mt-1.5"></div>
                         {item}
                     </li>
                 ))}
             </ul>
          </div>
        </div>

        {/* CENTER COLUMN (6 cols) - Forms */}
        <div className="lg:col-span-5 flex flex-col min-h-0">
            
            {/* Tab Switcher */}
            <div className="bg-slate-200/50 p-1 rounded-xl flex relative mb-6 flex-shrink-0">
                <button 
                onClick={() => setActiveTab('TALLY')}
                className={`flex-1 py-3 text-sm font-bold rounded-lg transition-all duration-300 flex items-center justify-center gap-2 ${
                    activeTab === 'TALLY' 
                    ? 'bg-white text-black shadow-sm transform scale-[1.02]' 
                    : 'text-slate-500 hover:text-slate-700'
                }`}
                >
                <FileText size={16} /> Submit Tally
                </button>
                <button 
                onClick={() => setActiveTab('INCIDENT')}
                className={`flex-1 py-3 text-sm font-bold rounded-lg transition-all duration-300 flex items-center justify-center gap-2 ${
                    activeTab === 'INCIDENT' 
                    ? 'bg-white text-red-600 shadow-sm transform scale-[1.02]' 
                    : 'text-slate-500 hover:text-slate-700'
                }`}
                >
                <AlertTriangle size={16} /> Incident
                </button>
                <button 
                onClick={() => setActiveTab('CHAT')}
                className={`flex-1 py-3 text-sm font-bold rounded-lg transition-all duration-300 flex items-center justify-center gap-2 lg:hidden ${
                    activeTab === 'CHAT' 
                    ? 'bg-white text-blue-600 shadow-sm transform scale-[1.02]' 
                    : 'text-slate-500 hover:text-slate-700'
                }`}
                >
                <MessageCircle size={16} /> Chat
                </button>
            </div>
            
            <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-sm animate-fade-in flex-1 overflow-y-auto min-h-0">
                {activeTab === 'TALLY' && <TallyForm stationId={agent.stationId} />}
                {activeTab === 'INCIDENT' && <IncidentForm stationId={agent.stationId} />}
                {activeTab === 'CHAT' && <div className="h-full"><SecureChatWidget isMobile={true} /></div>}
            </div>
        </div>

        {/* RIGHT COLUMN (4 cols) - Secure Chat (Desktop) */}
        <div className="hidden lg:block lg:col-span-4 h-full min-h-0">
            <SecureChatWidget />
        </div>
      </div>
    </div>
  );
};

const SecureChatWidget: React.FC<{isMobile?: boolean}> = ({ isMobile }) => {
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [input, setInput] = useState("");
    const [isLive, setIsLive] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const videoRef = useRef<HTMLVideoElement>(null);
    const [callingAdmin, setCallingAdmin] = useState(false);

    useEffect(() => {
        setMessages(MockDb.getMessages());
        const interval = setInterval(() => {
            setMessages(MockDb.getMessages());
        }, 5000);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const handleSend = (e: React.FormEvent) => {
        e.preventDefault();
        if(!input.trim()) return;

        MockDb.sendMessage({
            id: Math.random().toString(36).substr(2, 9),
            senderId: 'a1', // Simulating current user
            senderName: 'Me',
            content: input,
            timestamp: new Date().toISOString(),
            channel: 'GLOBAL'
        });
        setInput("");
        setMessages(MockDb.getMessages());
    };

    const toggleLive = async () => {
        if (!isLive) {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                    setIsLive(true);
                }
            } catch (err) {
                console.error("Error accessing media devices", err);
                alert("Could not access camera/microphone");
            }
        } else {
            if (videoRef.current && videoRef.current.srcObject) {
                const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
                tracks.forEach(track => track.stop());
                videoRef.current.srcObject = null;
            }
            setIsLive(false);
        }
    };

    const triggerCall = () => {
        setCallingAdmin(true);
        setTimeout(() => setCallingAdmin(false), 3000); // Simulate call connecting then dropping or mock UI
        alert("Secure Priority Line: Connecting to HQ Ops Director...");
    };

    const groupedMessages = useMemo(() => {
        const groups: Record<string, ChatMessage[]> = {};
        messages.forEach(msg => {
            const date = new Date(msg.timestamp).toDateString();
            if (!groups[date]) groups[date] = [];
            groups[date].push(msg);
        });
        return groups;
    }, [messages]);

    const getDateLabel = (dateStr: string) => {
        const date = new Date(dateStr);
        const today = new Date();
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);

        if (date.toDateString() === today.toDateString()) return 'Today';
        if (date.toDateString() === yesterday.toDateString()) return 'Yesterday';
        return date.toLocaleDateString();
    };

    return (
        <div className={`bg-white rounded-3xl border border-slate-200 shadow-sm flex flex-col overflow-hidden h-full`}>
            {/* Header with E2E Encryption Status */}
            <div className="p-4 bg-slate-900 text-white flex justify-between items-center relative overflow-hidden flex-shrink-0">
                <div className="absolute inset-0 bg-gradient-to-r from-slate-900 to-slate-800 z-0"></div>
                <div className="flex items-center gap-3 relative z-10">
                     <div className="relative">
                         <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center border border-slate-600 shadow-inner">
                            <Shield size={18} className="text-green-400" />
                         </div>
                         <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 border-2 border-slate-900 rounded-full animate-pulse"></div>
                    </div>
                    <div>
                        <h4 className="font-bold text-sm leading-tight">HQ Secure Line</h4>
                        <p className="text-[10px] text-green-400 font-medium tracking-wide uppercase flex items-center gap-1">
                            <Lock size={10} /> End-to-End Encrypted
                        </p>
                    </div>
                </div>
                <div className="flex gap-2 relative z-10">
                    <button 
                        onClick={triggerCall}
                        className="p-2 bg-slate-800 hover:bg-slate-700 rounded-full border border-slate-700 transition-colors text-slate-200"
                        title="Call Admin"
                    >
                        <Phone size={18} />
                    </button>
                    <button 
                        onClick={toggleLive}
                        className={`p-2 rounded-full border transition-colors ${isLive ? 'bg-red-600 border-red-500 text-white animate-pulse' : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-200'}`}
                        title="Go Live"
                    >
                        <Video size={18} />
                    </button>
                </div>
            </div>

            {/* WebRTC Video Area */}
            {isLive && (
                <div className="relative bg-black h-48 flex-shrink-0 border-b border-slate-800">
                    <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
                    <div className="absolute top-2 left-2 bg-red-600 px-2 py-1 rounded text-[10px] font-bold text-white flex items-center gap-1">
                        <span className="w-2 h-2 bg-white rounded-full animate-pulse"></span> LIVE FEED
                    </div>
                    <div className="absolute bottom-2 right-2 text-xs text-white/70 font-mono">
                         Uplink: <span className="text-green-400">Stable</span>
                    </div>
                </div>
            )}
            
            <div className="flex-1 overflow-y-auto p-4 space-y-6 bg-slate-50 scroll-smooth min-h-0">
                {/* Visual Key Exchange Indicator */}
                <div className="flex justify-center my-2">
                    <div className="bg-yellow-50 text-yellow-700 border border-yellow-100 rounded-full px-3 py-1 text-[10px] font-bold flex items-center gap-1">
                        <Lock size={10} /> Session keys exchanged verified
                    </div>
                </div>

                {Object.keys(groupedMessages).length === 0 && (
                    <div className="flex flex-col items-center justify-center h-full text-slate-300 opacity-60">
                        <MessageCircle size={48} className="mb-2" />
                        <p className="text-xs font-bold uppercase">No messages</p>
                    </div>
                )}

                {Object.entries(groupedMessages).map(([date, msgs]) => (
                    <div key={date}>
                        <div className="flex justify-center mb-4 sticky top-0 z-10">
                             <span className="text-[10px] font-bold text-slate-500 bg-slate-200/80 backdrop-blur-sm px-3 py-1 rounded-full uppercase tracking-wider shadow-sm">
                                {getDateLabel(date)}
                            </span>
                        </div>
                        <div className="space-y-4">
                            {(msgs as ChatMessage[]).map((msg) => {
                                const isMe = msg.senderId === 'a1';
                                return (
                                    <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} animate-fade-in`}>
                                        <div className={`max-w-[85%] relative group ${isMe ? 'items-end' : 'items-start'}`}>
                                             {!isMe && (
                                                <div className="flex items-center gap-2 mb-1 ml-1">
                                                     <div className={`w-4 h-4 rounded-full flex items-center justify-center text-[8px] font-bold ${msg.isAdmin ? 'bg-slate-800 text-white' : 'bg-blue-100 text-blue-700'}`}>
                                                         {msg.senderName.charAt(0)}
                                                     </div>
                                                     <span className={`text-[10px] font-bold uppercase ${msg.isAdmin ? 'text-green-600' : 'text-slate-500'}`}>{msg.senderName}</span>
                                                     {msg.isAdmin && <Shield size={10} className="text-green-600" />}
                                                </div>
                                             )}
                                            
                                            <div className={`p-3.5 rounded-2xl text-sm shadow-sm leading-relaxed ${
                                                isMe 
                                                ? 'bg-blue-600 text-white rounded-br-sm' 
                                                : msg.isAdmin 
                                                    ? 'bg-slate-800 text-white rounded-bl-sm'
                                                    : 'bg-white border border-slate-200 text-slate-800 rounded-bl-sm'
                                            }`}>
                                                {msg.content}
                                            </div>
                                            
                                            <div className={`flex items-center gap-1 mt-1 px-1 ${isMe ? 'justify-end' : 'justify-start'}`}>
                                                <span className="text-[10px] text-slate-400 font-medium">
                                                    {new Date(msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                                </span>
                                                {isMe && (
                                                    <CheckCheck size={12} className="text-blue-500" />
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                ))}
                <div ref={messagesEndRef} />
            </div>

            <form onSubmit={handleSend} className="p-3 bg-white border-t border-slate-100 flex gap-2 items-center flex-shrink-0">
                <button type="button" className="p-2 text-slate-400 hover:text-slate-600 transition-colors rounded-full hover:bg-slate-100">
                    <Camera size={20} />
                </button>
                <div className="flex-1 relative">
                    <input 
                        className="w-full bg-slate-100 rounded-full pl-4 pr-4 py-3 text-sm focus:ring-2 focus:ring-blue-500/20 focus:bg-white border border-transparent focus:border-blue-500 outline-none transition-all"
                        placeholder="Type a secure message..."
                        value={input}
                        onChange={e => setInput(e.target.value)}
                    />
                </div>
                <button 
                    type="submit" 
                    disabled={!input.trim()}
                    className={`p-3 rounded-full text-white transition-all shadow-md ${
                        input.trim() 
                        ? 'bg-blue-600 hover:bg-blue-700 scale-100' 
                        : 'bg-slate-300 scale-95 cursor-not-allowed'
                    }`}
                >
                    <Send size={18} />
                </button>
            </form>
        </div>
    );
};

const TallyForm: React.FC<{stationId: string}> = ({stationId}) => {
  const stations = MockDb.getStations();
  const [selectedPosition, setSelectedPosition] = useState<ElectionPosition>(ElectionPosition.PRESIDENT);
  
  // Dynamically fetch candidates matching the position AND the station's region
  const candidates = useMemo(() => {
    return MockDb.getCandidatesByPositionAndLocation(selectedPosition, stationId);
  }, [selectedPosition, stationId]);

  const [formData, setFormData] = useState({
    stationId: stationId,
    votes: {} as Record<string, number>,
  });
  const [submitted, setSubmitted] = useState(false);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);

  const handleVoteChange = (cId: string, val: string) => {
    setFormData(prev => ({
      ...prev,
      votes: { ...prev.votes, [cId]: parseInt(val) || 0 }
    }));
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
        const reader = new FileReader();
        reader.onload = (ev) => {
            setPhotoPreview(ev.target?.result as string);
        }
        reader.readAsDataURL(e.target.files[0]);
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    MockDb.addTally({
      id: Math.random().toString(36).substr(2, 9),
      stationId: formData.stationId,
      position: selectedPosition,
      votes: formData.votes,
      timestamp: new Date().toISOString(),
      verified: false,
      submittedBy: 'Field Agent (Mobile)',
      formType: '34A',
      source: 'OBSERVER',
      proofImageUrl: photoPreview || undefined
    });
    setTimeout(() => {
        setSubmitted(false);
        setPhotoPreview(null);
        setFormData(prev => ({...prev, votes: {}}));
    }, 3000);
  };

  if (submitted) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center animate-pulse">
        <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mb-6 shadow-lg shadow-green-200">
          <Check className="w-10 h-10 text-white" />
        </div>
        <h3 className="text-2xl font-bold text-slate-900">Tally Sent!</h3>
        <p className="text-slate-500 mt-2 px-8">Data encrypted and pushed to ledger.</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="space-y-3">
        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Confirmed Location</label>
        <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between">
             <span className="font-bold text-slate-900">{stations.find(s=>s.id === formData.stationId)?.name}</span>
             <CheckCircle className="text-green-500" size={18} />
        </div>
      </div>

      <div className="space-y-3">
        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Select Election</label>
        <select 
            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-sm outline-none focus:ring-2 focus:ring-black"
            value={selectedPosition}
            onChange={(e) => {
                setSelectedPosition(e.target.value as ElectionPosition);
                setFormData(prev => ({...prev, votes: {}})); // Reset votes on change
            }}
        >
            {Object.values(ElectionPosition).map(p => <option key={p} value={p}>{p.replace('_', ' ')}</option>)}
        </select>
      </div>

      <div className="space-y-4">
        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Enter Results</label>
        {candidates.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {candidates.map(c => (
                <div key={c.id} className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between hover:border-black/20 transition-colors">
                    <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-sm overflow-hidden border border-slate-100" style={{ backgroundColor: c.color }}>
                        {c.avatarUrl ? <img src={c.avatarUrl} className="w-full h-full object-cover" /> : c.name.charAt(0)}
                    </div>
                    <div>
                        <p className="font-bold text-slate-900 leading-tight">{c.name}</p>
                        <p className="text-[10px] text-slate-500 font-medium uppercase">{c.party}</p>
                    </div>
                    </div>
                    <input 
                    type="number" 
                    inputMode="numeric"
                    pattern="[0-9]*"
                    placeholder="0"
                    className="w-24 bg-slate-50 border-none rounded-xl py-3 px-4 text-right text-xl font-bold text-slate-900 focus:ring-2 focus:ring-black/5"
                    onChange={(e) => handleVoteChange(c.id, e.target.value)}
                    value={formData.votes[c.id] || ''}
                    required
                    />
                </div>
                ))}
            </div>
        ) : (
            <div className="p-6 bg-slate-50 border border-dashed border-slate-300 rounded-xl text-center text-slate-400 text-sm">
                No candidates found for this position in this region. 
                <br/>Contact Admin to configure campaign.
            </div>
        )}
      </div>

      <div className="space-y-3">
        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Proof (Form 34A)</label>
        <div className="relative group">
            {!photoPreview ? (
                <label className="flex flex-col items-center justify-center w-full h-40 border-2 border-slate-200 border-dashed rounded-2xl cursor-pointer bg-slate-50 hover:bg-slate-100 transition-colors">
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        <Camera className="w-8 h-8 text-slate-400 mb-2" />
                        <p className="text-sm text-slate-500 font-medium">Tap to capture photo</p>
                    </div>
                    <input type="file" className="hidden" accept="image/*" capture="environment" onChange={handlePhotoUpload}/>
                </label>
            ) : (
                <div className="relative w-full h-64 rounded-2xl overflow-hidden shadow-md">
                    <img src={photoPreview} alt="Preview" className="w-full h-full object-cover" />
                    <button 
                        type="button"
                        onClick={() => setPhotoPreview(null)}
                        className="absolute top-2 right-2 bg-black/50 text-white p-2 rounded-full backdrop-blur-sm hover:bg-black/70 transition-colors"
                    >
                        <X size={18} />
                    </button>
                </div>
            )}
        </div>
      </div>

      <button type="submit" disabled={candidates.length === 0} className="w-full bg-black text-white py-4 rounded-2xl font-bold text-lg shadow-xl shadow-slate-200 hover:shadow-2xl hover:scale-[1.01] active:scale-95 transition-all flex items-center justify-center space-x-2 disabled:bg-slate-300 disabled:shadow-none disabled:transform-none">
        <span>Submit Official Tally</span>
        <Send size={20} />
      </button>
    </form>
  );
};

const IncidentForm: React.FC<{stationId: string}> = ({stationId}) => {
  const stations = MockDb.getStations();
  const [formData, setFormData] = useState({
    stationId: stationId,
    type: IncidentType.LOGISTICS,
    description: '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
        const reader = new FileReader();
        reader.onload = (ev) => {
            setPhotoPreview(ev.target?.result as string);
        }
        reader.readAsDataURL(e.target.files[0]);
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    MockDb.addIncident({
      id: Math.random().toString(36).substr(2, 9),
      stationId: formData.stationId,
      type: formData.type,
      description: formData.description,
      severity: 'LOW',
      status: 'PENDING',
      timestamp: new Date().toISOString(),
      mediaUrl: photoPreview || undefined
    });
    setTimeout(() => {
        setSubmitted(false);
        setPhotoPreview(null);
        setFormData(prev => ({...prev, description: ''}));
    }, 3000);
  };

  if (submitted) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center animate-pulse">
        <div className="w-20 h-20 bg-red-500 rounded-full flex items-center justify-center mb-6 shadow-lg shadow-red-200">
          <AlertTriangle className="w-10 h-10 text-white" />
        </div>
        <h3 className="text-2xl font-bold text-slate-900">Incident Logged</h3>
        <p className="text-slate-500 mt-2 px-8">HQ has been notified immediately.</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
       <div className="space-y-3">
        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Confirmed Location</label>
        <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between">
             <span className="font-bold text-slate-900">{stations.find(s=>s.id === formData.stationId)?.name}</span>
             <MapPin className="text-slate-400" size={18} />
        </div>
      </div>

      <div className="space-y-3">
        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Issue Type</label>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {Object.values(IncidentType).map((t) => (
                <button
                    key={t}
                    type="button"
                    onClick={() => setFormData({...formData, type: t})}
                    className={`p-3 rounded-xl text-xs font-bold border transition-all text-left ${
                        formData.type === t 
                        ? 'bg-red-50 border-red-500 text-red-700 shadow-sm' 
                        : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300'
                    }`}
                >
                    {t}
                </button>
            ))}
        </div>
      </div>

      <div className="space-y-3">
        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Details</label>
        <textarea 
          className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-slate-900 shadow-sm focus:border-red-500 focus:ring-1 focus:ring-red-500 outline-none h-32 resize-none font-medium"
          placeholder="Describe the situation with as much detail as possible..."
          value={formData.description}
          onChange={(e) => setFormData({...formData, description: e.target.value})}
          required
        />
      </div>

      <div className="space-y-3">
        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Evidence (Optional)</label>
        {!photoPreview ? (
            <label className="flex items-center justify-center w-full py-4 border-2 border-slate-200 border-dashed rounded-2xl cursor-pointer bg-slate-50 hover:bg-slate-100 transition-colors">
                <Camera className="w-5 h-5 text-slate-400 mr-2" />
                <span className="text-sm text-slate-500 font-medium">Attach Photo</span>
                <input type="file" className="hidden" accept="image/*" capture="environment" onChange={handlePhotoUpload}/>
            </label>
        ) : (
            <div className="relative w-full h-32 rounded-2xl overflow-hidden shadow-md">
                <img src={photoPreview} alt="Preview" className="w-full h-full object-cover" />
                <button 
                    type="button"
                    onClick={() => setPhotoPreview(null)}
                    className="absolute top-2 right-2 bg-black/50 text-white p-2 rounded-full backdrop-blur-sm hover:bg-black/70 transition-colors"
                >
                    <X size={16} />
                </button>
            </div>
        )}
      </div>

      <button type="submit" className="w-full bg-red-600 text-white py-4 rounded-2xl font-bold text-lg shadow-xl shadow-red-200 hover:bg-red-700 hover:shadow-2xl active:scale-95 transition-all flex items-center justify-center space-x-2">
        <FileText size={20} /> <span>Submit Report</span>
      </button>
    </form>
  );
};