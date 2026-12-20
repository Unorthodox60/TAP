import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { motion, useScroll, MotionConfig } from 'framer-motion';
import Lenis from 'lenis';
import { Toaster } from 'react-hot-toast';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import OurJarsStrip from './components/OurJarsStrip';
import ProductGrid from './components/ProductGrid';
import Process from './components/Process';
import Story from './components/Story';
import TrustBadges from './components/TrustBadges';
import PreorderForm from './components/PreorderForm';
import FAQ from './components/FAQ';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';
import AuthModal from './components/AuthModal';
import AccountModal from './components/AccountModal';
import CheckoutModal from './components/CheckoutModal';
import AdminPage from './pages/AdminPage';
import { useStore } from './store/useStore';
import { supabase, isSupabaseConfigured } from './lib/supabase';
import { syncCartOnLogin } from './lib/cartSync';

const StorefrontHome = () => (
  <>
    <Hero />
    <OurJarsStrip />
    <ProductGrid />

    {/* Heritage & Trust Group */}
    <div className="relative">
      <Process />
      <Story />
      <TrustBadges />
    </div>

    <PreorderForm />
    <FAQ />
  </>
);

function App() {
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  const setUser = useStore((state) => state.setUser);
  const setSession = useStore((state) => state.setSession);
  const setProfile = useStore((state) => state.setProfile);
  const setAuthLoading = useStore((state) => state.setAuthLoading);
  const setCart = useStore((state) => state.setCart);

  // Smooth scrolling
  useEffect(() => {
    const lenis = new Lenis({
      lerp: 0.08,
      smoothWheel: true,
      wheelMultiplier: 1,
    });

    let rafId;
    function raf(time) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  // Checkout open event
  useEffect(() => {
    const handleOpenCheckout = () => setIsCheckoutOpen(true);
    window.addEventListener('open-checkout', handleOpenCheckout);
    return () => window.removeEventListener('open-checkout', handleOpenCheckout);
  }, []);

  // Supabase Auth session + profile + cart sync
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setAuthLoading(false);
      return;
    }

    let isMounted = true;

    const hydrateSignedInUser = async (session) => {
      const activeUser = session?.user || null;
      if (!isMounted) return;

      setSession(session || null);
      setUser(activeUser);

      if (!activeUser) {
        setProfile(null);
        setAuthLoading(false);
        return;
      }

      const { data: profileRow } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', activeUser.id)
        .maybeSingle();

      if (isMounted) {
        setProfile(profileRow || null);
      }

      const currentLocalCart = useStore.getState().cart;
      const syncedCart = await syncCartOnLogin(activeUser.id, currentLocalCart);
      if (isMounted) {
        setCart(syncedCart);
        setAuthLoading(false);
      }
    };

    supabase.auth.getSession().then(({ data }) => {
      hydrateSignedInUser(data?.session || null);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      hydrateSignedInUser(nextSession || null);
    });

    return () => {
      isMounted = false;
      subscription?.unsubscribe();
    };
  }, [setUser, setSession, setProfile, setAuthLoading, setCart]);

  const { scrollYProgress } = useScroll();

  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <Toaster position="top-center" />
        <CartDrawer />
        <AuthModal />
        <AccountModal />
        <CheckoutModal
          isOpen={isCheckoutOpen}
          onClose={() => setIsCheckoutOpen(false)}
        />

        <div className="min-h-screen flex flex-col font-body bg-surface text-on-surface">
          {/* Sticky scroll-progress accent line */}
          <motion.div
            className="fixed top-0 left-0 right-0 h-1 bg-highlight origin-left z-[100]"
            style={{ scaleX: scrollYProgress }}
          />

          <Navbar />
          <main className="flex-grow">
            <Routes>
              <Route path="/" element={<StorefrontHome />} />
              <Route path="/admin" element={<AdminPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </MotionConfig>
  );
}

export default App;
