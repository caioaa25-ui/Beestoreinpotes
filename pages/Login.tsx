
import React, { useState } from 'react';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../firebase';
import { Link, useNavigate } from 'react-router-dom';
import { LogIn, Mail, Lock } from 'lucide-react';

const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      navigate('/');
    } catch (err: any) {
      alert('Dados incorretos.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[80vh] px-4 bg-gray-50">
      <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md border-b-4 border-orange-500">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-black text-slate-800 uppercase tracking-tighter">Bê Story <span className="text-orange-500">Imports</span></h2>
          <p className="text-gray-400 text-sm mt-1">Acesse sua conta para continuar</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="relative">
            <Mail className="absolute left-3 top-3.5 w-5 h-5 text-slate-300" />
            <input 
              type="email" placeholder="E-mail" required 
              className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-100 outline-none focus:ring-2 focus:ring-orange-200 transition bg-gray-50"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="relative">
            <Lock className="absolute left-3 top-3.5 w-5 h-5 text-slate-300" />
            <input 
              type="password" placeholder="Senha" required 
              className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-100 outline-none focus:ring-2 focus:ring-orange-200 transition bg-gray-50"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <button 
            type="submit" disabled={loading}
            className="w-full bg-orange-500 text-white py-4 rounded-xl font-bold uppercase tracking-widest shadow-lg hover:bg-orange-600 transition"
          >
            {loading ? 'Aguarde...' : 'Entrar na Conta'}
          </button>
        </form>

        <div className="mt-8 text-center text-xs">
          <span className="text-gray-400">Novo por aqui?</span>{' '}
          <Link to="/register" className="text-orange-500 font-bold hover:underline uppercase">Cadastre-se</Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
