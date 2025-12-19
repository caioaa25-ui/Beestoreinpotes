
import React, { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { Product } from '../types';
import { useCart } from '../context/CartContext';
import { trackAffiliateClick } from '../services/affiliateService';
import { ShoppingCart, Heart, ShieldCheck, Truck, RefreshCw } from 'lucide-react';

const ProductDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const { addToCart } = useCart();

  useEffect(() => {
    const ref = searchParams.get('ref');
    if (ref) {
      trackAffiliateClick(ref);
    }

    const fetchProduct = async () => {
      if (!id) return;
      const docSnap = await getDoc(doc(db, 'products', id));
      if (docSnap.exists()) {
        const data = docSnap.data() as Product;
        setProduct({ ...data, id: docSnap.id });
        if (data.tamanhos?.length > 0) setSelectedSize(data.tamanhos[0]);
        if (data.cores?.length > 0) setSelectedColor(data.cores[0]);
      }
      setLoading(false);
    };
    fetchProduct();
  }, [id, searchParams]);

  const handleAddToCart = () => {
    if (!product) return;
    addToCart(product, quantity, selectedSize, selectedColor);
    alert('Adicionado ao carrinho!');
  };

  if (loading) return <div className="p-8 text-center text-orange-500">Carregando...</div>;
  if (!product) return <div className="p-8 text-center text-red-500 font-bold">Produto não encontrado.</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        <div className="space-y-4">
          <div className="aspect-[3/4] rounded-2xl overflow-hidden bg-gray-100 shadow-sm border">
            <img 
              src={product.imagens[0] || 'https://picsum.photos/800/1000'} 
              alt={product.nome}
              className="w-full h-full object-contain p-4"
            />
          </div>
        </div>

        <div className="flex flex-col">
          <h1 className="text-2xl font-bold text-slate-800 mb-2 uppercase tracking-tight">{product.nome}</h1>
          <div className="mb-6">
            <span className="text-gray-400 text-sm line-through">R$ {(product.preco * 1.3).toFixed(2)}</span>
            <p className="text-3xl font-black text-slate-900">
              R$ {product.preco.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </p>
            <p className="text-orange-500 font-bold text-sm">em até 10x sem juros</p>
          </div>
          
          <div className="text-gray-600 mb-8 leading-relaxed">
            {product.descricao}
          </div>

          <div className="space-y-6 mb-8">
            <div>
              <span className="block text-xs font-bold text-slate-400 uppercase mb-3">Tamanho</span>
              <div className="flex flex-wrap gap-2">
                {product.tamanhos.map(size => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`px-4 py-2 rounded-lg border text-sm font-bold transition ${
                      selectedSize === size 
                        ? 'bg-slate-800 border-slate-800 text-white shadow-lg' 
                        : 'bg-white border-gray-200 text-gray-700 hover:border-orange-500'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <span className="text-xs font-bold text-slate-400 uppercase">Quantidade</span>
              <div className="flex items-center border rounded-lg bg-gray-50">
                <button onClick={() => setQuantity(q => Math.max(1, q - 1))} className="px-3 py-1 text-slate-400">-</button>
                <span className="px-4 font-bold text-slate-800">{quantity}</span>
                <button onClick={() => setQuantity(q => q + 1)} className="px-3 py-1 text-slate-400">+</button>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 mt-auto">
            <button 
              onClick={handleAddToCart}
              className="flex-1 bg-orange-500 text-white py-4 rounded-xl font-black uppercase tracking-widest flex items-center justify-center hover:bg-orange-600 transition shadow-lg shadow-orange-100"
            >
              <ShoppingCart className="w-5 h-5 mr-2" /> Comprar Agora
            </button>
            <button className="px-6 py-4 rounded-xl border-2 border-slate-100 text-slate-300 hover:text-orange-500 hover:border-orange-500 transition">
              <Heart className="w-6 h-6" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-12 border-t pt-8">
            <div className="flex items-center text-xs text-slate-400 font-medium">
              <Truck className="w-5 h-5 mr-2 text-orange-500" />
              <span>Envio para todo Brasil</span>
            </div>
            <div className="flex items-center text-xs text-slate-400 font-medium">
              <ShieldCheck className="w-5 h-5 mr-2 text-orange-500" />
              <span>Garantia Bê Story</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;
