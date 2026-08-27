import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ShoppingBag, 
  Calendar, 
  Heart, 
  User, 
  Shield, 
  ArrowLeft, 
  Sparkles, 
  CheckCircle2, 
  Clock, 
  ExternalLink, 
  ChevronRight, 
  FileText, 
  Phone, 
  MapPin, 
  LogOut, 
  Car, 
  Layers,
  Edit2,
  Save,
  Trash2,
  CreditCard,
  Printer,
  DollarSign,
  Copy,
  Check,
  Zap
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import BrandLogo from './BrandLogo.jsx';
import { 
  db, 
  subscribeToOrders, 
  subscribeToTestDrives, 
  subscribeToTradeIns,
  subscribeToPayments,
  deleteOrder,
  deleteTestDrive
} from '../firebase';

const PRODUCTION_STAGES = [
  'Deposit Confirmed',
  'Chassis Assembly',
  'Bespoke Finish',
  'In Transit',
  'VIP Handover Scheduled'
];

export default function CustomerDashboard({
  onBackToShowroom,
  onConfigureCar,
  onBookTestDrive,
  onSelectCar,
  onPayWithPaystack,
  allCars = []
}) {
  const { currentUser, userProfile, updateProfileData, toggleWishlist, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('orders');
  
  const [orders, setOrders] = useState([]);
  const [testDrives, setTestDrives] = useState([]);
  const [tradeIns, setTradeIns] = useState([]);
  const [payments, setPayments] = useState([]);
  const [selectedReceipt, setSelectedReceipt] = useState(null);
  const [copiedRef, setCopiedRef] = useState(false);
  const [loading, setLoading] = useState(true);

  // Profile Edit State
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({
    displayName: '',
    phone: '',
    address: '',
    handoverPreference: 'VIP Showroom Atelier'
  });
  const [profileSavedMsg, setProfileSavedMsg] = useState(false);

  useEffect(() => {
    if (userProfile) {
      setProfileForm({
        displayName: userProfile.displayName || '',
        phone: userProfile.phone || '',
        address: userProfile.address || '',
        handoverPreference: userProfile.handoverPreference || 'VIP Showroom Atelier'
      });
    }
  }, [userProfile]);

  useEffect(() => {
    if (!currentUser) return;

    const unsubOrders = subscribeToOrders(setOrders, currentUser.uid);
    const unsubTd = subscribeToTestDrives(setTestDrives, currentUser.uid);
    const unsubTrade = subscribeToTradeIns((list) => {
      setTradeIns(list);
      setLoading(false);
    }, currentUser.uid);
    const unsubPay = subscribeToPayments((pList) => {
      setPayments(pList);
    }, currentUser.email);

    return () => {
      unsubOrders();
      unsubTd();
      unsubTrade();
      unsubPay();
    };
  }, [currentUser]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      await updateProfileData(profileForm);
      setIsEditingProfile(false);
      setProfileSavedMsg(true);
      setTimeout(() => setProfileSavedMsg(false), 3000);
    } catch (err) {
      console.error('Error saving profile:', err);
    }
  };

  const handleCancelOrder = async (orderId) => {
    if (!window.confirm('Are you sure you want to cancel this bespoke vehicle allocation?')) return;
    try {
      await deleteOrder(orderId);
    } catch (err) {
      console.error('Error cancelling order:', err);
    }
  };

  const handleCancelTestDrive = async (tdId) => {
    if (!window.confirm('Cancel this test drive appointment?')) return;
    try {
      await deleteTestDrive(tdId);
    } catch (err) {
      console.error('Error cancelling test drive:', err);
    }
  };

  const handleDownloadCertificate = (order) => {
    const cert = `
=====================================================
          TÎVØRĄ BESPOKE ATELIER ALLOCATION
=====================================================
Allocation ID: ${order.id}
Client: ${order.userName || userProfile?.displayName || 'VIP Patron'}
Email: ${order.userEmail || userProfile?.email}
Vehicle: ${order.carName}
MSRP Allocation: $${Number(order.totalPrice || 0).toLocaleString()}
Deposit Confirmed: $${Number(order.depositPaid || 5000).toLocaleString()}
Current Status: ${order.orderStatus || 'Deposit Confirmed'}
Delivery Hub: ${order.deliveryMethod || userProfile?.address || 'Showroom VIP Atelier'}
Timestamp: ${new Date(order.createdAt || Date.now()).toUTCString()}
=====================================================
Crafted with precision. White-glove concierge guaranteed.
`;
    const blob = new Blob([cert], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Tivora_Allocation_${order.id.slice(0, 8)}.txt`;
    a.click();
  };

  const wishlistCars = allCars.filter(c => userProfile?.wishlist?.includes(c.id));

  return (
    <div className="min-h-screen bg-[#040711] text-white flex flex-col selection:bg-accent selection:text-black">
      
      {/* Top Client Portal Bar */}
      <header className="sticky top-0 z-40 bg-[#050814]/90 backdrop-blur-xl border-b border-white/10 py-4 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          
          <div className="flex items-center gap-4">
            <button
              onClick={onBackToShowroom}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-neutral/40 hover:text-white transition-colors"
              title="Return to Showroom"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <div>
              <div className="flex items-center gap-3">
                <BrandLogo size="sm" />
                <span className="px-2 py-0.5 rounded-full bg-accent/10 border border-accent/30 text-accent text-[9px] font-bold uppercase tracking-widest">
                  VIP Patron Lounge
                </span>
              </div>
              <p className="text-[10px] text-neutral/40 hidden sm:block mt-0.5">
                Welcome, {userProfile?.displayName || 'VIP Client'} • {userProfile?.email}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={onBackToShowroom}
              className="px-3.5 py-2 bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-white rounded-xl transition-colors flex items-center gap-1.5"
            >
              <Car className="w-3.5 h-3.5 text-accent" />
              <span className="hidden sm:inline">Showroom Catalog</span>
            </button>

            <button
              onClick={logout}
              className="p-2 text-neutral/40 hover:text-red-400 rounded-xl hover:bg-red-500/10 transition-colors"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>

        </div>
      </header>

      {/* Patron Summary Hero Banner */}
      <section className="bg-gradient-to-b from-[#070D1E] to-[#040711] border-b border-white/10 py-8 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-accent/20 border border-accent/40 text-accent flex items-center justify-center font-bold text-2xl shadow-[0_0_25px_rgba(212,175,55,0.2)]">
              {userProfile?.displayName?.charAt(0) || 'V'}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-2xl sm:text-3xl font-light text-white">
                  {userProfile?.displayName || 'VIP Patron'}
                </h2>
                <span className="px-2.5 py-0.5 rounded-full bg-accent/20 border border-accent/40 text-accent text-[10px] uppercase font-bold tracking-wider">
                  Patron Tier
                </span>
              </div>
              <p className="text-xs text-neutral/40 font-mono mt-1">
                {userProfile?.email} • Member ID: {currentUser?.uid?.slice(0, 12)}
              </p>
            </div>
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center text-xs">
            <div className="bg-white/5 border border-white/10 rounded-2xl p-3">
              <span className="text-[9px] text-neutral/50 uppercase block">My Allocations</span>
              <span className="text-lg font-mono font-medium text-white">{orders.length}</span>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-2xl p-3">
              <span className="text-[9px] text-neutral/50 uppercase block">Test Drives</span>
              <span className="text-lg font-mono font-medium text-white">{testDrives.length}</span>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-2xl p-3">
              <span className="text-[9px] text-neutral/50 uppercase block">Saved Fleet</span>
              <span className="text-lg font-mono font-medium text-accent">{userProfile?.wishlist?.length || 0}</span>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-2xl p-3">
              <span className="text-[9px] text-neutral/50 uppercase block">Appraisals</span>
              <span className="text-lg font-mono font-medium text-white">{tradeIns.length}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Tabs Navigation */}
      <div className="border-b border-white/10 bg-[#050814]/80 backdrop-blur-md px-4 sm:px-8 sticky top-[65px] z-30 overflow-x-auto scrollbar-none">
        <div className="max-w-7xl mx-auto flex items-center gap-2 sm:gap-6 py-2">
          
          <button
            onClick={() => setActiveTab('orders')}
            className={`px-3 py-2 rounded-xl text-xs uppercase tracking-widest font-medium transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'orders'
                ? 'bg-accent/15 border border-accent/40 text-accent font-bold'
                : 'text-neutral/50 hover:text-white hover:bg-white/5'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>My Allocations ({orders.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('payments')}
            className={`px-3 py-2 rounded-xl text-xs uppercase tracking-widest font-medium transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'payments'
                ? 'bg-[#0BA4DB]/20 border border-[#0BA4DB]/50 text-[#0BA4DB] font-bold'
                : 'text-neutral/50 hover:text-white hover:bg-white/5'
            }`}
          >
            <CreditCard className="w-3.5 h-3.5 text-[#0BA4DB]" />
            <span>Paystack Receipts ({payments.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('testDrives')}
            className={`px-3 py-2 rounded-xl text-xs uppercase tracking-widest font-medium transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'testDrives'
                ? 'bg-accent/15 border border-accent/40 text-accent font-bold'
                : 'text-neutral/50 hover:text-white hover:bg-white/5'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Test Drive Sessions ({testDrives.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('wishlist')}
            className={`px-3 py-2 rounded-xl text-xs uppercase tracking-widest font-medium transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'wishlist'
                ? 'bg-accent/15 border border-accent/40 text-accent font-bold'
                : 'text-neutral/50 hover:text-white hover:bg-white/5'
            }`}
          >
            <Heart className="w-3.5 h-3.5 text-red-400" />
            <span>Saved Garage ({userProfile?.wishlist?.length || 0})</span>
          </button>

          <button
            onClick={() => setActiveTab('tradeIns')}
            className={`px-3 py-2 rounded-xl text-xs uppercase tracking-widest font-medium transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'tradeIns'
                ? 'bg-accent/15 border border-accent/40 text-accent font-bold'
                : 'text-neutral/50 hover:text-white hover:bg-white/5'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Trade-Ins ({tradeIns.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`px-3 py-2 rounded-xl text-xs uppercase tracking-widest font-medium transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'settings'
                ? 'bg-accent/15 border border-accent/40 text-accent font-bold'
                : 'text-neutral/50 hover:text-white hover:bg-white/5'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>Profile & VIP Concierge</span>
          </button>

        </div>
      </div>

      {/* Main Content View */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-8 space-y-8">
        
        {/* ---------------- MY ALLOCATIONS & ORDERS ---------------- */}
        {activeTab === 'orders' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
              <div>
                <h3 className="text-2xl font-light text-white">Bespoke Vehicle Allocations</h3>
                <p className="text-xs text-neutral/40">Track your custom vehicle build stages, chassis assembly, and factory logistics.</p>
              </div>

              <button
                onClick={onBackToShowroom}
                className="px-4 py-2 bg-accent text-black font-bold text-xs uppercase tracking-wider rounded-xl hover:bg-white transition-all shadow-[0_0_15px_rgba(212,175,55,0.3)] flex items-center gap-1.5 self-start"
              >
                <Sparkles className="w-4 h-4" />
                <span>Configure New Vehicle</span>
              </button>
            </div>

            {orders.length === 0 ? (
              <div className="bg-[#090E1E] border border-white/10 rounded-3xl p-12 text-center space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto text-neutral/40">
                  <ShoppingBag className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-lg font-light text-white">No Active Allocations Found</h4>
                  <p className="text-xs text-neutral/40 max-w-md mx-auto mt-1">
                    Explore our flagship hypercars and grand tourers in the showroom catalog to configure your bespoke allocation.
                  </p>
                </div>
                <button
                  onClick={onBackToShowroom}
                  className="px-6 py-2.5 bg-accent text-black font-bold text-xs uppercase tracking-wider rounded-xl hover:bg-white transition-all shadow-[0_0_15px_rgba(212,175,55,0.25)]"
                >
                  Explore Fleet
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                {orders.map(order => {
                  const currentStageIdx = PRODUCTION_STAGES.indexOf(order.orderStatus || 'Deposit Confirmed');
                  const stageIndex = currentStageIdx >= 0 ? currentStageIdx : 0;

                  return (
                    <div 
                      key={order.id}
                      className="bg-[#090E1E] border border-white/10 rounded-3xl p-6 space-y-6 hover:border-accent/30 transition-all"
                    >
                      {/* Top Header */}
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-4">
                        <div className="flex items-center gap-4">
                          {order.carImage && (
                            <img
                              src={order.carImage}
                              alt={order.carName}
                              className="w-24 h-16 object-cover rounded-2xl border border-white/10"
                            />
                          )}
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="text-lg font-light text-white">{order.carName}</h4>
                              <span className="text-[10px] font-mono text-neutral/40">ID: #{order.id.slice(0, 8)}</span>
                            </div>
                            <p className="text-xs text-neutral/40 mt-0.5">
                              Reserved on {new Date(order.createdAt || Date.now()).toLocaleDateString()} • {order.deliveryMethod || 'White-Glove VIP Handover'}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <div className="text-right">
                            <span className="text-[9px] text-neutral/50 uppercase block">Total Allocation</span>
                            <span className="text-base font-mono font-light text-white">
                              ${Number(order.totalPrice || 0).toLocaleString()}
                            </span>
                            <span className="text-[10px] text-accent block">
                              Deposit: ${Number(order.depositPaid || 5000).toLocaleString()} Confirmed
                            </span>
                          </div>

                          <button
                            onClick={() => handleDownloadCertificate(order)}
                            className="p-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-white transition-colors"
                            title="Download Official Allocation Certificate"
                          >
                            <FileText className="w-4 h-4 text-accent" />
                          </button>
                        </div>
                      </div>

                      {/* Visual Production Timeline */}
                      <div>
                        <div className="flex justify-between items-center mb-3">
                          <span className="text-[10px] uppercase tracking-widest text-accent font-bold">
                            Production & Handover Lifecycle
                          </span>
                          <span className="text-xs text-white font-medium">
                            Current Stage: <span className="text-accent">{order.orderStatus || 'Deposit Confirmed'}</span>
                          </span>
                        </div>

                        <div className="grid grid-cols-5 gap-2 text-center text-[10px]">
                          {PRODUCTION_STAGES.map((stage, idx) => {
                            const isPast = idx < stageIndex;
                            const isCurrent = idx === stageIndex;
                            return (
                              <div key={stage} className="space-y-2">
                                <div className={`h-2 rounded-full transition-all ${
                                  isPast 
                                    ? 'bg-accent' 
                                    : isCurrent 
                                    ? 'bg-accent animate-pulse shadow-[0_0_10px_rgba(212,175,55,0.8)]' 
                                    : 'bg-white/10'
                                }`} />
                                <span className={`block font-medium ${
                                  isCurrent ? 'text-accent' : isPast ? 'text-white' : 'text-neutral/50'
                                }`}>
                                  {stage}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Custom Specifications Details */}
                      {order.configuration && (
                        <div className="bg-black/40 rounded-2xl p-4 border border-white/5">
                          <h5 className="text-[10px] uppercase tracking-widest text-neutral/40 font-bold mb-2">
                            Bespoke Atelier Specifications
                          </h5>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                            {Object.entries(order.configuration).map(([k, v]) => (
                              <div key={k}>
                                <span className="text-[9px] text-neutral/50 capitalize block">{k}</span>
                                <span className="text-white font-medium">{String(v)}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Paystack Escrow & Reference Info */}
                      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#0B1528]/60 border border-[#0BA4DB]/20 rounded-2xl p-3.5">
                        <div className="flex items-center gap-2 text-xs">
                          <CreditCard className="w-4 h-4 text-[#0BA4DB]" />
                          <div>
                            <span className="text-white font-medium block">
                              Paystack Escrow Status: <span className="text-emerald-400 font-semibold">{order.paymentStatus || 'Deposit Secured'}</span>
                            </span>
                            {order.paystackReference && (
                              <span className="text-[10px] text-neutral/40 font-mono">
                                Ref: {order.paystackReference}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          {onPayWithPaystack && (
                            <button
                              onClick={() => {
                                const remaining = Math.max(0, (order.totalPrice || 0) - (order.depositPaid || 0));
                                onPayWithPaystack({
                                  orderId: order.id,
                                  car: {
                                    model: order.carName,
                                    brand: 'TÎVØRĄ',
                                    price: order.totalPrice
                                  },
                                  amount: remaining > 0 ? remaining : (order.depositPaid || 2500),
                                  paymentType: remaining > 0 ? 'Allocation Balance Settlement' : 'Additional Escrow Top-Up',
                                  customConfig: order.configuration || {},
                                  customerInfo: {
                                    email: order.userEmail || currentUser?.email,
                                    name: order.userName || userProfile?.displayName
                                  }
                                });
                              }}
                              className="px-4 py-2 bg-[#0BA4DB]/20 hover:bg-[#0BA4DB]/30 border border-[#0BA4DB]/40 text-[#0BA4DB] hover:text-white rounded-xl text-xs font-semibold uppercase tracking-wider transition-all flex items-center gap-1.5"
                            >
                              <CreditCard className="w-3.5 h-3.5" />
                              <span>Pay via Paystack</span>
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center justify-between pt-2 text-xs">
                        <span className="text-[11px] text-neutral/40">
                          Questions? Direct line with VIP Concierge: +1 (800) 555-TVR8
                        </span>

                        {stageIndex === 0 && (
                          <button
                            onClick={() => handleCancelOrder(order.id)}
                            className="text-neutral/40 hover:text-red-400 text-xs transition-colors"
                          >
                            Cancel Allocation
                          </button>
                        )}
                      </div>

                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ---------------- PAYSTACK PAYMENTS & RECEIPTS TAB ---------------- */}
        {activeTab === 'payments' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-2xl font-light text-white">Paystack Escrow & Receipts</h3>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-[#0BA4DB]/20 text-[#0BA4DB] border border-[#0BA4DB]/40">
                    Live Verified
                  </span>
                </div>
                <p className="text-xs text-neutral/40 mt-1">
                  Secure cryptographic transaction records and official payment certificates powered by Paystack.
                </p>
              </div>

              {payments.length > 0 && (
                <div className="text-right">
                  <span className="text-[10px] uppercase text-neutral/50 block">Total Volume Paid</span>
                  <span className="text-lg font-mono text-accent font-light">
                    ${payments.reduce((acc, p) => acc + (Number(p.amountUsd) || Number(p.amount) || 0), 0).toLocaleString()} USD
                  </span>
                </div>
              )}
            </div>

            {payments.length === 0 ? (
              <div className="bg-[#090E1E] border border-white/10 rounded-3xl p-12 text-center space-y-4">
                <CreditCard className="w-10 h-10 text-[#0BA4DB]/60 mx-auto" />
                <h4 className="text-lg font-light text-white">No Payment Records Yet</h4>
                <p className="text-xs text-neutral/40 max-w-md mx-auto">
                  When you reserve vehicle allocations or settle finance balances through Paystack, your verified certificates and official receipts will appear here in real-time.
                </p>
                <button
                  onClick={onBackToShowroom}
                  className="px-6 py-2.5 bg-accent text-black font-bold text-xs uppercase tracking-wider rounded-xl hover:bg-white transition-all shadow-[0_0_15px_rgba(212,175,55,0.25)]"
                >
                  Explore Fleet & Reserve
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {payments.map(p => (
                  <div 
                    key={p.id} 
                    className="bg-[#090E1E] border border-white/10 hover:border-[#0BA4DB]/40 rounded-2xl p-5 space-y-4 transition-all"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] uppercase tracking-wider text-[#0BA4DB] font-bold">
                            {p.paymentType || 'Vehicle Reservation Deposit'}
                          </span>
                          <span className="px-2 py-0.5 rounded-full text-[9px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-bold uppercase">
                            {p.status || 'Success'}
                          </span>
                        </div>
                        <h4 className="text-base font-light text-white mt-1">
                          {p.carName || p.carModel || 'Bespoke Hypercar Allocation'}
                        </h4>
                      </div>

                      <div className="text-right">
                        <span className="text-base font-mono font-medium text-white block">
                          {p.currency || 'USD'} {Number(p.amount || 0).toLocaleString()}
                        </span>
                        {p.amountUsd && p.currency !== 'USD' && (
                          <span className="text-[10px] text-neutral/40 font-mono">
                            ≈ ${Number(p.amountUsd).toLocaleString()} USD
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-xs bg-black/40 p-3 rounded-xl border border-white/5">
                      <div>
                        <span className="text-[9px] text-neutral/50 uppercase block">Reference</span>
                        <span className="text-white font-mono text-[11px] truncate block" title={p.paystackReference || p.reference}>
                          {p.paystackReference || p.reference || 'REF-' + p.id.slice(0, 8)}
                        </span>
                      </div>
                      <div>
                        <span className="text-[9px] text-neutral/50 uppercase block">Channel / Gate</span>
                        <span className="text-white font-medium capitalize">
                          {p.channel || 'Card & Bank'} • Paystack
                        </span>
                      </div>
                      <div>
                        <span className="text-[9px] text-neutral/50 uppercase block">Date & Time</span>
                        <span className="text-white">
                          {new Date(p.createdAt || p.paidAt || Date.now()).toLocaleString()}
                        </span>
                      </div>
                      <div>
                        <span className="text-[9px] text-neutral/50 uppercase block">Settlement</span>
                        <span className="text-emerald-400 font-medium">Instant Verified</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-white/10 text-xs">
                      <button
                        onClick={() => {
                          const ref = p.paystackReference || p.reference || p.id;
                          navigator.clipboard?.writeText(ref);
                          setCopiedRef(p.id);
                          setTimeout(() => setCopiedRef(false), 2000);
                        }}
                        className="text-neutral/40 hover:text-white flex items-center gap-1 transition-colors text-[11px]"
                      >
                        {copiedRef === p.id ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-400" />
                            <span className="text-emerald-400">Copied Reference</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Copy Ref</span>
                          </>
                        )}
                      </button>

                      <button
                        onClick={() => setSelectedReceipt(p)}
                        className="px-3.5 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 text-white rounded-lg transition-colors flex items-center gap-1.5 text-xs"
                      >
                        <Printer className="w-3.5 h-3.5 text-accent" />
                        <span>View Digital Receipt</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ---------------- MY TEST DRIVE SESSIONS ---------------- */}
        {activeTab === 'testDrives' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
              <div>
                <h3 className="text-2xl font-light text-white">VIP Test Drive Appointments</h3>
                <p className="text-xs text-neutral/40">Your confirmed and pending closed-circuit driving experiences.</p>
              </div>

              <button
                onClick={onBackToShowroom}
                className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-white rounded-xl transition-colors"
              >
                Schedule Another Test Drive
              </button>
            </div>

            {testDrives.length === 0 ? (
              <div className="bg-[#090E1E] border border-white/10 rounded-3xl p-12 text-center space-y-3">
                <Calendar className="w-8 h-8 text-neutral/40 mx-auto" />
                <h4 className="text-lg font-light text-white">No Scheduled Test Drives</h4>
                <p className="text-xs text-neutral/40 max-w-sm mx-auto">
                  Book a private circuit or bespoke atelier test drive for any vehicle in our fleet.
                </p>
                <button
                  onClick={onBackToShowroom}
                  className="px-5 py-2 bg-accent text-black font-bold text-xs uppercase tracking-wider rounded-xl hover:bg-white transition-all shadow-[0_0_15px_rgba(212,175,55,0.25)]"
                >
                  Browse Fleet
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {testDrives.map(td => (
                  <div key={td.id} className="bg-[#090E1E] border border-white/10 rounded-2xl p-5 space-y-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-[10px] uppercase tracking-wider text-accent font-bold">Confirmed Session</span>
                        <h4 className="text-base font-light text-white mt-0.5">{td.carName}</h4>
                      </div>
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        td.status === 'Confirmed' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' :
                        'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                      }`}>
                        {td.status || 'Requested'}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-xs bg-black/30 p-3 rounded-xl">
                      <div>
                        <span className="text-[9px] text-neutral/50 uppercase block">Date & Time</span>
                        <span className="text-white font-medium">{td.date} at {td.time}</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-neutral/50 uppercase block">Location</span>
                        <span className="text-white font-medium">{td.location || 'Showroom VIP Lounge'}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-white/10 text-xs">
                      <span className="text-[11px] text-neutral/40">VIP Advisor will meet you at reception.</span>
                      <button
                        onClick={() => handleCancelTestDrive(td.id)}
                        className="text-neutral/40 hover:text-red-400 transition-colors"
                      >
                        Cancel Session
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ---------------- SAVED FLEET (WISHLIST) ---------------- */}
        {activeTab === 'wishlist' && (
          <div className="space-y-6">
            <div className="pb-4 border-b border-white/10">
              <h3 className="text-2xl font-light text-white">Saved Fleet in Garage</h3>
              <p className="text-xs text-neutral/40">Vehicles you have saved for fast configuration and test drive bookings.</p>
            </div>

            {wishlistCars.length === 0 ? (
              <div className="bg-[#090E1E] border border-white/10 rounded-3xl p-12 text-center space-y-3">
                <Heart className="w-8 h-8 text-neutral/40 mx-auto" />
                <h4 className="text-lg font-light text-white">Your Saved Garage is Empty</h4>
                <p className="text-xs text-neutral/40 max-w-sm mx-auto">
                  Click the heart icon on any vehicle in the showroom to save it here for fast access.
                </p>
                <button
                  onClick={onBackToShowroom}
                  className="px-5 py-2 bg-accent text-black font-bold text-xs uppercase tracking-wider rounded-xl hover:bg-white transition-all shadow-[0_0_15px_rgba(212,175,55,0.25)]"
                >
                  Explore Fleet
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {wishlistCars.map(car => (
                  <div key={car.id} className="bg-[#090E1E] border border-white/10 rounded-2xl overflow-hidden group flex flex-col justify-between">
                    <div>
                      <div className="relative aspect-[16/10] bg-black/40 overflow-hidden">
                        <img 
                          src={car.images?.[0] || 'https://images.unsplash.com/photo-1542282088-72c9c27ed0cd?q=80&w=2070&auto=format&fit=crop'} 
                          alt={car.model}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                        />
                        <button
                          onClick={() => toggleWishlist(car.id)}
                          className="absolute top-3 right-3 p-2 rounded-full bg-red-500 text-white"
                          title="Remove from wishlist"
                        >
                          <Heart className="w-3.5 h-3.5 fill-current" />
                        </button>
                      </div>

                      <div className="p-5">
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="text-base font-light text-white">{car.brand} {car.model}</h4>
                            <p className="text-[10px] text-neutral/40 font-mono">{car.year} • {car.fuelType}</p>
                          </div>
                          <span className="text-sm font-mono text-accent">${car.price?.toLocaleString()}</span>
                        </div>
                      </div>
                    </div>

                    <div className="p-4 bg-black/30 border-t border-white/10 flex items-center gap-2">
                      <button
                        onClick={() => onConfigureCar(car)}
                        className="flex-1 py-2 bg-accent text-black font-bold text-xs uppercase tracking-wider rounded-xl hover:bg-white transition-all shadow-[0_0_15px_rgba(212,175,55,0.25)]"
                      >
                        Configure
                      </button>
                      <button
                        onClick={() => onSelectCar(car)}
                        className="px-3 py-2 bg-white/5 hover:bg-white/10 border border-white/10 text-white rounded-xl text-xs transition-colors"
                      >
                        Details
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ---------------- TRADE-IN APPRAISALS ---------------- */}
        {activeTab === 'tradeIns' && (
          <div className="space-y-6">
            <div className="pb-4 border-b border-white/10">
              <h3 className="text-2xl font-light text-white">Vehicle Trade-In Appraisals</h3>
              <p className="text-xs text-neutral/40">Track valuations for vehicles submitted for dealership credit.</p>
            </div>

            {tradeIns.length === 0 ? (
              <div className="bg-[#090E1E] border border-white/10 rounded-3xl p-12 text-center space-y-3">
                <Layers className="w-8 h-8 text-neutral/40 mx-auto" />
                <h4 className="text-lg font-light text-white">No Trade-In Appraisals Submitted</h4>
                <p className="text-xs text-neutral/40 max-w-sm mx-auto">
                  Submit your luxury or performance vehicle for an official TÎVØRĄ trade-in valuation.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {tradeIns.map(trade => (
                  <div key={trade.id} className="bg-[#090E1E] border border-white/10 rounded-2xl p-5 space-y-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-[10px] uppercase tracking-wider text-accent font-bold">Appraisal Record</span>
                        <h4 className="text-base font-light text-white mt-0.5">{trade.year} {trade.make} {trade.model}</h4>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full bg-accent/10 border border-accent/30 text-accent text-[10px] font-bold uppercase">
                        {trade.status || 'Under Review'}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-xs bg-black/30 p-3 rounded-xl text-center">
                      <div>
                        <span className="text-[9px] text-neutral/50 uppercase block">Mileage</span>
                        <span className="text-white font-medium">{Number(trade.mileage || 0).toLocaleString()} mi</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-neutral/50 uppercase block">Estimated</span>
                        <span className="text-white font-medium">${Number(trade.estimatedValue || 0).toLocaleString()}</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-neutral/50 uppercase block">Dealer Offer</span>
                        <span className="text-accent font-mono font-bold">
                          {trade.offerAmount ? `$${Number(trade.offerAmount).toLocaleString()}` : 'Calculating...'}
                        </span>
                      </div>
                    </div>

                    {trade.notes && (
                      <div className="p-3 bg-white/5 rounded-xl text-xs text-neutral/40">
                        <span className="text-[10px] uppercase tracking-wider text-neutral/50 block mb-1">Advisor Notes:</span>
                        {trade.notes}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ---------------- PROFILE & VIP CONCIERGE SETTINGS ---------------- */}
        {activeTab === 'settings' && (
          <div className="space-y-6">
            <div className="pb-4 border-b border-white/10">
              <h3 className="text-2xl font-light text-white">VIP Profile & Concierge Preferences</h3>
              <p className="text-xs text-neutral/40">Manage your contact details, white-glove handover address, and executive preferences.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Profile Form */}
              <div className="md:col-span-2 bg-[#090E1E] border border-white/10 rounded-3xl p-6 sm:p-8 space-y-6">
                <div className="flex items-center justify-between">
                  <h4 className="text-base font-light text-white">Personal Information</h4>
                  {profileSavedMsg && (
                    <span className="text-xs text-accent font-medium flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Saved Successfully
                    </span>
                  )}
                </div>

                <form onSubmit={handleSaveProfile} className="space-y-4 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-neutral/50 mb-1">Full Legal Name</label>
                      <input
                        type="text"
                        value={profileForm.displayName}
                        onChange={e => setProfileForm({ ...profileForm, displayName: e.target.value })}
                        className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 px-3 text-white focus:border-accent outline-none font-medium"
                      />
                    </div>

                    <div>
                      <label className="block text-neutral/50 mb-1">Email Address</label>
                      <input
                        type="email"
                        disabled
                        value={currentUser?.email || ''}
                        className="w-full bg-white/5 border border-white/5 rounded-xl py-2.5 px-3 text-neutral/50 outline-none font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-neutral/50 mb-1">Direct Phone Number</label>
                      <input
                        type="text"
                        value={profileForm.phone}
                        onChange={e => setProfileForm({ ...profileForm, phone: e.target.value })}
                        placeholder="+1 (555) 000-0000"
                        className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 px-3 text-white focus:border-accent outline-none font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-neutral/50 mb-1">Preferred Handover Hub</label>
                      <select
                        value={profileForm.handoverPreference}
                        onChange={e => setProfileForm({ ...profileForm, handoverPreference: e.target.value })}
                        className="w-full bg-[#050811] border border-white/10 rounded-xl py-2.5 px-3 text-white focus:border-accent outline-none"
                      >
                        <option value="VIP Showroom Atelier">VIP Showroom Atelier</option>
                        <option value="Private Residence Delivery">Private Residence Delivery</option>
                        <option value="Executive Private Airfield">Executive Private Airfield</option>
                        <option value="Closed Circuit Track Day">Closed Circuit Track Day</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-neutral/50 mb-1">White-Glove Delivery Address</label>
                    <textarea
                      rows={2}
                      value={profileForm.address}
                      onChange={e => setProfileForm({ ...profileForm, address: e.target.value })}
                      placeholder="e.g. 100 Ocean Avenue, Beverly Hills, CA"
                      className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white focus:border-accent outline-none"
                    />
                  </div>

                  <div className="pt-2 flex justify-end">
                    <button
                      type="submit"
                      className="px-6 py-2.5 bg-accent text-black font-bold uppercase tracking-wider rounded-xl hover:bg-white transition-all shadow-[0_0_15px_rgba(212,175,55,0.25)] flex items-center gap-1.5"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>Save Profile</span>
                    </button>
                  </div>
                </form>
              </div>

              {/* VIP Concierge Desk */}
              <div className="bg-[#090E1E] border border-white/10 rounded-3xl p-6 space-y-4 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] uppercase tracking-widest text-accent font-bold">24/7 Dedicated Concierge</span>
                  <h4 className="text-base font-light text-white mt-1">Direct Advisor Desk</h4>
                  <p className="text-xs text-neutral/40 mt-2 leading-relaxed">
                    Your assigned bespoke advisor oversees all factory allocations, custom paint sampling, and transport arrangements.
                  </p>
                </div>

                <div className="space-y-3 text-xs bg-black/40 p-4 rounded-2xl border border-white/5">
                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-accent" />
                    <span className="font-mono text-white">+1 (800) 555-TIVORA</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-accent" />
                    <span className="text-neutral/40">Geneva & Los Angeles Ateliers</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Shield className="w-3.5 h-3.5 text-accent" />
                    <span className="text-neutral/40">5-Year Bespoke Warranty Included</span>
                  </div>
                </div>

                <button
                  onClick={logout}
                  className="w-full py-2 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 rounded-xl text-xs text-red-400 transition-colors flex items-center justify-center gap-2"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out of Lounge</span>
                </button>
              </div>

            </div>
          </div>
        )}

      </main>

      {/* VIP Paystack Digital Receipt Modal */}
      <AnimatePresence>
        {selectedReceipt && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-[#090E1E] border border-[#0BA4DB]/40 rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-6 shadow-[0_0_60px_rgba(11,164,219,0.25)] relative overflow-hidden"
            >
              <div className="flex justify-between items-start border-b border-white/10 pb-4">
                <div>
                  <span className="text-[10px] uppercase tracking-[0.3em] text-[#0BA4DB] font-bold">
                    Official Escrow Receipt
                  </span>
                  <h3 className="text-xl font-light text-white mt-1">Payment Verification</h3>
                </div>
                <button
                  onClick={() => setSelectedReceipt(null)}
                  className="p-2 rounded-full text-neutral/40 hover:text-white hover:bg-white/5 transition-colors"
                >
                  ✕
                </button>
              </div>

              <div className="bg-black/50 border border-white/10 rounded-2xl p-5 space-y-3 font-mono text-xs">
                <div className="flex justify-between">
                  <span className="text-neutral/40">Item / Allocation</span>
                  <span className="text-white font-sans font-medium">{selectedReceipt.carName || selectedReceipt.carModel || 'Bespoke Hypercar'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral/40">Payment Type</span>
                  <span className="text-white font-sans">{selectedReceipt.paymentType || 'Deposit Escrow'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral/40">Amount Paid</span>
                  <span className="text-accent font-bold text-sm">
                    {selectedReceipt.currency || 'USD'} {Number(selectedReceipt.amount || 0).toLocaleString()}
                  </span>
                </div>
                {selectedReceipt.amountUsd && selectedReceipt.currency !== 'USD' && (
                  <div className="flex justify-between text-[11px]">
                    <span className="text-neutral/50">USD Equivalent</span>
                    <span className="text-neutral/30">${Number(selectedReceipt.amountUsd).toLocaleString()} USD</span>
                  </div>
                )}
                <div className="border-t border-white/10 pt-2 flex justify-between">
                  <span className="text-neutral/40">Paystack Reference</span>
                  <span className="text-emerald-400 select-all">{selectedReceipt.paystackReference || selectedReceipt.reference || selectedReceipt.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral/40">Timestamp</span>
                  <span className="text-neutral/30">{new Date(selectedReceipt.createdAt || selectedReceipt.paidAt || Date.now()).toUTCString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral/40">Processor</span>
                  <span className="text-white">Paystack Direct Gateway (Test Verified)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral/40">Status</span>
                  <span className="text-emerald-400 uppercase font-bold">100% Verified & Locked</span>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => window.print()}
                  className="flex-1 py-3 bg-white/5 hover:bg-white/10 border border-white/10 text-white rounded-xl text-xs font-semibold uppercase tracking-wider transition-all flex items-center justify-center gap-2"
                >
                  <Printer className="w-4 h-4 text-accent" />
                  <span>Print Receipt</span>
                </button>
                <button
                  onClick={() => setSelectedReceipt(null)}
                  className="flex-1 py-3 bg-[#0BA4DB] hover:bg-[#0BA4DB]/80 text-black font-bold rounded-xl text-xs uppercase tracking-wider transition-all shadow-[0_0_15px_rgba(11,164,219,0.3)]"
                >
                  Done
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
