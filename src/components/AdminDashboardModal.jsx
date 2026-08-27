import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, Plus, Trash2, Edit3, CheckCircle2, RotateCcw, 
  DollarSign, Package, Calendar, Users, Activity 
} from 'lucide-react';
import { db, resetCarsDatabase } from '../firebase';
import { 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  onSnapshot 
} from 'firebase/firestore';

export default function AdminDashboardModal({
  isOpen,
  onClose,
  allCars = []
}) {
  const [activeTab, setActiveTab] = useState('inventory');
  const [orders, setOrders] = useState([]);
  const [testDrives, setTestDrives] = useState([]);
  const [tradeIns, setTradeIns] = useState([]);
  const [isAddingCar, setIsAddingCar] = useState(false);
  const [editingCar, setEditingCar] = useState(null);

  // New/Edit Car State
  const [formData, setFormData] = useState({
    brand: '',
    model: '',
    year: 2025,
    price: 150000,
    category: 'Electric Hypercar',
    acceleration: '2.4s 0-60',
    horsepower: '1000 hp',
    range: '400 mi',
    topSpeed: '200 mph',
    transmission: 'Direct Drive',
    fuelType: 'Electric',
    availability: 'Available',
    featured: true,
    description: '',
    images: ['https://images.unsplash.com/photo-1542282088-72c9c27ed0cd?q=80&w=2070&auto=format&fit=crop']
  });

  useEffect(() => {
    if (!isOpen) return;

    const unsubOrders = onSnapshot(collection(db, 'orders'), snap => {
      setOrders(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });

    const unsubTd = onSnapshot(collection(db, 'testDrives'), snap => {
      setTestDrives(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });

    const unsubTi = onSnapshot(collection(db, 'tradeIns'), snap => {
      setTradeIns(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });

    return () => {
      unsubOrders();
      unsubTd();
      unsubTi();
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSaveCar = async (e) => {
    e.preventDefault();
    try {
      if (editingCar) {
        await updateDoc(doc(db, 'cars', editingCar.id), {
          ...formData,
          price: Number(formData.price),
          year: Number(formData.year)
        });
      } else {
        await addDoc(collection(db, 'cars'), {
          ...formData,
          price: Number(formData.price),
          year: Number(formData.year),
          createdAt: Date.now()
        });
      }
      setIsAddingCar(false);
      setEditingCar(null);
    } catch (err) {
      console.error('Failed to save car in Firestore:', err);
    }
  };

  const handleDeleteCar = async (carId) => {
    if (!confirm('Are you sure you want to remove this vehicle?')) return;
    try {
      await deleteDoc(doc(db, 'cars', carId));
    } catch (err) {
      console.error('Failed to delete car:', err);
    }
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      await updateDoc(doc(db, 'orders', orderId), { orderStatus: newStatus });
    } catch (err) {
      console.error('Failed to update order:', err);
    }
  };

  const updateTdStatus = async (tdId, newStatus) => {
    try {
      await updateDoc(doc(db, 'testDrives', tdId), { status: newStatus });
    } catch (err) {
      console.error('Failed to update test drive:', err);
    }
  };

  const totalRevenue = orders.reduce((sum, o) => sum + (o.depositPaid || 0), 0);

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
          className="relative w-full max-w-5xl bg-[#090D1A] border border-white/15 rounded-3xl shadow-[0_0_80px_rgba(0,0,0,0.85)] overflow-hidden z-10 my-6 max-h-[92vh] flex flex-col"
        >
          {/* Header */}
          <div className="p-6 bg-white/[0.02] border-b border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-[10px] uppercase tracking-[0.3em] text-accent font-bold">
                Executive Control
              </span>
              <span className="text-white/40">•</span>
              <h3 className="text-lg font-light text-white">Fleet & Operations</h3>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={resetCarsDatabase}
                title="Reset database to seed fleet"
                className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-neutral/40 hover:text-white flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Fleet</span>
              </button>

              <button
                onClick={onClose}
                className="p-2 rounded-full text-neutral/40 hover:text-white hover:bg-white/5 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-4 gap-2 px-6 py-3 bg-black/40 border-b border-white/10 text-center text-xs">
            <div>
              <span className="text-[9px] text-neutral/50 uppercase tracking-widest block">Vehicles</span>
              <span className="text-base font-light text-white">{allCars.length}</span>
            </div>
            <div>
              <span className="text-[9px] text-neutral/50 uppercase tracking-widest block">Reservations</span>
              <span className="text-base font-light text-white">{orders.length}</span>
            </div>
            <div>
              <span className="text-[9px] text-neutral/50 uppercase tracking-widest block">Test Drives</span>
              <span className="text-base font-light text-white">{testDrives.length}</span>
            </div>
            <div>
              <span className="text-[9px] text-neutral/50 uppercase tracking-widest block">Deposits Secured</span>
              <span className="text-base font-light text-accent">${totalRevenue.toLocaleString()}</span>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="px-6 border-b border-white/10 flex gap-6 text-xs uppercase tracking-widest bg-white/[0.01]">
            <button
              onClick={() => setActiveTab('inventory')}
              className={`py-3.5 border-b-2 font-medium transition-colors ${
                activeTab === 'inventory' ? 'border-accent text-accent font-bold' : 'border-transparent text-neutral/50 hover:text-white'
              }`}
            >
              Inventory ({allCars.length})
            </button>

            <button
              onClick={() => setActiveTab('orders')}
              className={`py-3.5 border-b-2 font-medium transition-colors ${
                activeTab === 'orders' ? 'border-accent text-accent font-bold' : 'border-transparent text-neutral/50 hover:text-white'
              }`}
            >
              Orders ({orders.length})
            </button>

            <button
              onClick={() => setActiveTab('testDrives')}
              className={`py-3.5 border-b-2 font-medium transition-colors ${
                activeTab === 'testDrives' ? 'border-accent text-accent font-bold' : 'border-transparent text-neutral/50 hover:text-white'
              }`}
            >
              Test Drives ({testDrives.length})
            </button>

            <button
              onClick={() => setActiveTab('tradeIns')}
              className={`py-3.5 border-b-2 font-medium transition-colors ${
                activeTab === 'tradeIns' ? 'border-accent text-accent font-bold' : 'border-transparent text-neutral/50 hover:text-white'
              }`}
            >
              Appraisals ({tradeIns.length})
            </button>
          </div>

          {/* Tab Content */}
          <div className="p-6 overflow-y-auto flex-1 space-y-4">
            
            {/* Inventory Tab */}
            {activeTab === 'inventory' && (
              <div>
                <div className="flex justify-between items-center mb-4">
                  <h4 className="text-sm font-medium text-white">Catalog Management</h4>
                  <button
                    onClick={() => {
                      setEditingCar(null);
                      setFormData({
                        brand: '',
                        model: '',
                        year: 2025,
                        price: 150000,
                        category: 'Electric Hypercar',
                        acceleration: '2.4s 0-60',
                        horsepower: '1000 hp',
                        range: '400 mi',
                        topSpeed: '200 mph',
                        transmission: 'Direct Drive',
                        fuelType: 'Electric',
                        availability: 'Available',
                        featured: true,
                        description: '',
                        images: ['https://images.unsplash.com/photo-1542282088-72c9c27ed0cd?q=80&w=2070&auto=format&fit=crop']
                      });
                      setIsAddingCar(true);
                    }}
                    className="px-3 py-1.5 bg-accent text-black font-bold text-xs uppercase tracking-wider rounded-xl hover:bg-white transition-all flex items-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Model</span>
                  </button>
                </div>

                {/* Car List Table */}
                <div className="space-y-2">
                  {allCars.map(car => (
                    <div
                      key={car.id}
                      className="p-3 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={car.images?.[0]}
                          alt={car.model}
                          className="w-14 h-10 object-cover rounded-xl"
                        />
                        <div>
                          <h5 className="text-xs font-semibold text-white">{car.brand} {car.model}</h5>
                          <p className="text-[10px] text-neutral/40">{car.category} • ${car.price?.toLocaleString()}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setEditingCar(car);
                            setFormData(car);
                            setIsAddingCar(true);
                          }}
                          className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/70 hover:text-white"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteCar(car.id)}
                          className="p-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Orders Tab */}
            {activeTab === 'orders' && (
              <div className="space-y-3">
                {orders.length === 0 ? (
                  <p className="text-center py-8 text-xs text-neutral/40">No orders recorded.</p>
                ) : (
                  orders.map(order => (
                    <div key={order.id} className="p-4 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-between gap-4 text-xs">
                      <div>
                        <h5 className="font-semibold text-white">{order.carName}</h5>
                        <p className="text-neutral/40">{order.userName} ({order.userEmail}) • Deposit: ${order.depositPaid?.toLocaleString()}</p>
                      </div>
                      <select
                        value={order.orderStatus}
                        onChange={e => updateOrderStatus(order.id, e.target.value)}
                        className="bg-black/80 border border-white/10 rounded-xl px-2.5 py-1 text-xs text-accent"
                      >
                        <option value="Pending">Pending</option>
                        <option value="Confirmed">Confirmed</option>
                        <option value="In Production">In Production</option>
                        <option value="Ready for Delivery">Ready for Delivery</option>
                        <option value="Delivered">Delivered</option>
                      </select>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* Test Drives Tab */}
            {activeTab === 'testDrives' && (
              <div className="space-y-3">
                {testDrives.length === 0 ? (
                  <p className="text-center py-8 text-xs text-neutral/40">No appointments booked.</p>
                ) : (
                  testDrives.map(td => (
                    <div key={td.id} className="p-4 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-between gap-4 text-xs">
                      <div>
                        <h5 className="font-semibold text-white">{td.carName}</h5>
                        <p className="text-neutral/40">{td.userName} • {td.date} @ {td.time}</p>
                      </div>
                      <select
                        value={td.status}
                        onChange={e => updateTdStatus(td.id, e.target.value)}
                        className="bg-black/80 border border-white/10 rounded-xl px-2.5 py-1 text-xs text-accent"
                      >
                        <option value="Pending">Pending</option>
                        <option value="Approved">Approved</option>
                        <option value="Completed">Completed</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* Appraisals Tab */}
            {activeTab === 'tradeIns' && (
              <div className="space-y-3">
                {tradeIns.length === 0 ? (
                  <p className="text-center py-8 text-xs text-neutral/40">No appraisals submitted.</p>
                ) : (
                  tradeIns.map(ti => (
                    <div key={ti.id} className="p-4 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-between gap-4 text-xs">
                      <div>
                        <h5 className="font-semibold text-white">{ti.year} {ti.make} {ti.model}</h5>
                        <p className="text-neutral/40">{ti.userName} • {ti.condition} • {ti.mileage?.toLocaleString()} mi</p>
                      </div>
                      <span className="text-accent font-bold">${ti.estimatedValue?.toLocaleString()}</span>
                    </div>
                  ))
                )}
              </div>
            )}

          </div>
        </motion.div>
      </div>

      {/* Add / Edit Car Modal */}
      {isAddingCar && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/90">
          <div className="bg-[#090D1A] border border-white/15 rounded-3xl p-6 max-w-lg w-full space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center">
              <h4 className="text-sm font-semibold text-white">{editingCar ? 'Edit Vehicle' : 'Add Vehicle'}</h4>
              <button onClick={() => setIsAddingCar(false)} className="text-neutral/40 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveCar} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-neutral/50 mb-1">Brand</label>
                  <input
                    type="text"
                    required
                    value={formData.brand}
                    onChange={e => setFormData({ ...formData, brand: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-xl p-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-neutral/50 mb-1">Model</label>
                  <input
                    type="text"
                    required
                    value={formData.model}
                    onChange={e => setFormData({ ...formData, model: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-xl p-2 text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-neutral/50 mb-1">Price ($ USD)</label>
                  <input
                    type="number"
                    required
                    value={formData.price}
                    onChange={e => setFormData({ ...formData, price: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-xl p-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-neutral/50 mb-1">Category</label>
                  <input
                    type="text"
                    required
                    value={formData.category}
                    onChange={e => setFormData({ ...formData, category: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-xl p-2 text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-neutral/50 mb-1">0-60</label>
                  <input
                    type="text"
                    value={formData.acceleration}
                    onChange={e => setFormData({ ...formData, acceleration: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-xl p-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-neutral/50 mb-1">Horsepower</label>
                  <input
                    type="text"
                    value={formData.horsepower}
                    onChange={e => setFormData({ ...formData, horsepower: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-xl p-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-neutral/50 mb-1">Range</label>
                  <input
                    type="text"
                    value={formData.range}
                    onChange={e => setFormData({ ...formData, range: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-xl p-2 text-white"
                  />
                </div>
              </div>

              {/* Images Gallery */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-neutral/50">Vehicle Images ({formData.images?.length || 0})</label>
                  {formData.images?.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, images: [] })}
                      className="text-[10px] text-red-400 hover:underline"
                    >
                      Clear all photos
                    </button>
                  )}
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    id="adminModalImgInput"
                    placeholder="Paste image URL (https://...)"
                    className="flex-1 bg-white/5 border border-white/10 rounded-xl p-2 text-white text-xs"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        const val = e.target.value.trim();
                        if (val) {
                          setFormData({ ...formData, images: [...(formData.images || []), val] });
                          e.target.value = '';
                        }
                      }
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const input = document.getElementById('adminModalImgInput');
                      if (input && input.value.trim()) {
                        setFormData({ ...formData, images: [...(formData.images || []), input.value.trim()] });
                        input.value = '';
                      }
                    }}
                    className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-medium"
                  >
                    Add
                  </button>
                </div>

                {/* Thumbnails with delete button */}
                {formData.images && formData.images.length > 0 && (
                  <div className="grid grid-cols-3 gap-2 pt-1">
                    {formData.images.map((img, i) => (
                      <div key={i} className="relative aspect-video rounded-lg overflow-hidden border border-white/10 group bg-black/40">
                        <img src={img} alt={`Preview ${i}`} className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setFormData({
                            ...formData,
                            images: formData.images.filter((_, idx) => idx !== i)
                          })}
                          title="Delete photo"
                          className="absolute top-1 right-1 p-1 bg-red-600 text-white rounded-full hover:scale-110 transition-transform shadow"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 pt-2">
                {editingCar && (
                  <button
                    type="button"
                    onClick={() => {
                      handleDeleteCar(editingCar.id);
                      setIsAddingCar(false);
                    }}
                    className="px-4 py-3 bg-red-500/10 hover:bg-red-500/20 text-red-400 font-bold uppercase tracking-wider rounded-xl text-xs flex items-center gap-1.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                )}
                <button
                  type="submit"
                  className="flex-1 py-3 bg-accent text-black font-bold uppercase tracking-wider rounded-xl hover:bg-white transition-all shadow-[0_0_15px_rgba(212,175,55,0.3)] text-xs"
                >
                  {editingCar ? 'Update Vehicle' : 'Save Vehicle'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
}
