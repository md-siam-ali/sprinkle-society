import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Toaster } from 'sonner';
import { Header } from './Header';
import { Footer } from './Footer';
import { SmoothScroll } from './SmoothScroll';
import { MiniCartDrawer } from './MiniCartDrawer';
import { QuickViewModal } from './QuickViewModal';
import { LUXURY_EASE } from './MotionPrimitives';

export const Layout: React.FC = () => {
  const { pathname } = useLocation();

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#1A1A1A]">
      <SmoothScroll />
      <Header />
      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: LUXURY_EASE }}
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>
      <Footer />
      <MiniCartDrawer />
      <QuickViewModal />
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: '#FFFFFF',
            color: '#1A1A1A',
            border: '1px solid #F1E3E6',
            borderRadius: '8px',
            fontFamily: '"Jost", sans-serif',
            fontSize: '13px',
          },
        }}
      />
    </div>
  );
};
