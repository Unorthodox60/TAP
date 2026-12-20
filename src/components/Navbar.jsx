import React, { useState } from 'react';
import {
  Phone,
  Menu,
  X,
  ShoppingCart,
  User,
  LogOut,
  Package,
  MapPin,
  ShieldCheck,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import Logo from './Logo';
import { useStore } from '../store/useStore';
import { supabase, isSupabaseConfigured, isAdminUser } from '../lib/supabase';
import { WHATSAPP_NUMBER } from '../data/products';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const navigate = useNavigate();

  const user = useStore((state) => state.user);
  const cart = useStore((state) => state.cart);
  const setIsCartOpen = useStore((state) => state.setIsCartOpen);
  const setIsAuthOpen = useStore((state) => state.setIsAuthOpen);
  const openAccountModal = useStore((state) => state.openAccountModal);
  const clearCart = useStore((state) => state.clearCart);
  const setUser = useStore((state) => state.setUser);
  const setSession = useStore((state) => state.setSession);
  const setProfile = useStore((state) => state.setProfile);

  const isAdmin = isAdminUser(user);
  const cartItemCount = cart.reduce((total, item) => total + item.quantity, 0);

  const navLinks = [
    { name: 'Home', href: '/#home' },
    { name: 'Pickles', href: '/#pickles' },
    { name: 'Dry Fruit Pickles', href: '/#dry-fruit' },
    { name: 'Preorder', href: '/#preorder' },
    { name: 'Contact', href: '/#contact' },
  ];

  const handleLogout = async () => {
    setIsProfileOpen(false);
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
    setSession(null);
    setProfile(null);
    clearCart({ syncRemote: false });
    toast.success('Logged out');
    navigate('/');
  };

  const handleOpenAccount = (tab) => {
    setIsProfileOpen(false);
    setIsOpen(false);
    openAccountModal(tab);
  };

  return (
    <header className="sticky top-0 z-50 bg-surface shadow-sm">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          <div className="flex-shrink-0 flex items-center">
            <a
              href="/"
              className="flex items-center gap-2 outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
            >
              <Logo />
            </a>
          </div>

          {/* Desktop Nav */}
          <nav className="hidden md:flex space-x-8">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                className="text-on-surface hover:text-primary font-medium transition-colors"
              >
                {link.name}
              </a>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-2 relative">
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setIsProfileOpen(!isProfileOpen)}
                  aria-label="Account menu"
                  className="text-primary hover:text-highlight transition-colors p-2 inline-flex items-center justify-center min-h-[44px] min-w-[44px]"
                >
                  <User className="h-6 w-6" />
                </button>
                {isProfileOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white border border-gray-100 shadow-lg rounded-xl py-2 z-50">
                    <div className="px-4 py-2 border-b border-gray-100">
                      <p className="text-xs text-gray-400">Signed in as</p>
                      <p className="text-sm font-medium text-gray-800 truncate">
                        {user.email}
                      </p>
                    </div>
                    <button
                      onClick={() => handleOpenAccount('profile')}
                      className="flex w-full items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                    >
                      <User className="mr-2 h-4 w-4" /> Profile
                    </button>
                    <button
                      onClick={() => handleOpenAccount('orders')}
                      className="flex w-full items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                    >
                      <Package className="mr-2 h-4 w-4" /> My Orders
                    </button>
                    <button
                      onClick={() => handleOpenAccount('addresses')}
                      className="flex w-full items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                    >
                      <MapPin className="mr-2 h-4 w-4" /> My Addresses
                    </button>
                    {isAdmin && (
                      <button
                        onClick={() => {
                          setIsProfileOpen(false);
                          navigate('/admin');
                        }}
                        className="flex w-full items-center px-4 py-2 text-sm text-primary font-semibold hover:bg-primary/5"
                      >
                        <ShieldCheck className="mr-2 h-4 w-4" /> Admin Dashboard
                      </button>
                    )}
                    <div className="border-t my-1"></div>
                    <button
                      onClick={handleLogout}
                      className="flex w-full items-center px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                    >
                      <LogOut className="mr-2 h-4 w-4" /> Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={() => setIsAuthOpen(true)}
                className="text-primary hover:text-highlight transition-colors p-2 inline-flex items-center justify-center min-h-[44px] min-w-[44px]"
                aria-label="Login"
              >
                <User className="h-6 w-6" />
              </button>
            )}

            <a
              href={`tel:+${WHATSAPP_NUMBER}`}
              className={`text-primary hover:text-highlight transition-colors p-2 inline-flex items-center justify-center min-h-[44px] min-w-[44px] ${
                user ? 'hidden' : ''
              }`}
              aria-label="Call Us"
            >
              <Phone className="h-6 w-6" />
            </a>

            <button
              onClick={() => setIsCartOpen(true)}
              className="text-primary hover:text-highlight transition-colors p-2 inline-flex items-center justify-center min-h-[44px] min-w-[44px] relative"
              aria-label="View Shopping Cart"
            >
              <ShoppingCart className="h-6 w-6" />
              <AnimatePresence>
                {cartItemCount > 0 && (
                  <motion.span
                    key={cartItemCount}
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: [1.35, 0.9, 1], opacity: 1 }}
                    exit={{ scale: 0.5, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 600, damping: 14 }}
                    className="absolute top-1 right-1 bg-highlight text-white text-[10px] font-bold rounded-full h-4.5 w-4.5 min-w-[18px] min-h-[18px] flex items-center justify-center shadow-xs"
                  >
                    {cartItemCount}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center gap-1">
            {user ? (
              <button
                onClick={() => handleOpenAccount('profile')}
                aria-label="My Account"
                className="text-primary hover:text-highlight transition-colors p-2 inline-flex items-center justify-center min-h-[44px] min-w-[44px]"
              >
                <User className="h-5 w-5" />
              </button>
            ) : (
              <button
                onClick={() => setIsAuthOpen(true)}
                aria-label="Login"
                className="text-primary hover:text-highlight transition-colors p-2 inline-flex items-center justify-center min-h-[44px] min-w-[44px]"
              >
                <User className="h-5 w-5" />
              </button>
            )}
            <button
              onClick={() => setIsCartOpen(true)}
              className="text-primary hover:text-highlight transition-colors p-2 inline-flex items-center justify-center min-h-[44px] min-w-[44px] relative"
              aria-label="View Shopping Cart"
            >
              <ShoppingCart className="h-5 w-5" />
              <AnimatePresence>
                {cartItemCount > 0 && (
                  <motion.span
                    key={cartItemCount}
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: [1.35, 0.9, 1], opacity: 1 }}
                    exit={{ scale: 0.5, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 600, damping: 14 }}
                    className="absolute top-1 right-1 bg-highlight text-white text-[10px] font-bold rounded-full h-4.5 w-4.5 min-w-[18px] min-h-[18px] flex items-center justify-center shadow-xs"
                  >
                    {cartItemCount}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-on-surface hover:text-primary p-2 inline-flex items-center justify-center min-h-[44px] min-w-[44px] focus-visible"
              aria-expanded={isOpen}
            >
              <span className="sr-only">Open main menu</span>
              {isOpen ? (
                <X className="block h-6 w-6" aria-hidden="true" />
              ) : (
                <Menu className="block h-6 w-6" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Nav */}
      {isOpen && (
        <div className="md:hidden bg-surface border-t border-gray-200">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                className="block px-3 py-3 rounded-md text-base font-medium text-on-surface hover:text-primary hover:bg-primary/5 min-h-[44px]"
                onClick={() => setIsOpen(false)}
              >
                {link.name}
              </a>
            ))}
            {user && (
              <>
                <div className="border-t border-gray-200 my-2" />
                <button
                  onClick={() => handleOpenAccount('orders')}
                  className="block w-full text-left px-3 py-3 rounded-md text-base font-medium text-on-surface hover:text-primary hover:bg-primary/5"
                >
                  My Orders
                </button>
                <button
                  onClick={() => handleOpenAccount('addresses')}
                  className="block w-full text-left px-3 py-3 rounded-md text-base font-medium text-on-surface hover:text-primary hover:bg-primary/5"
                >
                  My Addresses
                </button>
                {isAdmin && (
                  <button
                    onClick={() => {
                      setIsOpen(false);
                      navigate('/admin');
                    }}
                    className="block w-full text-left px-3 py-3 rounded-md text-base font-semibold text-primary hover:bg-primary/5"
                  >
                    Admin Dashboard
                  </button>
                )}
                <button
                  onClick={() => {
                    setIsOpen(false);
                    handleLogout();
                  }}
                  className="block w-full text-left px-3 py-3 rounded-md text-base font-medium text-red-600 hover:bg-red-50"
                >
                  Logout
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
