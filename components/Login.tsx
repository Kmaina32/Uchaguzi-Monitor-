
import React, { useState } from 'react';
import { AuthService } from '../services/authService';
import { UserRole } from '../types';
import { ShieldCheck, Lock, Mail, ArrowRight, Loader2 } from 'lucide-react';

interface LoginProps {
  targetRole: UserRole;
  onLoginSuccess: () => void;
  onCancel: () => void;
}

export const Login: React.FC<LoginProps> = ({ targetRole, onLoginSuccess, onCancel }) => {
  const [email, setEmail] = useState(targetRole === UserRole.ADMIN ? 'admin@uchaguzi.ke' : 'agent@uchaguzi.ke');
  const [password, setPassword] = useState('password');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const user = await AuthService.login(email, password);
      
      if (user.role !== targetRole && targetRole !== UserRole.PUBLIC) {
         // Allow admin to access everything, but restrict observer
         if (user.role === UserRole.OBSERVER && targetRole === UserRole.ADMIN) {
            throw new Error('Unauthorized: Observers cannot access Admin Panel');
         }
      }
      
      onLoginSuccess();
    } catch (err: any) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-full flex items-center justify-center px-4 animate-fade-in bg-slate-100">
      <div className="bg-white w-full max-w-md p-8 rounded-3xl shadow-xl border border-slate-200">
        <div className="text-center mb-8">
            <div className="bg-black w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-slate-200">
                <ShieldCheck className="text-white w-8 h-8" />
            </div>
            <h2 className="text-2xl font-black text-slate-900">
                {targetRole === UserRole.ADMIN ? 'Admin Access' : 'Field Agent Login'}
            </h2>
            <p className="text-slate-500 text-sm mt-2">
                Secure gateway for {targetRole === UserRole.ADMIN ? 'Election HQ' : 'Observer Operations'}
            </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
            {error && (
                <div className="p-3 bg-red-50 text-red-600 text-xs font-bold rounded-xl text-center border border-red-100">
                    {error}
                </div>
            )}
            
            <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase ml-1">Email Address</label>
                <div className="relative">
                    <Mail className="absolute left-4 top-3.5 text-slate-400 w-5 h-5" />
                    <input 
                        type="email"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        className="w-full bg-slate-50 border-none rounded-xl py-3 pl-12 pr-4 font-medium focus:ring-2 focus:ring-black outline-none transition-all"
                        placeholder="name@uchaguzi.ke"
                    />
                </div>
            </div>

            <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase ml-1">Password</label>
                <div className="relative">
                    <Lock className="absolute left-4 top-3.5 text-slate-400 w-5 h-5" />
                    <input 
                        type="password"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        className="w-full bg-slate-50 border-none rounded-xl py-3 pl-12 pr-4 font-medium focus:ring-2 focus:ring-black outline-none transition-all"
                        placeholder="••••••••"
                    />
                </div>
            </div>

            <button 
                type="submit" 
                disabled={loading}
                className="w-full bg-black text-white py-4 rounded-xl font-bold text-lg shadow-lg hover:bg-slate-800 active:scale-95 transition-all flex items-center justify-center gap-2 mt-4"
            >
                {loading ? <Loader2 className="animate-spin" /> : <>Sign In <ArrowRight size={20} /></>}
            </button>

            <button 
                type="button" 
                onClick={onCancel}
                className="w-full py-3 text-slate-400 text-sm font-bold hover:text-slate-600 transition-colors"
            >
                Return to Dashboard
            </button>
        </form>
        
        <div className="mt-8 pt-6 border-t border-slate-100 text-center">
             <p className="text-[10px] text-slate-300 font-medium">
                Protected by Uchaguzi.KE Identity Server.<br/>Unauthorized access is a criminal offense.
             </p>
        </div>
      </div>
    </div>
  );
};
