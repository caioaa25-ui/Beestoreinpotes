
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { db } from '../firebase';
import { collection, addDoc, serverTimestamp, doc, updateDoc, increment } from 'firebase/firestore';
import { getStoredAffiliateCode, processOrderCommissions } from '../services/affiliateService';
import { CreditCard, QrCode, FileText, CheckCircle2 } from 'lucide-react';

const Checkout: React.FC = () => {
  const { cart, total, clearCart } = useCart();
  const { profile, user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'pix' | 'card' | 'boleto'>('pix');
  const [orderComplete, setOrderComplete] = useState(false);
  const navigate = useNavigate();

  const handlePlaceOrder = async () => {
    if (!user || !profile) {
      navigate('/login');
      return;
    }

    setLoading(true);
    try {
      const affiliateCode = getStoredAffiliateCode();
      
      const orderData = {
        userId: user.uid,
        userName: profile.nome,
        produtos: cart.map(i => ({
          id: i.id,
          nome: i.nome,
          preco: i.preco,
          quantidade: i.quantidade,
          tamanho: i.tamanhoSelecionado,
          cor: i.corSelecionada
        })),
        valorTotal: total,
        statusPagamento: 'pago', 
        statusPedido: 'processando',
        afiliadoId: '', 
        criadoEm: serverTimestamp()
      };

      const orderRef = await addDoc(collection(db, 'orders'), orderData);
      
      for (const item of cart) {
        if (item.id.startsWith('sample')) continue; // Don't update samples
        await updateDoc(doc(db, 'products', item.id), {
          estoque: increment(-item.quantidade)
        });
      }

      if (affiliateCode) {
        const affId = await processOrderCommissions(orderRef.id, total, affiliateCode);
        if (affId) {
          await updateDoc(doc(db, 'orders', orderRef.id), { afiliadoId: affId });
        }
      }

      setOrderComplete(true);
      clearCart();
      sessionStorage.removeItem('affiliate_ref');
    } catch (err) {
      console.error(err);
      alert('Erro ao processar pedido.');
    } finally {
      setLoading(false);
    }
  };

  if (orderComplete) {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
        <div className="bg-green-100 p-6 rounded-full mb-6">
          <CheckCircle2 className="w-16 h-16 text-green-500" />
        </div>
        <h2 className="text-3xl font-black text-slate-900 mb-2 uppercase tracking-tighter italic">Pedido Confirmado!</h2>
        <p className="text-slate-500 mb-8 max-w-md font-medium">
          Obrigado por comprar na <span className="text-orange-500 font-bold">Bê Story Imports</span>. O comprovante e os detalhes foram enviados para o seu e-mail.
        </p>
        <button 
          onClick={() => navigate('/')}
          className="bg-slate-900 text-white px-10 py-4 rounded-2xl font-black uppercase tracking-widest shadow-xl hover:bg-slate-800 transition"
        >
          Continuar Comprando
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-black text-slate-800 mb-8 uppercase italic tracking-tighter">Finalizar Pedido</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
            <h3 className="text-lg font-bold mb-6 text-slate-800 uppercase tracking-widest text-xs">Forma de Pagamento</h3>
            <div className="space-y-3">
              <button 
                onClick={() => setPaymentMethod('pix')}
                className={`w-full flex items-center p-5 rounded-2xl border-2 transition ${paymentMethod === 'pix' ? 'border-orange-500 bg-orange-50/30' : 'border-gray-50'}`}
              >
                <QrCode className="w-6 h-6 mr-4 text-orange-500" />
                <div className="text-left">
                  <p className="font-bold text-slate-800">PIX</p>
                  <p className="text-[10px] text-gray-400 font-bold uppercase">Aprovação Imediata</p>
                </div>
              </button>
              
              <button 
                onClick={() => setPaymentMethod('card')}
                className={`w-full flex items-center p-5 rounded-2xl border-2 transition ${paymentMethod === 'card' ? 'border-orange-500 bg-orange-50/30' : 'border-gray-50'}`}
              >
                <CreditCard className="w-6 h-6 mr-4 text-orange-500" />
                <div className="text-left">
                  <p className="font-bold text-slate-800">Cartão de Crédito</p>
                  <p className="text-[10px] text-gray-400 font-bold uppercase">Até 12x com juros</p>
                </div>
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
            <h3 className="text-lg font-bold mb-6 text-slate-800 uppercase tracking-widest text-xs">Resumo</h3>
            <div className="space-y-4 mb-6 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
              {cart.map((item, idx) => (
                <div key={idx} className="flex justify-between items-center text-sm border-b border-gray-50 pb-4 last:border-0">
                  <div className="flex items-center space-x-4">
                    <img src={item.imagens[0]} className="w-12 h-12 object-cover rounded-xl shadow-sm" />
                    <div>
                      <p className="font-bold text-slate-800 truncate w-32">{item.nome}</p>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{item.quantidade}x - Tam {item.tamanhoSelecionado}</p>
                    </div>
                  </div>
                  <p className="font-black text-slate-900">R$ {(item.preco * item.quantidade).toFixed(2)}</p>
                </div>
              ))}
            </div>
            
            <div className="border-t border-slate-50 pt-4 space-y-3">
              <div className="flex justify-between text-slate-400 text-xs font-bold uppercase">
                <span>Subtotal</span>
                <span>R$ {total.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400 text-xs font-bold uppercase">Frete</span>
                <span className="text-green-500 font-black text-xs uppercase tracking-widest bg-green-50 px-2 py-1 rounded">Grátis</span>
              </div>
              <div className="flex justify-between text-2xl font-black text-orange-500 pt-2 border-t border-dashed border-slate-100">
                <span>Total</span>
                <span>R$ {total.toFixed(2)}</span>
              </div>
            </div>

            <button 
              onClick={handlePlaceOrder}
              disabled={loading || cart.length === 0}
              className="w-full mt-8 bg-orange-500 text-white py-5 rounded-2xl font-black uppercase tracking-widest hover:bg-orange-600 transition disabled:opacity-50 shadow-xl shadow-orange-100"
            >
              {loading ? 'Finalizando...' : 'Concluir Pagamento'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
