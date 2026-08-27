import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, User, ShoppingBag, Calendar, Heart, Shield, 
  ExternalLink, Clock, CheckCircle2, ChevronRight, LogOut 
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { db } from '../firebase';
import { collection, query, where, onSnapshot, getDocs } from 'firebase/firestore';

export default function CustomerDashboardModal({
  isOpen,
  onClose,
  allCars = [],
  onSelectCar
}) {
  const { currentUser, userProfile, logout, switchRole } = useAuth();
  const [activeTab, setActiveTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [testDrives, setTestDrives] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentUser || !isOpen) return;

    // Load orders
    const ordersCol = collection(db, 'orders');
    const unsubOrders = onSnapshot(ordersCol, (snapshot) => {
      const list = [];
      snapshot.forEach(doc => {
        const data = doc.data();
        if (data.userId === currentUser.uid || data.userEmail === currentUser.email) {
          list.push({ id: doc.id, ...data });
        }
      });
      setOrders(list);
    });

    // Load test drives
    const tdCol = collection(db, 'testDrives');
    const unsubTd = onSnapshot(tdCol, (snapshot) => {
      const list = [];
      snapshot.forEach(doc => {
        const data = doc.data();
        if (data.userId === currentUser.uid || data.userEmail === currentUser.email) {
          list.push({ id: doc.id, ...data });
        }
      });
      setTestDrives(list);
      setLoading(false);
    });

    return () => {
      unsubOrders();
      unsubTd();
    };
  }, [currentUser, isOpen]);

  if (!isOpen) return null;

  const wishlistCars = allCars.filter(c => userProfile?.wishlist?.includes(c.id));

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/90 backdrop-blur-xl"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 20 }}
          className="relative w-full max-w-4xl bg-[#090D1A] border border-white/15 rounded-3xl shadow-[0_0_80px_rgba(0,0,0,0.85)] overflow-hidden z-10 my-6 max-h-[90vh] flex flex-col"
        >
          {/* Header */}
          <div className="p-6 sm:p-8 bg-white/[0.02] border-b border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-accent/20 border border-accent/40 text-accent flex items-center justify-center font-bold text-xl">
                {userProfile?.displayName?.charAt(0) || 'U'}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-xl font-light text-white">{userProfile?.displayName || 'VIP Patron'}</h3>
                  <span className="px-2.5 py-0.5 rounded-full bg-accent/10 border border-accent/30 text-accent text-[10px] uppercase tracking-wider font-bold">
                    {userProfile?.role || 'Patron'}
                  </span>
                </div>
                <p className="text-xs text-neutral/40 font-mono mt-0.5">{userProfile?.email}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {userProfile?.role === 'admin' ? (
                <button
                  onClick={() => switchRole('customer')}
                  className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-neutral/70 text-xs"
                >
                  View as Client
                </button>
              ) : (
                <button
                  onClick={() => switchRole('admin')}
                  className="px-3 py-1.5 rounded-xl bg-accent/20 border border-accent/40 text-accent text-xs font-semibold"
                >
                  Switch to Admin
                </button>
              )}
              <button
                onClick={onClose}
                className="p-2 rounded-full text-neutral/40 hover:text-white hover:bg-white/5 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="px-6 sm:px-8 border-b border-white/10 flex gap-6 text-xs uppercase tracking-widest bg-black/40">
            <button
              onClick={() => setActiveTab('orders')}
              className={`py-3.5 border-b-2 font-medium transition-colors flex items-center gap-2 ${
                activeTab === 'orders' ? 'border-accent text-accent font-bold' : 'border-transparent text-neutral/50 hover:text-white'
              }`}
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Allocations & Orders ({orders.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('testDrives')}
              className={`py-3.5 border-b-2 font-medium transition-colors flex items-center gap-2 ${
                activeTab === 'testDrives' ? 'border-accent text-accent font-bold' : 'border-transparent text-neutral/50 hover:text-white'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Test Drives ({testDrives.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('wishlist')}
              className={`py-3.5 border-b-2 font-medium transition-colors flex items-center gap-2 ${
                activeTab === 'wishlist' ? 'border-accent text-accent font-bold' : 'border-transparent text-neutral/50 hover:text-white'
              }`}
            >
              <Heart className="w-3.5 h-3.5" />
              <span>Saved Vehicles ({wishlistCars.length})</span>
            </button>
          </div>

          {/* Tab Content */}
          <div className="p-6 sm:p-8 overflow-y-auto flex-1 space-y-4">
            {/* Orders Tab */}
            {activeTab === 'orders' && (
              <div>
                {orders.length === 0 ? (
                  <div className="text-center py-12 bg-white/5 border border-white/10 rounded-2xl">
                    <ShoppingBag className="w-8 h-8 text-neutral/40 mx-auto mb-2" />
                    <p className="text-xs text-neutral/40">No active vehicle reservations yet.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {orders.map(order => (
                      <div
                        key={order.id}
                        className="p-4 bg-white/5 border border-white/10 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-accent/40 transition-colors"
                      >
                        <div className="flex items-center gap-4">
                          <img
                            src={order.carImage || 'https://images.unsplash.com/photo-1542282088-72c9c27ed0cd?q=80&w=2070&auto=format&fit=crop'}
                            alt={order.carName}
                            className="w-16 h-12 object-cover rounded-xl border border-white/10"
                          />
                          <div>
                            <h4 className="text-sm font-medium text-white">{order.carName}</h4>
                            <p className="text-[10px] text-neutral/40 uppercase tracking-widest mt-0.5">
                              Allocation #{order.id.slice(0, 8).toUpperCase()} • {order.deliveryMethod}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between sm:justify-end gap-6 text-xs">
                          <div className="text-right">
                            <span className="text-accent font-bold">${order.totalPrice?.toLocaleString()} USD</span>
                            <span className="text-[10px] text-neutral/40 block">Deposit: ${order.depositPaid?.toLocaleString()}</span>
                          </div>
                          <span className="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[10px] font-bold uppercase">
                            {order.orderStatus}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Test Drives Tab */}
            {activeTab === 'testDrives' && (
              <div>
                {testDrives.length === 0 ? (
                  <div className="text-center py-12 bg-white/5 border border-white/10 rounded-2xl">
                    <Calendar className="w-8 h-8 text-neutral/40 mx-auto mb-2" />
                    <p className="text-xs text-neutral/40">No test drives scheduled.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {testDrives.map(td => (
                      <div
                        key={td.id}
                        className="p-4 bg-white/5 border border-white/10 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div>
                          <h4 className="text-sm font-medium text-white">{td.carName}</h4>
                          <p className="text-[10px] text-neutral/40 mt-0.5">{td.location}</p>
                        </div>
                        <div className="flex items-center justify-between sm:justify-end gap-4 text-xs">
                          <span className="text-white font-mono">{td.date} @ {td.time}</span>
                          <span className="px-2.5 py-0.5 rounded-full bg-accent/10 border border-accent/30 text-accent text-[10px] font-bold">
                            {td.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Wishlist Tab */}
            {activeTab === 'wishlist' && (
              <div>
                {wishlistCars.length === 0 ? (
                  <div className="text-center py-12 bg-white/5 border border-white/10 rounded-2xl">
                    <Heart className="w-8 h-8 text-neutral/40 mx-auto mb-2" />
                    <p className="text-xs text-neutral/40">No vehicles saved in your wishlist.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {wishlistCars.map(car => (
                      <div
                        key={car.id}
                        onClick={() => {
                          onClose();
                          onSelectCar(car);
                        }}
                        className="p-3 bg-white/5 border border-white/10 rounded-2xl flex items-center gap-3 cursor-pointer hover:border-accent transition-all"
                      >
                        <img
                          src={car.images?.[0]}
                          alt={car.model}
                          className="w-16 h-12 object-cover rounded-xl"
                        />
                        <div className="flex-1">
                          <h4 className="text-xs font-semibold text-white">{car.brand} {car.model}</h4>
                          <p className="text-xs text-accent font-medium mt-0.5">${car.price?.toLocaleString()}</p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-neutral/40" />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Footer Action */}
          <div className="p-4 bg-black/40 border-t border-white/10 flex justify-between items-center text-xs">
            <button
              onClick={logout}
              className="text-red-400 hover:text-red-300 flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>

            <button
              onClick={onClose}
              className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-white"
            >
              Close
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
