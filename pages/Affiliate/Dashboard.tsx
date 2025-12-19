
import React, { useEffect, useState } from 'react';
import { collection, query, where, getDocs, doc, getDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import { useAuth } from '../../context/AuthContext';
import { Affiliate, Order, Commission } from '../../types';
import { Link2, Copy, BarChart3, Wallet, ShoppingBag, Eye, Zap } from 'lucide-react';

const AffiliateDashboard: React.FC = () => {
  const { profile, user } = useAuth();
  const [affiliate, setAffiliate] = useState<Affiliate | null>(null);
  const [commissions, setCommissions] = useState<Commission[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAffiliateData = async () => {
      if (!user) return;
      
      const affDoc = await getDoc(doc(db, 'affiliates', user.uid));
      if (affDoc.exists()) {
        setAffiliate(affDoc.data() as Affiliate);
      }

      const commQuery = query(collection(db, 'commissions'), where('afiliadoId', '==', user.uid));
      const commSnap = await getDocs(commQuery);
      setCommissions(commSnap.docs.map(d => ({ id: d.id, ...d.data() } as Commission)));
      
      setLoading(false);
    };

    fetchAffiliateData();
  }, [user]);

  const copyLink = (productId?: string) => {
    const code = affiliate?.codigoReferencia;
    if (!code) return;
    const url = productId 
      ? `${window.location.origin}/#/product/${productId}?ref=${code}`
      : `${window.location.origin}/?ref=${code}`;
    
    navigator.clipboard.writeText(url);
    alert('Link exclusivo copiado!');
  };

  if (loading) return <div className="p-8 text-center text-orange-500 font-bold">Carregando seus dados...</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
        <div>
          <h1 className="text-4xl font-black text-slate-800 uppercase italic tracking-tighter">Painel do <span className="text-orange-500">Parceiro</span></h1>
          <p className="text-slate-400 font-bold uppercase text-xs tracking-widest mt-2">Bem-vindo de volta, {profile?.nome}</p>
        </div>
        <div className="bg-slate-900 p-8 rounded-[32px] text-white shadow-2xl flex items-center space-x-6 border-r-8 border-orange-500">
          <div className="bg-orange-500 p-4 rounded-2xl shadow-lg">
            <Wallet className="w-8 h-8 text-white" />
          </div>
          <div>
            <p className="text-[10px] opacity-60 uppercase font-black tracking-widest">Saldo para Saque</p>
            <p className="text-3xl font-black italic tracking-tighter text-orange-500">R$ {affiliate?.saldo.toFixed(2)}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
        <div className="col-span-1 md:col-span-2 bg-white p-10 rounded-[40px] border border-slate-50 shadow-sm">
          <h3 className="text-sm font-black text-slate-800 mb-6 flex items-center uppercase tracking-widest">
            <Link2 className="w-5 h-5 mr-3 text-orange-500" />
            Seu Link de Conversão
          </h3>
          <div className="flex items-center space-x-4 bg-slate-50 p-6 rounded-3xl border-2 border-slate-50 group hover:border-orange-200 transition">
            <span className="text-sm font-bold text-slate-500 truncate flex-1 tracking-tight">
              {window.location.origin}/?ref={affiliate?.codigoReferencia}
            </span>
            <button onClick={() => copyLink()} className="bg-white p-3 hover:bg-orange-500 hover:text-white rounded-2xl transition-all shadow-sm text-orange-500">
              <Copy className="w-5 h-5" />
            </button>
          </div>
          <div className="mt-6 flex items-center text-[10px] text-slate-400 font-black uppercase tracking-widest bg-slate-50 px-4 py-2 rounded-full w-fit">
            <Zap className="w-3 h-3 mr-2 text-orange-500" /> Ganhe {affiliate?.percentualComissao}% por venda
          </div>
        </div>

        <div className="bg-slate-50 p-10 rounded-[40px] grid grid-cols-2 gap-8 content-center shadow-inner">
          <div className="text-center">
            <p className="text-4xl font-black text-slate-800 italic tracking-tighter mb-1">{affiliate?.totalCliques}</p>
            <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest">Acessos</p>
          </div>
          <div className="text-center">
            <p className="text-4xl font-black text-orange-500 italic tracking-tighter mb-1">{affiliate?.totalVendas}</p>
            <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest">Vendas</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-[40px] border border-slate-50 shadow-sm overflow-hidden">
        <div className="p-8 border-b border-slate-50 flex items-center justify-between">
          <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest flex items-center">
            <BarChart3 className="w-5 h-5 mr-3 text-orange-500" />
            Relatório de Performance
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-[10px] uppercase text-slate-400 font-black tracking-widest">
              <tr>
                <th className="px-10 py-6">Data</th>
                <th className="px-10 py-6">Referência</th>
                <th className="px-10 py-6">Comissão</th>
                <th className="px-10 py-6">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {commissions.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-10 py-16 text-center text-slate-400 font-bold uppercase text-xs tracking-widest italic">
                    Aguardando sua primeira conversão...
                  </td>
                </tr>
              ) : commissions.map(c => (
                <tr key={c.id} className="hover:bg-slate-50 transition">
                  <td className="px-10 py-6 text-sm font-bold text-slate-500">{c.criadoEm?.toDate().toLocaleDateString('pt-BR')}</td>
                  <td className="px-10 py-6 text-xs font-black text-slate-300 uppercase tracking-tighter">#{c.orderId.slice(0, 10)}</td>
                  <td className="px-10 py-6 font-black text-green-600 text-lg">R$ {c.valor.toFixed(2)}</td>
                  <td className="px-10 py-6">
                    <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${c.status === 'pago' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                      {c.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AffiliateDashboard;
