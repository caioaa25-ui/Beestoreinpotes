
import React, { useState } from 'react';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { useNavigate, Link } from 'react-router-dom';
import { UserPlus, User, Share2 } from 'lucide-react';
import { UserType } from '../types';

const Register: React.FC = () => {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [tipo, setTipo] = useState<UserType>('cliente');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { user } = await createUserWithEmailAndPassword(auth, email, password);
      
      const userData = {
        uid: user.uid,
        nome,
        email,
        tipo,
        status: 'ativo',
        criadoEm: serverTimestamp()
      };

      await setDoc(doc(db, 'users', user.uid), userData);

      if (tipo === 'afiliado') {
        const refCode = Math.random().toString(36).substring(2, 10).toUpperCase();
        await setDoc(doc(db, 'affiliates', user.uid), {
          userId: user.uid,
          codigoReferencia: refCode,
          percentualComissao: 10,
          saldo: 0,
          totalVendas: 0,
          totalCliques: 0
        });
      }

      navigate('/');
    } catch (err: any) {
      alert('Falha no cadastro: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[80vh] py-12 px-4 bg-gray-50">
      <div className="bg-white p-10 rounded-3xl shadow-2xl w-full max-w-md border-b-8 border-orange-500">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-black text-slate-900 uppercase italic tracking-tighter">Bê Story <span className="text-orange-500">Imports</span></h2>
          <p className="text-slate-400 font-medium mt-2">Crie sua conta para começar</p>
        </div>

        <form onSubmit={handleRegister} className="space-y-6">
          <div className="flex gap-4 mb-8">
            <button
              type="button"
              onClick={() => setTipo('cliente')}
              className={`flex-1 p-5 rounded-2xl border-2 transition text-center flex flex-col items-center ${tipo === 'cliente' ? 'border-orange-500 bg-orange-50/30' : 'border-gray-50 opacity-40 hover:opacity-100'}`}
            >
              <User className={`w-8 h-8 mb-2 ${tipo === 'cliente' ? 'text-orange-500' : 'text-slate-400'}`} />
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-800">Cliente</p>
            </button>
            <button
              type="button"
              onClick={() => setTipo('afiliado')}
              className={`flex-1 p-5 rounded-2xl border-2 transition text-center flex flex-col items-center ${tipo === 'afiliado' ? 'border-orange-500 bg-orange-50/30' : 'border-gray-50 opacity-40 hover:opacity-100'}`}
            >
              <Share2 className={`w-8 h-8 mb-2 ${tipo === 'afiliado' ? 'text-orange-500' : 'text-slate-400'}`} />
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-800">Afiliado</p>
            </button>
          </div>

          <div className="space-y-4">
            <input 
              type="text" placeholder="Nome Completo" required 
              className="w-full px-5 py-4 rounded-2xl border-2 border-gray-50 outline-none focus:border-orange-500 transition font-medium bg-gray-50/50"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
            />
            <input 
              type="email" placeholder="E-mail" required 
              className="w-full px-5 py-4 rounded-2xl border-2 border-gray-50 outline-none focus:border-orange-500 transition font-medium bg-gray-50/50"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <input 
              type="password" placeholder="Crie uma senha forte" required 
              className="w-full px-5 py-4 rounded-2xl border-2 border-gray-50 outline-none focus:border-orange-500 transition font-medium bg-gray-50/50"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          
          <button 
            type="submit" disabled={loading}
            className="w-full bg-orange-500 text-white py-5 rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-orange-100 hover:bg-orange-600 transition"
          >
            {loading ? 'Cadastrando...' : 'Finalizar Cadastro'}
          </button>
        </form>

        <div className="mt-10 text-center">
          <p className="text-slate-400 text-xs font-bold uppercase">Já tem uma conta?</p>
          <Link to="/login" className="text-orange-500 font-black hover:underline uppercase text-sm tracking-widest">Entrar Agora</Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
