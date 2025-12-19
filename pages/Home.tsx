
import React, { useEffect, useState } from 'react';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../firebase';
import { Product } from '../types';
import { ChevronRight, Star, ShieldCheck, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';

const DEFAULT_PRODUCTS: Partial<Product>[] = [
  {
    id: "sample-watch",
    nome: "Relógio Chronograph S-Series Black Gold",
    preco: 1290.00,
    imagens: ["https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=800&auto=format&fit=crop"],
    ativo: true,
    estoque: 10,
    descricao: "Importado luxo com movimento quartzo e pulseira em couro legítimo."
  },
  {
    id: "sample-glasses",
    nome: "Óculos de Sol Aviator Dark Carbon",
    preco: 450.00,
    imagens: ["https://images.unsplash.com/photo-1572635196237-14b3f281503f?q=80&w=800&auto=format&fit=crop"],
    ativo: true,
    estoque: 15,
    descricao: "Lentes polarizadas com proteção UV400. Design clássico italiano."
  },
  {
    id: "sample-perfume",
    nome: "Perfume Intense Bleu de France 100ml",
    preco: 580.00,
    imagens: ["https://images.unsplash.com/photo-1541643600914-78b084683601?q=80&w=800&auto=format&fit=crop"],
    ativo: true,
    estoque: 5,
    descricao: "Fragrância marcante e duradoura. Original de Paris."
  },
  {
    id: "sample-shoe",
    nome: "Tênis Runner Pro Cloud White",
    preco: 890.00,
    imagens: ["https://images.unsplash.com/photo-1560769629-975ec94e6a86?q=80&w=800&auto=format&fit=crop"],
    ativo: true,
    estoque: 8,
    descricao: "Tecnologia de amortecimento avançada para máximo conforto."
  },
  {
    id: "sample-hoodie",
    nome: "Moletom Premium Streetwear Oversized",
    preco: 249.90,
    imagens: ["https://images.unsplash.com/photo-1556821840-3a63f95609a7?q=80&w=800&auto=format&fit=crop"],
    ativo: true,
    estoque: 12,
    descricao: "Algodão 3 cabos, super aquecido e design moderno."
  }
];

const Home: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const q = query(collection(db, 'products'), where('ativo', '==', true));
        const snapshot = await getDocs(q);
        const productsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
        
        if (productsData.length === 0) {
          setProducts(DEFAULT_PRODUCTS as Product[]);
        } else {
          setProducts(productsData);
        }
      } catch (err) {
        setProducts(DEFAULT_PRODUCTS as Product[]);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-orange-500"></div>
    </div>
  );

  return (
    <div className="pb-20 bg-gray-50">
      {/* Hero Banner Estilo "Importadora" */}
      <section className="px-4 mt-6">
        <div className="max-w-7xl mx-auto bg-slate-900 rounded-2xl overflow-hidden p-10 md:p-20 flex flex-col items-center justify-center text-center shadow-2xl border-b-8 border-orange-500 relative">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <Zap className="w-40 h-40 text-white" />
          </div>
          <h1 className="text-4xl md:text-7xl font-black text-white mb-4 uppercase tracking-tighter italic">
            SEU ESTILO <span className="text-orange-500">IMPORTADO</span>
          </h1>
          <p className="text-slate-400 text-lg md:text-2xl max-w-2xl font-medium leading-relaxed">
            As melhores marcas do mundo com entrega garantida e autenticidade 100% verificada.
          </p>
          <div className="mt-10 flex gap-4">
             <div className="flex items-center text-orange-500 text-xs font-bold uppercase tracking-widest bg-slate-800 px-4 py-2 rounded-full border border-slate-700">
               <ShieldCheck className="w-4 h-4 mr-2" /> Originalidade
             </div>
             <div className="flex items-center text-white text-xs font-bold uppercase tracking-widest bg-slate-800 px-4 py-2 rounded-full border border-slate-700">
               <Star className="w-4 h-4 mr-2 text-orange-500" /> Premium
             </div>
          </div>
        </div>
      </section>

      {/* Destaques Section */}
      <section className="max-w-7xl mx-auto px-4 mt-16">
        <div className="flex items-center justify-between mb-10">
          <div>
            <h2 className="text-3xl font-black text-slate-800 tracking-tighter uppercase italic">Destaques</h2>
            <div className="h-1 w-20 bg-orange-500 mt-1"></div>
          </div>
          <Link to="/" className="text-orange-500 text-sm font-black flex items-center hover:underline uppercase tracking-widest">
            Ver catálogo <ChevronRight className="w-5 h-5 ml-1" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 md:gap-8">
          {products.map((product) => (
            <Link 
              key={product.id} 
              to={`/product/${product.id}`}
              className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-300 border border-gray-100 flex flex-col h-full transform hover:-translate-y-2"
            >
              <div className="bg-white p-4 aspect-[4/5] overflow-hidden relative">
                <img 
                  src={product.imagens[0]} 
                  alt={product.nome}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 rounded-lg"
                />
                <div className="absolute bottom-4 left-4">
                   <span className="bg-slate-900/80 backdrop-blur-sm text-white text-[10px] font-black px-3 py-1.5 rounded-full uppercase border border-white/20">
                     Novo
                   </span>
                </div>
              </div>

              <div className="p-6 flex flex-col flex-grow bg-white">
                <h3 className="text-slate-800 text-sm md:text-base font-bold leading-tight mb-3 line-clamp-2 h-10">
                  {product.nome}
                </h3>
                
                <div className="mt-auto">
                  <p className="text-slate-900 font-black text-2xl leading-none mb-3 tracking-tighter">
                    R$ {product.preco.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </p>
                  <div className="flex items-center justify-between border-t border-slate-50 pt-3">
                    <span className="text-orange-500 text-[10px] font-black uppercase tracking-wider">
                      10x s/ juros
                    </span>
                    <span className="bg-orange-500 text-white p-1.5 rounded-lg shadow-lg shadow-orange-100 group-hover:scale-110 transition">
                      <Zap className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Home;
