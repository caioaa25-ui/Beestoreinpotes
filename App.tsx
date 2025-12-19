
import React from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import ProductDetails from './pages/ProductDetails';
import Login from './pages/Login';
import Register from './pages/Register';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import AdminDashboard from './pages/Admin/Dashboard';
import AffiliateDashboard from './pages/Affiliate/Dashboard';

const AdminRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAdmin, loading } = useAuth();
  if (loading) return null;
  return isAdmin ? <>{children}</> : <Navigate to="/" />;
};

const AffiliateRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAffiliate, loading } = useAuth();
  if (loading) return null;
  return isAffiliate ? <>{children}</> : <Navigate to="/" />;
};

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return null;
  return user ? <>{children}</> : <Navigate to="/login" />;
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <CartProvider>
        <Router>
          <div className="min-h-screen bg-gray-50 flex flex-col">
            <Navbar />
            <main className="flex-grow">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/product/:id" element={<ProductDetails />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/checkout" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                
                {/* Admin Routes */}
                <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
                
                {/* Affiliate Routes */}
                <Route path="/affiliate" element={<AffiliateRoute><AffiliateDashboard /></AffiliateRoute>} />
              </Routes>
            </main>
            
            <footer className="bg-slate-900 border-t border-slate-800 py-12 mt-20 text-white">
              <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-8">
                <div>
                  <h4 className="font-black italic text-orange-500 mb-4 uppercase tracking-tighter text-xl">
                    Bê Story <span className="text-white font-light">Imports</span>
                  </h4>
                  <p className="text-slate-400 text-sm leading-relaxed">O maior marketplace de afiliados focado em moda importada premium do Brasil.</p>
                </div>
                <div>
                  <h4 className="font-bold mb-4 text-white uppercase text-xs tracking-widest">Sobre Nós</h4>
                  <ul className="text-slate-400 text-sm space-y-2">
                    <li className="hover:text-orange-500 cursor-pointer">Quem Somos</li>
                    <li className="hover:text-orange-500 cursor-pointer">Termos de Uso</li>
                    <li className="hover:text-orange-500 cursor-pointer">Privacidade</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-bold mb-4 text-white uppercase text-xs tracking-widest">Ajuda</h4>
                  <ul className="text-slate-400 text-sm space-y-2">
                    <li className="hover:text-orange-500 cursor-pointer">Rastrear Pedido</li>
                    <li className="hover:text-orange-500 cursor-pointer">Trocas e Devoluções</li>
                    <li className="hover:text-orange-500 cursor-pointer">Fale Conosco</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-bold mb-4 text-white uppercase text-xs tracking-widest">Trabalhe Conosco</h4>
                  <ul className="text-slate-400 text-sm space-y-2">
                    <li className="hover:text-orange-500 cursor-pointer font-bold">Seja um Afiliado</li>
                    <li className="hover:text-orange-500 cursor-pointer">Venda Seus Produtos</li>
                  </ul>
                </div>
              </div>
              <div className="max-w-7xl mx-auto px-4 mt-8 pt-8 border-t border-slate-800 text-center text-[10px] text-slate-500 uppercase tracking-widest">
                &copy; 2024 Bê Story Imports. Todos os direitos reservados.
              </div>
            </footer>
          </div>
        </Router>
      </CartProvider>
    </AuthProvider>
  );
};

export default App;
