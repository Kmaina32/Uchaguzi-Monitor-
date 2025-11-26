import React, { useMemo, useEffect, useState, useRef } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { MockDb } from '../services/mockDb';
import { TallyReport, LiveFeedUpdate, PollingStation, IncidentReport, ElectionPosition, BroadcastConfig } from '../types';
import { generateElectionSummary } from '../services/geminiService';
import { TrendingUp, Activity, MapPin, CheckCircle, UploadCloud, FileText, Camera, X, AlertTriangle, Clock, ArrowRight, Radio, Bell, Users, BarChart as BarChartIcon, MonitorPlay, Volume2, VolumeX, Volume1 } from 'lucide-react';

// A visual component to render a Dot Density map of Kenya
const KenyaMapViz: React.FC<{ stations: PollingStation[], incidents: IncidentReport[], onStationClick: (s: PollingStation) => void }> = ({ stations, incidents, onStationClick }) => {
  // Approximate bounding box for Kenya to normalize coordinates for SVG
  // Lat: ~5N to ~5S, Lng: ~34E to ~42E
  const minLat = -5.0;
  const maxLat = 5.5;
  const minLng = 33.5;
  const maxLng = 42.5;

  const width = 400;
  const height = 400;

  const [popoverStation, setPopoverStation] = useState<PollingStation | null>(null);

  // Project lat/lng to x/y
  const project = (lat: number, lng: number) => {
    const x = ((lng - minLng) / (maxLng - minLng)) * width;
    const y = height - ((lat - minLat) / (maxLat - minLat)) * height;
    return { x, y };
  };

  const sortedStations = useMemo(() => {
    return [...stations].sort((a, b) => b.registeredVoters - a.registeredVoters);
  }, [stations]);
  
  const maxVoters = 2415310; // Nairobi

  return (
    <div className="w-full h-full flex items-center justify-center relative overflow-hidden bg-slate-50 rounded-xl border border-slate-100 p-4" onClick={() => setPopoverStation(null)}>
      {/* Background shape hint (CSS only for now, could be SVG path) */}
      <div className="absolute inset-0 opacity-5 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-slate-400 to-transparent pointer-events-none"></div>
      
      <svg width="100%" height="100%" viewBox={`0 0 ${width} ${height}`} className="max-w-[400px] max-h-[400px]">
         {/* Render stations as density dots */}
         {sortedStations.map((station) => {
           if (!station.lat || !station.lng) return null;
           const { x, y } = project(station.lat, station.lng);
           
           // Calculate visual properties
           const intensity = station.registeredVoters / maxVoters;
           const radius = 3 + (intensity * 12); // Size based on voters
           
           return (
             <g 
                key={station.id} 
                className="group cursor-pointer" 
                onClick={(e) => {
                    e.stopPropagation();
                    setPopoverStation(station);
                }}
             >
               {/* Pulse effect for major hubs */}
               {intensity > 0.4 && (
                 <circle cx={x} cy={y} r={radius * 1.5} fill="rgba(220, 38, 38, 0.2)" className="animate-ping opacity-75">
                    <animate attributeName="r" from={radius} to={radius * 1.8} dur="3s" repeatCount="indefinite" />
                 </circle>
               )}
               
               {/* Main Dot */}
               <circle 
                  cx={x} 
                  cy={y} 
                  r={radius} 
                  fill={`rgba(220, 38, 38, ${0.4 + (intensity * 0.6)})`}
                  stroke="white"
                  strokeWidth={intensity > 0.5 ? 1 : 0.5}
                  className="transition-all duration-300 hover:scale-125 hover:fill-red-600 drop-shadow-sm"
               />
               
               {/* Label for major counties */}
               {intensity > 0.2 && (
                 <text 
                    x={x} 
                    y={y + radius + 8} 
                    textAnchor="middle" 
                    className={`text-[8px] font-bold fill-slate-500 uppercase pointer-events-none transition-opacity ${intensity > 0.4 ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}
                 >
                    {station.name}
                 </text>
               )}

               {/* Tooltip (foreignObject allows HTML inside SVG, but simple title tag works for native tooltip) */}
               <title>{`${station.name}\n${station.registeredVoters.toLocaleString()} Voters`}</title>
             </g>
           )
         })}
      </svg>
      
      {/* Popover */}
      {popoverStation && (() => {
           if (!popoverStation.lat || !popoverStation.lng) return null;
           const { x, y } = project(popoverStation.lat, popoverStation.lng);
           const stationIncidents = incidents.filter(i => i.stationId === popoverStation.id);
           const incidentCount = stationIncidents.length;
           
           return (
               <div 
                  className="absolute z-20 bg-white p-3 rounded-xl shadow-xl border border-slate-200 w-48 animate-fade-in pointer-events-auto"
                  style={{ 
                      left: `${(x / 400) * 100}%`, 
                      top: `${(y / 400) * 100}%`,
                      transform: 'translate(-50%, -110%)' // Shift up and center above dot
                  }}
                  onClick={(e) => e.stopPropagation()}
               >
                  <div className="text-center">
                      <h4 className="font-bold text-slate-900 text-sm leading-tight mb-1">{popoverStation.name}</h4>
                      <p className="text-[10px] text-slate-500 uppercase font-bold mb-2">{popoverStation.region}</p>
                      
                      <div className={`text-xs font-bold mb-3 flex items-center justify-center gap-1 ${incidentCount > 0 ? 'text-red-600' : 'text-green-600'}`}>
                          {incidentCount > 0 ? <AlertTriangle size={12} /> : <CheckCircle size={12} />}
                          {incidentCount} Issue{incidentCount !== 1 ? 's' : ''}
                      </div>
                      
                      <button 
                          onClick={() => {
                              setPopoverStation(null);
                              onStationClick(popoverStation);
                          }}
                          className="w-full bg-black text-white text-[10px] font-bold py-2 rounded-lg hover:bg-slate-800 transition-colors"
                      >
                          View Full Report
                      </button>
                      
                      {/* Little arrow at bottom */}
                      <div className="absolute bottom-[-6px] left-1/2 -translate-x-1/2 w-3 h-3 bg-white border-b border-r border-slate-200 rotate-45"></div>
                  </div>
               </div>
           );
       })()}

      <div className="absolute bottom-4 right-4 text-[10px] text-slate-400 text-right">
         <p className="font-bold">Dot Size = Voter Population</p>
         <p>Map Projection: Equirectangular</p>
         <p className="text-red-500 font-bold mt-1">Tap region for details</p>
      </div>
    </div>
  );
};

const LiveStreamPlayer = () => {
    const [config, setConfig] = useState<BroadcastConfig>(MockDb.getBroadcastConfig());
    const [isMuted, setIsMuted] = useState(true);
    const [volume, setVolume] = useState(1);
    const videoRef = useRef<HTMLVideoElement>(null);
    
    // Poll for config changes AND stream availability
    useEffect(() => {
        const interval = setInterval(() => {
            setConfig(MockDb.getBroadcastConfig());
        }, 1000); // Check more frequently
        return () => clearInterval(interval);
    }, []);

    // Get stream from memory if available
    const stream = MockDb.getBroadcastStream();

    useEffect(() => {
        if (config.isActive && stream && videoRef.current) {
            videoRef.current.srcObject = stream;
        }
    }, [config.isActive, stream]);

    // Apply volume changes
    useEffect(() => {
        if (videoRef.current) {
            videoRef.current.volume = volume;
            // Also sync muted state if volume is 0
            if (volume === 0 && !isMuted) setIsMuted(true);
            if (volume > 0 && isMuted) setIsMuted(false);
        }
    }, [volume]);

    if (!config.isActive) return null;

    return (
        <div className="bg-black rounded-2xl overflow-hidden shadow-lg relative mb-6 border border-slate-800 animate-fade-in group">
            <div className="aspect-video relative bg-slate-900 flex flex-col items-center justify-center overflow-hidden">
                 
                 {stream ? (
                    <video 
                        ref={videoRef} 
                        autoPlay 
                        muted={isMuted} 
                        playsInline 
                        className="w-full h-full object-cover" 
                    />
                 ) : (
                     /* Simulated Visualizer as fallback if stream can't be shared (e.g. cross-tab) */
                     <div className="flex flex-col items-center justify-center w-full h-full">
                        <div className="flex gap-1 items-end h-12 mb-4">
                            {[...Array(8)].map((_, i) => (
                                <div key={i} className="w-1.5 bg-red-500 animate-pulse" style={{height: `${Math.random() * 100}%`, animationDuration: `${0.5 + Math.random()}s`}}></div>
                            ))}
                        </div>
                        <div className="text-white text-xs font-bold uppercase tracking-widest animate-pulse">Receiving Live Feed...</div>
                        <div className="text-[10px] text-slate-500 mt-2">Source: HQ Command Center</div>
                     </div>
                 )}
            </div>

            {/* Controls Overlay */}
            <div className="absolute top-4 left-4 flex gap-2">
                <div className="bg-red-600 text-white text-[10px] font-bold px-2 py-1 rounded flex items-center gap-1 animate-pulse">
                    <div className="w-1.5 h-1.5 bg-white rounded-full"></div> LIVE
                </div>
            </div>
            
            {stream && (
                <div className="absolute top-4 right-4 flex items-center gap-2 bg-black/40 backdrop-blur-md rounded-full p-1 pl-3 transition-all hover:bg-black/60">
                    <input 
                        type="range" 
                        min="0" 
                        max="1" 
                        step="0.1" 
                        value={isMuted ? 0 : volume}
                        onChange={(e) => {
                            const val = parseFloat(e.target.value);
                            setVolume(val);
                            if(val > 0) setIsMuted(false);
                            else setIsMuted(true);
                        }}
                        className="w-16 h-1 bg-white/20 rounded-lg appearance-none cursor-pointer accent-white"
                    />
                    <button 
                        onClick={() => {
                            const newMuted = !isMuted;
                            setIsMuted(newMuted);
                            if (!newMuted && volume === 0) setVolume(0.5); // Default to 50% if unmuting from 0
                        }}
                        className="text-white p-1.5 rounded-full hover:bg-white/20 transition-colors"
                    >
                        {isMuted || volume === 0 ? <VolumeX size={14} /> : volume < 0.5 ? <Volume1 size={14} /> : <Volume2 size={14} />}
                    </button>
                </div>
            )}
             
             <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/80 to-transparent flex justify-between items-end">
                 <div>
                     <p className="text-white text-xs font-bold">Official Election Update</p>
                     <p className="text-slate-300 text-[10px]">National Tallying Center</p>
                 </div>
                 {isMuted && <div className="text-[9px] text-white/70 bg-black/40 px-2 py-1 rounded">Tap icon to unmute</div>}
             </div>
        </div>
    )
}

export const PublicDashboard: React.FC = () => {
  const [tallies, setTallies] = useState<TallyReport[]>([]);
  const [liveFeed, setLiveFeed] = useState<LiveFeedUpdate[]>([]);
  const [incidents, setIncidents] = useState<IncidentReport[]>([]);
  const [summary, setSummary] = useState<string>("Waiting for initial data...");
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [selectedStation, setSelectedStation] = useState<PollingStation | null>(null);
  
  const candidates = MockDb.getCandidates().filter(c => c.position === ElectionPosition.PRESIDENT); // Default to Pres stats
  const stations = MockDb.getStations();

  useEffect(() => {
    // Only get verified PRESIDENTIAL tallies for the main dashboard summary
    const data = MockDb.getTallies().filter(t => t.verified && t.position === ElectionPosition.PRESIDENT); 
    const currentIncidents = MockDb.getIncidents();
    
    setTallies(data);
    setIncidents(currentIncidents);
    setLiveFeed(MockDb.getLiveFeed());
    
    if (data.length > 0 || currentIncidents.length > 0) {
        generateElectionSummary(data, currentIncidents).then(setSummary);
    }

    // Poll for live feed updates every 10s
    const interval = setInterval(() => {
        setLiveFeed(MockDb.getLiveFeed());
        setIncidents(MockDb.getIncidents());
        const newData = MockDb.getTallies().filter(t => t.verified && t.position === ElectionPosition.PRESIDENT);
        setTallies(newData);
    }, 5000);
    return () => clearInterval(interval);
  }, [showUploadModal]);

  const aggregatedData = useMemo(() => {
    const totals: Record<string, number> = {};
    candidates.forEach(c => totals[c.id] = 0);

    tallies.forEach(report => {
      Object.entries(report.votes).forEach(([cId, count]) => {
         // eslint-disable-next-line
         if (totals[cId] !== undefined) totals[cId] += (count as number);
      });
    });

    return candidates.map(c => ({
      name: c.name,
      shortName: c.name.split(' ').pop(), // Use surname for axis
      votes: totals[c.id],
      fill: c.color,
      party: c.party
    })).sort((a, b) => b.votes - a.votes);
  }, [tallies, candidates]);

  const totalVotes = aggregatedData.reduce((acc, curr) => acc + curr.votes, 0);
  const reportingPercent = Math.round((tallies.length / stations.length) * 100);

  const StatCard = ({ label, value, subtext, icon: Icon, colorClass, trend }: any) => (
    <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between h-32 relative overflow-hidden group hover:border-slate-300 transition-all">
      <div className={`absolute -right-4 -top-4 w-24 h-24 rounded-full opacity-[0.03] ${colorClass.replace('text-', 'bg-')} group-hover:scale-110 transition-transform`}></div>
      <div className="flex items-center justify-between z-10">
        <span className="text-slate-500 font-bold text-xs uppercase tracking-wider">{label}</span>
        <div className={`p-1.5 rounded-lg ${colorClass.replace('text-', 'bg-').replace('600', '50')} ${colorClass}`}>
            <Icon size={18} />
        </div>
      </div>
      <div className="z-10 mt-auto">
        <span className="text-3xl font-black text-slate-900 tracking-tight">{value}</span>
        <div className="flex items-center justify-between mt-1">
            {subtext && <p className="text-xs text-slate-400 font-medium">{subtext}</p>}
            {trend && <span className="text-[10px] font-bold text-green-600 bg-green-50 px-1.5 py-0.5 rounded-full">{trend}</span>}
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Top Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
            label="Total Votes" 
            value={totalVotes.toLocaleString()} 
            icon={CheckCircle} 
            colorClass="text-green-600"
            trend={totalVotes > 0 ? "+12% / hr" : undefined}
        />
        <StatCard 
            label="Stations Reporting" 
            value={`${tallies.length}/${stations.length}`} 
            subtext="Nationwide"
            icon={MapPin} 
            colorClass="text-blue-600" 
        />
         <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between h-32 hover:border-slate-300 transition-all">
            <div className="flex items-center justify-between">
                <span className="text-slate-500 font-bold text-xs uppercase tracking-wider">Progress</span>
                <div className="p-1.5 rounded-lg bg-orange-50 text-orange-600"><Activity size={18} /></div>
            </div>
            <div>
                <div className="flex items-end gap-2 mb-2">
                    <span className="text-3xl font-black text-slate-900 leading-none">{reportingPercent}%</span>
                    <span className="text-xs text-slate-400 font-medium mb-1">Complete</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                    <div className="bg-orange-500 h-1.5 rounded-full transition-all duration-1000" style={{ width: `${reportingPercent}%` }}></div>
                </div>
            </div>
        </div>
        <div className="bg-slate-900 p-5 rounded-xl shadow-lg flex flex-col justify-center items-start h-32 relative overflow-hidden text-white">
             <div className="relative z-10">
                <div className="flex items-center gap-2 mb-1 text-slate-300">
                    <Clock size={14} />
                    <span className="text-xs font-bold uppercase tracking-wider">Last Update</span>
                </div>
                <p className="text-xl font-bold">{new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                <div className="mt-2 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                    <span className="text-[10px] font-medium text-slate-300">Live Data Stream</span>
                </div>
             </div>
             {/* Decorative */}
             <Activity className="absolute right-4 bottom-4 text-white opacity-10 w-16 h-16" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Sidebar (2 cols) - Historical Context / Info */}
        <div className="hidden lg:flex lg:col-span-2 flex-col gap-6">
            <div className="bg-slate-800 text-white rounded-2xl p-4 shadow-sm flex-1">
                <h4 className="font-bold text-sm mb-3 text-slate-200 uppercase tracking-wide">Did You Know?</h4>
                <p className="text-xs text-slate-400 leading-relaxed mb-4">
                    The 2027 election marks the first time biometric kits are being used in all 47 counties simultaneously for voter verification.
                </p>
                <div className="w-full h-px bg-slate-700 mb-4"></div>
                <h4 className="font-bold text-sm mb-2 text-slate-200 uppercase tracking-wide">Key Regions</h4>
                <ul className="space-y-2">
                    {stations.sort((a,b) => b.registeredVoters - a.registeredVoters).slice(0,5).map((s, idx) => (
                        <li key={s.id} className="text-xs text-slate-400 flex justify-between">
                            <span className="flex gap-1"><span>{idx+1}.</span>{s.name}</span>
                            <span className="text-white font-medium">{(s.registeredVoters/1000000).toFixed(1)}M</span>
                        </li>
                    ))}
                </ul>
            </div>
        </div>

        {/* Main Column (Charts) (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
            
            {/* AI Insight Banner - Integrated */}
            <div className="bg-white border-l-4 border-indigo-500 p-5 rounded-r-xl shadow-sm flex items-start gap-4">
                <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600 flex-shrink-0">
                    <TrendingUp size={20} />
                </div>
                <div>
                    <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide mb-1">AI Intelligence Summary</h3>
                    <p className="text-slate-600 text-sm leading-relaxed">{summary}</p>
                </div>
            </div>

            {/* Main Bar Chart */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 min-h-[400px]">
                <div className="flex items-center justify-between mb-8">
                    <h2 className="text-lg font-bold text-slate-900">Presidential Tally</h2>
                    <div className="flex items-center gap-2">
                         <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
                         <span className="text-xs font-bold text-slate-500 uppercase">Live Results</span>
                    </div>
                </div>
                {totalVotes > 0 ? (
                    <div className="h-80 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={aggregatedData} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                            <XAxis type="number" hide />
                            <YAxis 
                                dataKey="name" 
                                type="category" 
                                width={120} 
                                tick={{fill: '#475569', fontSize: 12, fontWeight: 600}} 
                                interval={0}
                            />
                            <Tooltip 
                            cursor={{fill: '#f8fafc'}}
                            contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} 
                            />
                            <Bar dataKey="votes" radius={[0, 4, 4, 0]} barSize={48} animationDuration={1500}>
                            {aggregatedData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.fill} />
                            ))}
                            </Bar>
                        </BarChart>
                        </ResponsiveContainer>
                    </div>
                ) : (
                    <div className="h-80 flex flex-col items-center justify-center text-slate-400">
                        <BarChartIcon size={48} className="mb-2 opacity-20" />
                        <p className="text-sm">Waiting for first results...</p>
                    </div>
                )}
            </div>

             {/* Voter Map Visualization */}
             <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 h-[500px] flex flex-col">
                <div className="flex justify-between items-center mb-4">
                    <div className="flex items-center gap-2">
                        <Users className="text-slate-400" size={16} />
                        <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide">Voter Density Map</h3>
                    </div>
                    <div className="flex gap-2">
                         <div className="flex items-center gap-1"><div className="w-3 h-3 bg-red-600 rounded-full"></div><span className="text-[10px] text-slate-500">High Density</span></div>
                         <div className="flex items-center gap-1"><div className="w-3 h-3 bg-red-200 rounded-full"></div><span className="text-[10px] text-slate-500">Low Density</span></div>
                    </div>
                </div>
                
                <div className="flex-1 min-h-0">
                    <KenyaMapViz stations={stations} incidents={incidents} onStationClick={setSelectedStation} />
                </div>
                
                <div className="mt-3 flex justify-between items-center text-[10px] text-slate-400">
                    <span>47 Counties + Diaspora + Prisons</span>
                    <span>Source: IEBC 2022/27 Register</span>
                </div>
            </div>
            
            {/* Pie Chart Row */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide mb-4">Vote Share</h3>
                {totalVotes > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 items-center">
                        <div className="h-48 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                data={aggregatedData}
                                cx="50%"
                                cy="50%"
                                innerRadius={50}
                                outerRadius={70}
                                paddingAngle={5}
                                dataKey="votes"
                                stroke="none"
                                >
                                {aggregatedData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.fill} />
                                ))}
                                </Pie>
                                <Tooltip contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                            </PieChart>
                            </ResponsiveContainer>
                        </div>
                        <div>
                            <div className="flex flex-col gap-3">
                                {aggregatedData.map((entry, index) => (
                                    <div key={index} className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-50">
                                        <div className="flex items-center gap-2">
                                            <div className="w-3 h-3 rounded-full" style={{backgroundColor: entry.fill}}></div>
                                            <span className="text-xs font-bold text-slate-700">{entry.name}</span>
                                        </div>
                                        <span className="text-xs font-mono font-medium text-slate-500">{Math.round((entry.votes / totalVotes) * 100) || 0}%</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                ) : <div className="p-10 text-center text-slate-400 text-sm">No data available</div>}
            </div>
        </div>

        {/* Right Column (3 cols) - Live Analysis Feed & Actions */}
        <div className="lg:col-span-3 space-y-6">
            
            {/* Live Video Player Widget */}
            <LiveStreamPlayer />
            
            {/* Live Analysis Feed (Admin Broadcasts) */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col h-[400px]">
                <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                    <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide flex items-center gap-2">
                        <Radio className="text-red-500 animate-pulse" size={16} /> Live Analysis
                    </h3>
                </div>
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {liveFeed.length === 0 && (
                         <div className="text-center py-10 opacity-50">
                            <Radio size={32} className="mx-auto mb-2 text-slate-300" />
                            <p className="text-xs text-slate-400">Waiting for broadcast...</p>
                         </div>
                    )}
                    {liveFeed.map((update) => (
                        <div key={update.id} className="animate-fade-in">
                            <div className="flex items-center gap-2 mb-1">
                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                                    update.type === 'ALERT' ? 'bg-red-100 text-red-700' : 
                                    update.type === 'RESULT' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-600'
                                }`}>
                                    {update.type}
                                </span>
                                <span className="text-[10px] text-slate-400 font-mono">
                                    {new Date(update.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                </span>
                            </div>
                            <p className="text-sm text-slate-800 font-medium leading-relaxed bg-slate-50 p-3 rounded-xl rounded-tl-none border border-slate-100">
                                {update.content}
                            </p>
                        </div>
                    ))}
                </div>
                <div className="p-3 bg-slate-50 border-t border-slate-100 text-center">
                    <p className="text-[10px] text-slate-400 font-bold uppercase">Official Uchaguzi.KE Broadcast</p>
                </div>
            </div>

            {/* Citizen Action Card */}
            <div className="bg-gradient-to-br from-red-600 to-red-800 rounded-2xl p-6 text-white shadow-xl shadow-red-100 relative overflow-hidden">
                <div className="relative z-10">
                    <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center backdrop-blur-sm mb-4">
                        <Camera className="text-white" size={24} />
                    </div>
                    <h3 className="text-xl font-bold mb-2">Verify Results</h3>
                    <p className="text-red-100 text-sm mb-6 leading-relaxed">
                        At a polling station? Upload Form 34A to help protect the integrity of the vote.
                    </p>
                    <button 
                        onClick={() => setShowUploadModal(true)}
                        className="w-full bg-white text-red-700 py-3 rounded-xl font-bold text-sm shadow-md hover:bg-red-50 active:scale-95 transition-all flex items-center justify-center gap-2"
                    >
                        <UploadCloud size={16} /> Upload Evidence
                    </button>
                </div>
                <FileText className="absolute -right-4 -bottom-4 text-white opacity-10 w-32 h-32 rotate-12" />
            </div>

        </div>
      </div>

      {showUploadModal && <VoterUploadModal onClose={() => setShowUploadModal(false)} />}
      
      {selectedStation && (
        <StationDetailsModal station={selectedStation} onClose={() => setSelectedStation(null)} />
      )}
    </div>
  );
};

const StationDetailsModal = ({ station, onClose }: { station: PollingStation, onClose: () => void }) => {
    const [stationTally, setStationTally] = useState<TallyReport | null>(null);
    const [stationIncidents, setStationIncidents] = useState<IncidentReport[]>([]);
    
    // Fetch presidential candidates by default for the detail view
    const candidates = MockDb.getCandidates().filter(c => c.position === ElectionPosition.PRESIDENT);

    useEffect(() => {
        // Fetch data for this station
        const tallies = MockDb.getTallies().filter(t => t.stationId === station.id && t.verified);
        // Prefer Form 34B (constituency) if available, else latest 34A, AND Presidential
        const tally = tallies.find(t => t.formType === '34B' && t.position === ElectionPosition.PRESIDENT) || tallies.find(t => t.position === ElectionPosition.PRESIDENT);
        setStationTally(tally || null);

        const incidents = MockDb.getIncidents().filter(i => i.stationId === station.id);
        setStationIncidents(incidents);
    }, [station]);

    return (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl animate-fade-in relative flex flex-col max-h-[80vh]">
                <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                    <div>
                         <h3 className="text-xl font-black text-slate-900 uppercase">{station.name}</h3>
                         <p className="text-sm text-slate-500 font-bold">{station.region} Region • {station.registeredVoters.toLocaleString()} Voters</p>
                    </div>
                    <button onClick={onClose} className="p-2 bg-white rounded-full border border-slate-200 hover:bg-slate-100 text-slate-500 transition-colors">
                        <X size={20} />
                    </button>
                </div>

                <div className="overflow-y-auto p-6 space-y-8">
                     {/* Tally Section */}
                     <section>
                         <h4 className="flex items-center gap-2 text-sm font-bold text-slate-900 uppercase tracking-wide mb-4">
                            <BarChartIcon size={16} className="text-slate-400" />
                            Official Presidential Tally
                         </h4>
                         
                         {stationTally ? (
                            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
                                <div className="flex justify-between items-center mb-2">
                                     <span className="text-[10px] font-bold bg-green-100 text-green-700 px-2 py-0.5 rounded-full uppercase">Verified Form {stationTally.formType}</span>
                                     <span className="text-[10px] text-slate-400">{new Date(stationTally.timestamp).toLocaleDateString()}</span>
                                </div>
                                {candidates.map(c => {
                                    const votes = stationTally.votes[c.id] || 0;
                                    const total = (Object.values(stationTally.votes) as number[]).reduce((a, b) => a+b, 0);
                                    const pct = total > 0 ? Math.round((votes/total)*100) : 0;
                                    return (
                                        <div key={c.id}>
                                            <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                                                <span>{c.name}</span>
                                                <span>{votes.toLocaleString()} ({pct}%)</span>
                                            </div>
                                            <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                                                <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: c.color }}></div>
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                         ) : (
                             <div className="p-6 text-center border-2 border-dashed border-slate-200 rounded-2xl">
                                 <p className="text-sm text-slate-400 font-medium">No verified results yet.</p>
                             </div>
                         )}
                     </section>

                     {/* Incidents Section */}
                     <section>
                         <h4 className="flex items-center gap-2 text-sm font-bold text-slate-900 uppercase tracking-wide mb-4">
                            <AlertTriangle size={16} className="text-slate-400" />
                            Reported Incidents
                         </h4>
                         
                         {stationIncidents.length > 0 ? (
                             <div className="space-y-3">
                                 {stationIncidents.map(inc => (
                                     <div key={inc.id} className="p-3 bg-red-50 border border-red-100 rounded-xl">
                                         <div className="flex justify-between items-start mb-1">
                                             <span className="text-xs font-bold text-red-700">{inc.type}</span>
                                             <span className="text-[10px] text-red-400">{new Date(inc.timestamp).toLocaleTimeString()}</span>
                                         </div>
                                         <p className="text-xs text-red-800">{inc.description}</p>
                                         <div className="mt-2 flex gap-2">
                                             <span className={`text-[9px] font-bold px-1.5 rounded uppercase ${inc.severity === 'CRITICAL' ? 'bg-red-200 text-red-800' : 'bg-white text-red-500'}`}>{inc.severity}</span>
                                         </div>
                                     </div>
                                 ))}
                             </div>
                         ) : (
                             <div className="p-4 bg-green-50 text-green-700 border border-green-100 rounded-xl text-xs font-bold text-center">
                                 No active incidents reported.
                             </div>
                         )}
                     </section>
                </div>
            </div>
        </div>
    )
}

const VoterUploadModal = ({ onClose }: { onClose: () => void }) => {
  const stations = MockDb.getStations();
  const [stationId, setStationId] = useState(stations[0].id);
  const [formType, setFormType] = useState<'34A' | '34B'>('34A');
  const [position, setPosition] = useState<ElectionPosition>(ElectionPosition.PRESIDENT);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [duplicateWarning, setDuplicateWarning] = useState(false);

  useEffect(() => {
    const isDuplicate = MockDb.checkDuplicatePublicSubmission(stationId, formType, position);
    setDuplicateWarning(isDuplicate);
  }, [stationId, formType, position]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const f = e.target.files[0];
      setFile(f);
      const reader = new FileReader();
      reader.onload = (ev) => setPreview(ev.target?.result as string);
      reader.readAsDataURL(f);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    MockDb.addTally({
        id: Math.random().toString(36).substr(2, 9),
        stationId,
        formType,
        position,
        votes: {}, // Public submission might just be the image, or we could add inputs for candidates later
        verified: false,
        submittedBy: 'Public Voter',
        source: 'PUBLIC',
        timestamp: new Date().toISOString()
    });

    setSubmitted(true);
    setTimeout(() => {
        onClose();
    }, 2500);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-md">
      <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl animate-fade-in relative max-h-[90vh] overflow-y-auto">
        <button onClick={onClose} className="absolute top-4 right-4 p-2 bg-slate-100 rounded-full hover:bg-slate-200 text-slate-500 z-10">
            <X size={20} />
        </button>

        {!submitted ? (
            <form onSubmit={handleSubmit} className="p-8">
                <div className="flex items-center space-x-3 mb-6">
                    <div className="p-3 bg-red-100 text-red-600 rounded-2xl">
                        <UploadCloud size={24} />
                    </div>
                    <div>
                        <h3 className="text-xl font-bold text-slate-900">Upload Results</h3>
                        <p className="text-sm text-slate-500">Citizen Verification Portal</p>
                    </div>
                </div>

                <div className="space-y-4">
                    <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Select Location</label>
                        <select 
                            value={stationId}
                            onChange={(e) => setStationId(e.target.value)}
                            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:ring-2 focus:ring-black outline-none text-sm"
                        >
                            {stations.map(s => <option key={s.id} value={s.id}>{s.name} - {s.region}</option>)}
                        </select>
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Election Type</label>
                        <select 
                            value={position}
                            onChange={(e) => setPosition(e.target.value as ElectionPosition)}
                            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:ring-2 focus:ring-black outline-none text-sm"
                        >
                            {Object.values(ElectionPosition).map(p => <option key={p} value={p}>{p.replace('_', ' ')}</option>)}
                        </select>
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Document Type</label>
                        <div className="flex bg-slate-100 rounded-xl p-1">
                            <button 
                                type="button"
                                onClick={() => setFormType('34A')}
                                className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${formType === '34A' ? 'bg-white shadow text-slate-900' : 'text-slate-500'}`}
                            >
                                Form 34A (Station)
                            </button>
                            <button 
                                type="button"
                                onClick={() => setFormType('34B')}
                                className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${formType === '34B' ? 'bg-white shadow text-slate-900' : 'text-slate-500'}`}
                            >
                                Form 34B (Const.)
                            </button>
                        </div>
                    </div>

                    {duplicateWarning && (
                        <div className="bg-orange-50 border border-orange-100 p-3 rounded-xl flex gap-3 items-start">
                            <AlertTriangle className="text-orange-500 w-5 h-5 flex-shrink-0" />
                            <p className="text-xs text-orange-700 font-medium">
                                Results for this location and position have already been uploaded. You can still upload to provide corroborating evidence.
                            </p>
                        </div>
                    )}

                    <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Photo Evidence</label>
                        {!preview ? (
                            <label className="flex flex-col items-center justify-center h-40 border-2 border-dashed border-slate-300 rounded-xl bg-slate-50 hover:bg-slate-100 cursor-pointer transition-colors">
                                <Camera className="text-slate-400 mb-2" />
                                <span className="text-sm text-slate-500 font-medium">Tap to take photo</span>
                                <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} required />
                            </label>
                        ) : (
                            <div className="relative h-40 rounded-xl overflow-hidden group">
                                <img src={preview} alt="Form Preview" className="w-full h-full object-cover" />
                                <button type="button" onClick={() => {setPreview(null); setFile(null)}} className="absolute inset-0 bg-black/40 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity">
                                    Change Photo
                                </button>
                            </div>
                        )}
                    </div>

                    <button type="submit" className="w-full bg-black text-white py-4 rounded-xl font-bold text-lg shadow-lg active:scale-95 transition-all mt-2">
                        Submit Securely
                    </button>
                </div>
            </form>
        ) : (
            <div className="p-12 flex flex-col items-center justify-center text-center">
                <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-4 animate-bounce">
                    <CheckCircle size={40} />
                </div>
                <h3 className="text-2xl font-bold text-slate-900">Upload Received</h3>
                <p className="text-slate-500 mt-2 px-8">Thank you for contributing to election transparency.</p>
            </div>
        )}
      </div>
    </div>
  );
};