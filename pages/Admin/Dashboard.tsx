
import React, { useEffect, useState } from 'react';
import { collection, getDocs, addDoc, updateDoc, doc, deleteDoc, serverTimestamp, query, orderBy } from 'firebase/firestore';
import { db } from '../../firebase';
import { Product, Order, Affiliate } from '../../types';
import { Plus, Edit, Trash2, Package, Users, DollarSign, TrendingUp, X } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

const AdminDashboard: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [affiliates, setAffiliates] = useState<Affiliate[]>([]);
  const [activeTab, setActiveTab] = useState<'stats' | 'products' | 'orders' | 'affiliates'>('stats');
  const [showProductModal, setShowProductModal] = useState(false);
  const [newProduct, setNewProduct] = useState<Partial<Product>>({
    nome: '', preco: 0, estoque: 0, descricao: '', ativo: true, tamanhos: ['P', 'M', 'G'], cores: ['#000000', '#ffffff'], imagens: []
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const prodSnap = await getDocs(collection(db, 'products'));
    setProducts(prodSnap.docs.map(d => ({ id: d.id, ...d.data() } as Product)));
    
    const orderSnap = await getDocs(query(collection(db, 'orders'), orderBy('criadoEm', 'desc')));
    setOrders(orderSnap.docs.map(d => ({ id: d.id, ...d.data() } as Order)));

    const affSnap = await getDocs(collection(db, 'affiliates'));
    setAffiliates(affSnap.docs.map(d => d.data() as Affiliate));
  };

  const handleAddProduct = async () => {
    const p = { ...newProduct, criadoEm: serverTimestamp(), imagens: ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=800&auto=format&fit=crop'] };
    await addDoc(collection(db, 'products'), p);
    setShowProductModal(false);
    fetchData();
  };

  const handleDeleteProduct = async (id: string) => {
    if (confirm('Deseja excluir este produto?')) {
      await deleteDoc(doc(db, 'products', id));
      fetchData();
    }
  };

  const totalRevenue = orders.reduce((acc, o) => acc + o.valorTotal, 0);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row items-center justify-between mb-10 gap-4">
        <h1 className="text-3xl font-black text-slate-800 uppercase italic tracking-tighter">Painel de Controle</h1>
        <div className="flex bg-slate-100 p-1.5 rounded-2xl shadow-inner">
          {(['stats', 'products', 'orders', 'affiliates'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === tab ? 'bg-white shadow-lg text-orange-500' : 'text-slate-400 hover:text-slate-600'}`}
            >
              {tab === 'stats' ? 'Dados' : tab === 'products' ? 'Loja' : tab === 'orders' ? 'Vendas' : 'Afiliados'}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'stats' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-white p-8 rounded-[32px] shadow-sm border border-slate-50 group hover:border-orange-200 transition">
              <div className="flex items-center text-orange-500 mb-4">
                <DollarSign className="w-6 h-6 mr-2" />
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Faturamento</span>
              </div>
              <p className="text-3xl font-black text-slate-800 italic tracking-tighter">R$ {totalRevenue.toLocaleString()}</p>
            </div>
            <div className="bg-white p-8 rounded-[32px] shadow-sm border border-slate-50 group hover:border-orange-200 transition">
              <div className="flex items-center text-orange-500 mb-4">
                <Package className="w-6 h-6 mr-2" />
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Total Pedidos</span>
              </div>
              <p className="text-3xl font-black text-slate-800 italic tracking-tighter">{orders.length}</p>
            </div>
            <div className="bg-white p-8 rounded-[32px] shadow-sm border border-slate-50 group hover:border-orange-200 transition">
              <div className="flex items-center text-orange-500 mb-4">
                <Users className="w-6 h-6 mr-2" />
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Afiliados</span>
              </div>
              <p className="text-3xl font-black text-slate-800 italic tracking-tighter">{affiliates.length}</p>
            </div>
            <div className="bg-white p-8 rounded-[32px] shadow-sm border border-slate-50 group hover:border-orange-200 transition">
              <div className="flex items-center text-orange-500 mb-4">
                <TrendingUp className="w-6 h-6 mr-2" />
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Conversão</span>
              </div>
              <p className="text-3xl font-black text-slate-800 italic tracking-tighter">4.2%</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-white p-8 rounded-[32px] border border-slate-50 shadow-sm h-[400px]">
              <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest mb-8">Performance Comercial</h3>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={orders.slice(0, 10)}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="id" hide />
                  <YAxis tick={{fontSize: 10, fill: '#94a3b8'}} />
                  <Tooltip cursor={{fill: '#fff7ed'}} contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}} />
                  <Bar dataKey="valorTotal" fill="#f97316" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'products' && (
        <div className="bg-white rounded-[32px] shadow-sm border border-slate-50 overflow-hidden">
          <div className="p-8 border-b border-slate-50 flex justify-between items-center">
            <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest">Estoque de Produtos</h3>
            <button 
              onClick={() => setShowProductModal(true)}
              className="bg-orange-500 text-white px-6 py-3 rounded-2xl flex items-center text-xs font-black uppercase tracking-widest hover:bg-orange-600 transition shadow-lg shadow-orange-100"
            >
              <Plus className="w-4 h-4 mr-2" /> Novo Item
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-[10px] uppercase text-slate-400 font-black tracking-widest">
                <tr>
                  <th className="px-8 py-5">Produto</th>
                  <th className="px-8 py-5">Preço</th>
                  <th className="px-8 py-5">Qtd</th>
                  <th className="px-8 py-5">Status</th>
                  <th className="px-8 py-5">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {products.map(p => (
                  <tr key={p.id} className="hover:bg-slate-50/50 transition">
                    <td className="px-8 py-5 flex items-center">
                      <img src={p.imagens[0]} className="w-12 h-12 rounded-xl object-cover mr-4 shadow-sm" />
                      <span className="font-bold text-slate-800">{p.nome}</span>
                    </td>
                    <td className="px-8 py-5 font-black text-slate-900">R$ {p.preco.toFixed(2)}</td>
                    <td className="px-8 py-5 font-bold text-slate-500">{p.estoque}</td>
                    <td className="px-8 py-5">
                      <span className={`px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${p.ativo ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {p.ativo ? 'Em Linha' : 'Pausado'}
                      </span>
                    </td>
                    <td className="px-8 py-5 space-x-3">
                      <button className="text-slate-300 hover:text-orange-500 transition"><Edit className="w-5 h-5" /></button>
                      <button onClick={() => handleDeleteProduct(p.id)} className="text-slate-300 hover:text-red-500 transition"><Trash2 className="w-5 h-5" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showProductModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md">
          <div className="bg-white rounded-[40px] w-full max-w-lg p-10 relative shadow-2xl border-b-8 border-orange-500">
            <button onClick={() => setShowProductModal(false)} className="absolute top-6 right-6 text-slate-300 hover:text-slate-500 transition"><X /></button>
            <h2 className="text-2xl font-black text-slate-800 mb-8 uppercase italic tracking-tighter">Novo Produto Importado</h2>
            <div className="space-y-5">
              <input 
                type="text" placeholder="Nome Comercial" 
                className="w-full px-5 py-4 rounded-2xl border-2 border-slate-50 outline-none focus:border-orange-500 transition font-bold bg-slate-50/50"
                value={newProduct.nome}
                onChange={(e) => setNewProduct({ ...newProduct, nome: e.target.value })}
              />
              <div className="grid grid-cols-2 gap-5">
                <input 
                  type="number" placeholder="Preço (R$)" 
                  className="w-full px-5 py-4 rounded-2xl border-2 border-slate-50 outline-none focus:border-orange-500 transition font-bold bg-slate-50/50"
                  value={newProduct.preco}
                  onChange={(e) => setNewProduct({ ...newProduct, preco: Number(e.target.value) })}
                />
                <input 
                  type="number" placeholder="Estoque Inicial" 
                  className="w-full px-5 py-4 rounded-2xl border-2 border-slate-50 outline-none focus:border-orange-500 transition font-bold bg-slate-50/50"
                  value={newProduct.estoque}
                  onChange={(e) => setNewProduct({ ...newProduct, estoque: Number(e.target.value) })}
                />
              </div>
              <textarea 
                placeholder="Detalhes técnicos e descrição..." rows={4}
                className="w-full px-5 py-4 rounded-2xl border-2 border-slate-50 outline-none focus:border-orange-500 transition font-bold bg-slate-50/50"
                value={newProduct.descricao}
                onChange={(e) => setNewProduct({ ...newProduct, descricao: e.target.value })}
              ></textarea>
              <button 
                onClick={handleAddProduct}
                className="w-full bg-orange-500 text-white py-5 rounded-3xl font-black uppercase tracking-widest shadow-2xl shadow-orange-200 hover:bg-orange-600 transition"
              >
                Publicar no Catálogo
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
