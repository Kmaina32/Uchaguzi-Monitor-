
import React from 'react';
import { UserRole } from '../types';
import { ShieldCheck, PieChart, Users, Lock, BarChart3, Radio, LogOut, User as UserIcon } from 'lucide-react';
import { AuthService } from '../services/authService';

interface LayoutProps {
  children: React.ReactNode;
  currentRole: UserRole;
  onRoleChange: (role: UserRole) => void;
  user: any; // Using any for simplicity in layout, but is User type
  onLogout: () => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, currentRole, onRoleChange, user, onLogout }) => {
  
  const NavItem = ({ role, icon: Icon, label, isMobile = false }: { role: UserRole, icon: any, label: string, isMobile?: boolean }) => {
    const isActive = currentRole === role;
    
    if (isMobile) {
      return (
        <button
          onClick={() => onRoleChange(role)}
          className={`flex flex-col items-center justify-center w-full py-3 space-y-1 transition-all duration-200
            ${isActive ? 'text-black font-semibold' : 'text-slate-400 hover:text-slate-600'}`}
        >
          <div className={`p-1 rounded-full ${isActive ? 'bg-slate-200' : ''}`}>
            <Icon size={24} strokeWidth={isActive ? 2.5 : 2} />
          </div>
          <span className="text-[10px] tracking-wide">{label}</span>
        </button>
      );
    }

    return (
      <button
        onClick={() => onRoleChange(role)}
        className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all duration-200 text-sm font-medium
          ${isActive 
            ? 'bg-slate-900 text-white shadow-md' 
            : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'}`}
      >
        <Icon size={18} />
        <span className="hidden lg:inline">{label}</span>
        <span className="lg:hidden">{label.split(' ')[0]}</span>
      </button>
    );
  };

  return (
    <div className="h-screen w-full flex flex-col bg-slate-100 overflow-hidden">
      {/* Desktop Header */}
      <header className="bg-white border-b border-slate-200 flex-shrink-0 z-50 shadow-sm h-16">
        <div className="w-full px-4 h-full">
          <div className="flex justify-between h-full items-center">
            <div className="flex items-center space-x-3">
              <div className="bg-black p-2 rounded-lg shadow-lg shadow-slate-200">
                <ShieldCheck className="text-white h-5 w-5" />
              </div>
              <div className="flex flex-col justify-center">
                <h1 className="text-xl font-black text-slate-900 tracking-tight leading-none">Uchaguzi<span className="text-red-600">.KE</span></h1>
                <span className="text-[10px] text-slate-500 font-bold tracking-widest uppercase mt-0.5">Independent Monitor</span>
              </div>
            </div>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center space-x-2 bg-slate-50 p-1.5 rounded-xl border border-slate-100">
              <NavItem role={UserRole.PUBLIC} icon={BarChart3} label="Dashboard" />
              <div className="w-px h-6 bg-slate-200 mx-1"></div>
              <NavItem role={UserRole.OBSERVER} icon={Radio} label="Field Portal" />
              <NavItem role={UserRole.ADMIN} icon={Lock} label="Admin Panel" />
            </nav>
            
            <div className="hidden md:flex items-center gap-4">
               {!user ? (
                   <div className="flex flex-col items-end mr-2">
                      <span className="text-xs font-bold text-slate-900">KE Elections 2027</span>
                      <span className="text-[10px] text-green-600 flex items-center gap-1 font-medium"><div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></div> System Active</span>
                   </div>
               ) : (
                   <div className="flex items-center gap-3">
                       <div className="text-right hidden lg:block">
                           <p className="text-xs font-bold text-slate-900">{user.name}</p>
                           <p className="text-[10px] text-slate-500 font-bold uppercase">{user.role}</p>
                       </div>
                       <div className="h-8 w-8 rounded-full bg-slate-200 overflow-hidden border border-slate-300">
                           <img src={user.avatarUrl} alt="User" className="w-full h-full object-cover" />
                       </div>
                       <button onClick={onLogout} className="p-2 text-slate-400 hover:text-red-600 transition-colors" title="Logout">
                           <LogOut size={18} />
                       </button>
                   </div>
               )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content - Full Width, Scrollable if needed */}
      <main className="flex-grow w-full overflow-y-auto p-3 md:p-4 pb-24 md:pb-4 relative">
        <div className="min-h-full w-full">
            {children}
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 pb-safe z-50 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
        <div className="flex justify-around items-center px-2">
          <NavItem role={UserRole.PUBLIC} icon={BarChart3} label="Results" isMobile />
          <NavItem role={UserRole.OBSERVER} icon={Radio} label="Report" isMobile />
          <NavItem role={UserRole.ADMIN} icon={Lock} label="Admin" isMobile />
        </div>
      </div>
    </div>
  );
};
