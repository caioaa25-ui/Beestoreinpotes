
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, User, Search, LogOut, LayoutDashboard, Share2, Link as LinkIcon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { auth } from '../firebase';

const Navbar: React.FC = () => {
  const { profile, isAdmin, isAffiliate } = useAuth();
  const { cart } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => {
    auth.signOut();
    navigate('/');
  };

  const cartCount = cart.reduce((acc, item) => acc + item.quantidade, 0);

  return (
    <nav className="bg-slate-800 sticky top-0 z-50 shadow-md">
      <div className="max-w-7xl mx-auto px-4">
        {/* Row 1: Logo and Actions */}
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center">
            <span className="text-xl font-black italic tracking-tighter text-white">
              Bê<span className="text-orange-500">Story</span> <span className="font-light">Imports</span>
            </span>
          </Link>

          <div className="flex items-center space-x-4 sm:space-x-6">
            <Link to="/cart" className="relative text-white hover:text-orange-500 transition">
              <ShoppingCart className="w-6 h-6" />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-orange-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full ring-2 ring-slate-800">
                  {cartCount}
                </span>
              )}
            </Link>

            {isAffiliate && (
              <Link to="/affiliate" title="Painel Afiliado" className="text-white hover:text-orange-500">
                <LinkIcon className="w-6 h-6" />
              </Link>
            )}

            {isAdmin && (
              <Link to="/admin" title="Admin" className="text-white hover:text-orange-500">
                <LayoutDashboard className="w-6 h-6" />
              </Link>
            )}

            {profile ? (
              <button onClick={handleLogout} title="Sair" className="text-white hover:text-red-400">
                <LogOut className="w-6 h-6" />
              </button>
            ) : (
              <Link to="/login" title="Entrar" className="text-white hover:text-orange-500">
                <User className="w-6 h-6" />
              </Link>
            )}
          </div>
        </div>

        {/* Row 2: Search Bar */}
        <div className="pb-4">
          <div className="relative">
            <input 
              type="text" 
              placeholder="Buscar..." 
              className="w-full bg-white text-slate-800 pl-4 pr-10 py-2.5 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 transition shadow-inner"
            />
            <Search className="absolute right-3 top-2.5 w-5 h-5 text-gray-400" />
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
