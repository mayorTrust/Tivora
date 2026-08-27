import React, { useState, useEffect, useMemo } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { subscribeToCars } from './firebase';
import { MOCK_SHOWROOM_CARS } from './data/mockCars';

import Navbar from './components/Navbar.jsx';
import Hero from './components/Hero.jsx';
import Inventory from './components/Inventory.jsx';
import CarDetailsModal from './components/CarDetailsModal.jsx';
import CarConfiguratorModal from './components/CarConfiguratorModal.jsx';
import TestDriveModal from './components/TestDriveModal.jsx';
import FinanceCalculatorModal from './components/FinanceCalculatorModal.jsx';
import TradeInModal from './components/TradeInModal.jsx';
import AdminDashboard from './components/AdminDashboard.jsx';
import CustomerDashboard from './components/CustomerDashboard.jsx';
import WishlistDrawer from './components/WishlistDrawer.jsx';
import AuthModal from './components/AuthModal.jsx';
import AIChat from './components/AIChat.jsx';
import PaystackPaymentModal from './components/PaystackPaymentModal.jsx';
import BrandLogo from './components/BrandLogo.jsx';
import Cursor from './components/Cursor.jsx';

import { Sparkles, Shield, Compass, Zap } from 'lucide-react';

function AppContent() {
  const { currentUser, isAdmin } = useAuth();

  // Current Main View: 'showroom' | 'admin' | 'customer'
  const [currentView, setCurrentView] = useState('showroom');

  const [realCars, setRealCars] = useState([]);
  const [selectedCar, setSelectedCar] = useState(null);
  const [configuringCar, setConfiguringCar] = useState(null);
  const [testDriveCar, setTestDriveCar] = useState(null);
  const [financeCar, setFinanceCar] = useState(null);
  const [paystackPaymentData, setPaystackPaymentData] = useState(null);

  // Modals & Panels
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [testDriveOpen, setTestDriveOpen] = useState(false);
  const [financeOpen, setFinanceOpen] = useState(false);
  const [tradeInOpen, setTradeInOpen] = useState(false);

  useEffect(() => {
    const unsubscribe = subscribeToCars((carsList) => {
      setRealCars(carsList);
    });
    return () => unsubscribe();
  }, []);

  // Combined fleet containing both real live Firestore vehicles and mock showroom prototypes
  const combinedCars = useMemo(() => {
    const map = new Map();
    // 1. Add real live vehicles from Firestore first
    realCars.forEach(car => {
      map.set(car.id, {
        ...car,
        isMock: false,
        source: 'live',
        sourceLabel: 'Live In-Stock'
      });
    });
    // 2. Add mock showroom concept models
    MOCK_SHOWROOM_CARS.forEach(car => {
      if (!map.has(car.id)) {
        map.set(car.id, {
          ...car,
          isMock: true,
          source: 'mock',
          sourceLabel: car.badgeLabel || 'Showroom Prototype'
        });
      }
    });
    return Array.from(map.values());
  }, [realCars]);

  const flagshipCar = combinedCars.find(c => c.featured) || combinedCars[0];

  // ---------------- FULL-PAGE ADMIN VIEW ---------------- //
  if (currentView === 'admin') {
    return (
      <AdminDashboard
        allCars={combinedCars}
        onBackToShowroom={() => setCurrentView('showroom')}
        onSelectCar={(car) => {
          setSelectedCar(car);
          setCurrentView('showroom');
        }}
      />
    );
  }

  // ---------------- FULL-PAGE CUSTOMER DASHBOARD VIEW ---------------- //
  if (currentView === 'customer') {
    return (
      <>
        <CustomerDashboard
          onBackToShowroom={() => setCurrentView('showroom')}
          onConfigureCar={(car) => {
            setConfiguringCar(car);
            setCurrentView('showroom');
          }}
          onBookTestDrive={(car) => {
            setTestDriveCar(car);
            setTestDriveOpen(true);
            setCurrentView('showroom');
          }}
          onSelectCar={(car) => {
            setSelectedCar(car);
            setCurrentView('showroom');
          }}
          onPayWithPaystack={(paymentDetails) => {
            setPaystackPaymentData(paymentDetails);
          }}
          allCars={combinedCars}
        />
        {paystackPaymentData && (
          <PaystackPaymentModal
            isOpen={!!paystackPaymentData}
            onClose={() => setPaystackPaymentData(null)}
            paymentDetails={paystackPaymentData}
            onPaymentSuccess={(result) => {
              setPaystackPaymentData(null);
            }}
          />
        )}
      </>
    );
  }

  // ---------------- SHOWROOM HOME VIEW ---------------- //
  return (
    <div className="min-h-screen bg-[#050811] text-white flex flex-col selection:bg-accent selection:text-black">
      
      {/* Navigation */}
      <Navbar
        onOpenAuth={() => setAuthModalOpen(true)}
        onOpenAdmin={() => {
          if (isAdmin) {
            setCurrentView('admin');
          } else {
            setAuthModalOpen(true);
          }
        }}
        onOpenCustomerDashboard={() => {
          if (currentUser) {
            setCurrentView('customer');
          } else {
            setAuthModalOpen(true);
          }
        }}
        onOpenWishlist={() => setWishlistOpen(true)}
        onOpenFinance={() => {
          setFinanceCar(flagshipCar);
          setFinanceOpen(true);
        }}
        onOpenTradeIn={() => setTradeInOpen(true)}
        onOpenTestDrive={(car) => {
          setTestDriveCar(car || flagshipCar);
          setTestDriveOpen(true);
        }}
      />

      {/* Hero Section */}
      <main className="flex-1">
        <Hero
          flagshipCar={flagshipCar}
          onConfigure={(car) => setConfiguringCar(car)}
          onExplore={(car) => setSelectedCar(car)}
          onBookTestDrive={() => {
            setTestDriveCar(flagshipCar);
            setTestDriveOpen(true);
          }}
        />

        {/* Value Proposition Strip */}
        <section className="border-y border-white/10 bg-white/[0.02] py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div>
              <Sparkles className="w-5 h-5 text-accent mx-auto mb-2" />
              <h4 className="text-xs font-semibold text-white uppercase tracking-wider">Bespoke Studio</h4>
              <p className="text-[11px] text-neutral/50 mt-1 font-light">Custom tailored finishes</p>
            </div>
            <div>
              <Zap className="w-5 h-5 text-accent mx-auto mb-2" />
              <h4 className="text-xs font-semibold text-white uppercase tracking-wider">Fast Delivery</h4>
              <p className="text-[11px] text-neutral/50 mt-1 font-light">Priority factory slots</p>
            </div>
            <div>
              <Shield className="w-5 h-5 text-accent mx-auto mb-2" />
              <h4 className="text-xs font-semibold text-white uppercase tracking-wider">5-Year Warranty</h4>
              <p className="text-[11px] text-neutral/50 mt-1 font-light">Full comprehensive care</p>
            </div>
            <div>
              <Compass className="w-5 h-5 text-accent mx-auto mb-2" />
              <h4 className="text-xs font-semibold text-white uppercase tracking-wider">White-Glove Handover</h4>
              <p className="text-[11px] text-neutral/50 mt-1 font-light">Direct VIP delivery</p>
            </div>
          </div>
        </section>

        {/* Main Showroom Catalog: Real Data + Mock Showcase Data */}
        <Inventory
          cars={realCars}
          mockCars={MOCK_SHOWROOM_CARS}
          onSelectCar={(car) => setSelectedCar(car)}
          onConfigureCar={(car) => setConfiguringCar(car)}
          onBookTestDrive={(car) => {
            setTestDriveCar(car);
            setTestDriveOpen(true);
          }}
        />
      </main>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-[#03050B] py-12 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row justify-between items-center gap-6">
          <div>
            <BrandLogo size="md" />
            <p className="text-[11px] text-neutral/50 mt-2">High-performance electric vehicles & bespoke atelier.</p>
          </div>

          <div className="flex gap-6 text-neutral/50 uppercase tracking-widest text-[10px]">
            <a href="#showroom" className="hover:text-white">Showroom</a>
            <button onClick={() => setFinanceOpen(true)} className="hover:text-white">Financing</button>
            <button onClick={() => setTradeInOpen(true)} className="hover:text-white">Appraisals</button>
            {isAdmin ? (
              <button onClick={() => setCurrentView('admin')} className="hover:text-accent text-accent font-bold">Admin Portal</button>
            ) : currentUser ? (
              <button onClick={() => setCurrentView('customer')} className="hover:text-accent">My Orders</button>
            ) : (
              <button onClick={() => setAuthModalOpen(true)} className="hover:text-white">VIP Access</button>
            )}
          </div>

          <div className="text-neutral/60 text-[11px]">
            © 2026 TÎVØRĄ Automotive Inc. All rights reserved.
          </div>
        </div>
      </footer>

      {/* Cipher Intelligent Voice Assistant */}
      <AIChat
        cars={combinedCars}
        currentCar={selectedCar || configuringCar || testDriveCar || flagshipCar}
        onSelectCar={(car) => setSelectedCar(car)}
        onConfigureCar={(car) => setConfiguringCar(car)}
        onBookTestDrive={(car) => {
          setTestDriveCar(car);
          setTestDriveOpen(true);
        }}
      />

      {/* Modals */}
      {selectedCar && (
        <CarDetailsModal
          car={selectedCar}
          isOpen={!!selectedCar}
          onClose={() => setSelectedCar(null)}
          onConfigure={(car) => setConfiguringCar(car)}
          onBookTestDrive={(car) => {
            setTestDriveCar(car);
            setTestDriveOpen(true);
          }}
          onCalculateFinance={(car) => {
            setFinanceCar(car);
            setFinanceOpen(true);
          }}
          onPayWithPaystack={(paymentDetails) => {
            setPaystackPaymentData(paymentDetails);
          }}
        />
      )}

      {configuringCar && (
        <CarConfiguratorModal
          car={configuringCar}
          isOpen={!!configuringCar}
          onClose={() => setConfiguringCar(null)}
          onOrderSuccess={() => setCurrentView('customer')}
          onPayWithPaystack={(paymentDetails) => {
            setPaystackPaymentData(paymentDetails);
          }}
        />
      )}

      {testDriveOpen && (
        <TestDriveModal
          car={testDriveCar}
          isOpen={testDriveOpen}
          onClose={() => setTestDriveOpen(false)}
          onSuccess={() => setCurrentView('customer')}
        />
      )}

      {financeOpen && (
        <FinanceCalculatorModal
          car={financeCar}
          isOpen={financeOpen}
          onClose={() => setFinanceOpen(false)}
          onProceedToOrder={(car) => setConfiguringCar(car)}
          onPayWithPaystack={(paymentDetails) => {
            setPaystackPaymentData(paymentDetails);
          }}
        />
      )}

      {tradeInOpen && (
        <TradeInModal
          isOpen={tradeInOpen}
          onClose={() => setTradeInOpen(false)}
          onSuccess={() => setCurrentView('customer')}
        />
      )}

      {wishlistOpen && (
        <WishlistDrawer
          isOpen={wishlistOpen}
          onClose={() => setWishlistOpen(false)}
          allCars={combinedCars}
          onSelectCar={(car) => setSelectedCar(car)}
          onConfigureCar={(car) => setConfiguringCar(car)}
        />
      )}

      {authModalOpen && (
        <AuthModal
          isOpen={authModalOpen}
          onClose={() => setAuthModalOpen(false)}
        />
      )}

      {paystackPaymentData && (
        <PaystackPaymentModal
          isOpen={!!paystackPaymentData}
          onClose={() => setPaystackPaymentData(null)}
          paymentDetails={paystackPaymentData}
          onPaymentSuccess={(result) => {
            setPaystackPaymentData(null);
            setCurrentView('customer');
          }}
        />
      )}

    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      {/* Precision Magnetic Cursor Follower */}
      <Cursor />

      <AppContent />
    </AuthProvider>
  );
}
