
import React from 'react';
import { useCart } from '../context/CartContext';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, ArrowRight, ShoppingBag } from 'lucide-react';

const Cart: React.FC = () => {
  const { cart, removeFromCart, updateQuantity, total } = useCart();
  const navigate = useNavigate();

  if (cart.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-4">
        <div className="bg-slate-100 p-8 rounded-full mb-6">
          <ShoppingBag className="w-16 h-16 text-slate-400" />
        </div>
        <h2 className="text-2xl font-black text-slate-800 uppercase italic tracking-tighter">Seu carrinho está vazio</h2>
        <p className="text-slate-500 mb-8 font-medium">Parece que você ainda não adicionou nenhum item importado.</p>
        <Link to="/" className="bg-orange-500 text-white px-10 py-4 rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-orange-100 hover:bg-orange-600 transition">
          Explorar Loja
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-black text-slate-800 mb-8 uppercase italic tracking-tighter">Seu Carrinho</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-4">
          {cart.map((item, idx) => (
            <div key={`${item.id}-${idx}`} className="flex flex-col sm:flex-row items-center bg-white p-6 rounded-3xl border border-slate-50 shadow-sm gap-6 hover:shadow-md transition">
              <img src={item.imagens[0]} alt={item.nome} className="w-24 h-24 object-cover rounded-2xl shadow-sm bg-gray-50" />
              <div className="flex-1 text-center sm:text-left">
                <h3 className="text-lg font-bold text-slate-800 mb-1">{item.nome}</h3>
                <p className="text-xs text-slate-400 font-bold uppercase mb-2">Tamanho: {item.tamanhoSelecionado} | Cor: {item.corSelecionada}</p>
                <p className="text-orange-500 font-black text-xl">R$ {item.preco.toFixed(2)}</p>
              </div>
              <div className="flex flex-col items-center gap-3">
                <div className="flex items-center border-2 border-slate-50 rounded-xl bg-slate-50">
                  <button onClick={() => updateQuantity(item.id, item.tamanhoSelecionado, item.corSelecionada, item.quantidade - 1)} className="px-3 py-1 text-slate-400 font-black hover:text-orange-500">-</button>
                  <span className="px-3 font-black text-slate-800">{item.quantidade}</span>
                  <button onClick={() => updateQuantity(item.id, item.tamanhoSelecionado, item.corSelecionada, item.quantidade + 1)} className="px-3 py-1 text-slate-400 font-black hover:text-orange-500">+</button>
                </div>
                <button 
                  onClick={() => removeFromCart(item.id, item.tamanhoSelecionado, item.corSelecionada)}
                  className="text-slate-300 hover:text-red-500 transition-colors p-2"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="lg:col-span-1">
          <div className="bg-slate-900 p-8 rounded-[32px] shadow-2xl sticky top-24 border-b-8 border-orange-500">
            <h3 className="text-xl font-black text-white mb-8 uppercase italic tracking-tighter">Resumo da Compra</h3>
            <div className="space-y-4 mb-8">
              <div className="flex justify-between text-slate-400 text-sm font-bold uppercase">
                <span>Subtotal</span>
                <span className="text-white">R$ {total.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-slate-400 text-sm font-bold uppercase">
                <span>Entrega</span>
                <span className="text-green-500 font-black">Grátis</span>
              </div>
              <div className="border-t border-slate-800 pt-6 flex justify-between text-3xl font-black text-orange-500">
                <span>Total</span>
                <span className="tracking-tighter italic">R$ {total.toFixed(2)}</span>
              </div>
            </div>
            <button 
              onClick={() => navigate('/checkout')}
              className="w-full bg-orange-500 text-white py-5 rounded-2xl font-black uppercase tracking-widest flex items-center justify-center hover:bg-orange-600 transition shadow-2xl shadow-orange-500/20"
            >
              Pagar Agora <ArrowRight className="w-6 h-6 ml-3" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
