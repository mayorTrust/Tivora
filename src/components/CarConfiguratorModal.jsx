import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, Check, Sparkles, Shield, ArrowRight, 
  ChevronLeft, CreditCard, Lock, CheckCircle2, RefreshCw 
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { db } from '../firebase';
import { collection, addDoc } from 'firebase/firestore';

export default function CarConfiguratorModal({
  car,
  isOpen,
  onClose,
  onOrderSuccess,
  onPayWithPaystack
}) {
  const { currentUser, userProfile } = useAuth();
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [orderComplete, setOrderComplete] = useState(null);

  // Configuration options
  const [selectedTrim, setSelectedTrim] = useState('Dynamic');
  const [selectedColor, setSelectedColor] = useState('Midnight Slate');
  const [selectedWheels, setSelectedWheels] = useState('21" Carbon Forged');
  const [selectedInterior, setSelectedInterior] = useState('Alcantara & Carbon');
  const [selectedTech, setSelectedTech] = useState(['Autopilot Track Pack']);

  // Delivery & Payment
  const [deliveryMethod, setDeliveryMethod] = useState('Showroom VIP Handover');
  const [deliveryAddress, setDeliveryAddress] = useState(userProfile?.address || 'Showroom Gothenburg');
  const [name, setName] = useState(userProfile?.displayName || '');
  const [email, setEmail] = useState(userProfile?.email || '');
  const [phone, setPhone] = useState(userProfile?.phone || '+1 (555) 019-2831');
  const [depositAmount, setDepositAmount] = useState(2500);

  if (!isOpen || !car) return null;

  // Option costs
  const trimPrices = { 'Pure': 0, 'Dynamic': 8500, 'Atelier Carbon': 18000 };
  const colorPrices = { 'Midnight Slate': 0, 'Champagne Gold': 2500, 'Nordic White': 1800, 'Viper Black': 2000 };
  const wheelPrices = { '20" Aero Alloy': 0, '21" Carbon Forged': 4500, '22" Diamond Cut': 6000 };
  const interiorPrices = { 'Alcantara & Carbon': 0, 'Nappa Leather Ivory': 3500, 'Cognac Saddle Stitch': 4200 };
  const techOptions = [
    { id: 'Autopilot Track Pack', name: 'Autopilot & Track Telemetry', price: 6000 },
    { id: 'Bespoke Audio', name: 'Bowers & Wilkins 3D Sound', price: 4200 },
    { id: 'Carbon Ceramic Brakes', name: 'Carbon Ceramic Braking System', price: 8500 }
  ];

  const basePrice = car.price || 150000;
  const trimPrice = trimPrices[selectedTrim] || 0;
  const colorPrice = colorPrices[selectedColor] || 0;
  const wheelsPrice = wheelPrices[selectedWheels] || 0;
  const interiorPrice = interiorPrices[selectedInterior] || 0;
  const techPrice = selectedTech.reduce((sum, id) => {
    const opt = techOptions.find(t => t.id === id);
    return sum + (opt?.price || 0);
  }, 0);

  const totalPrice = basePrice + trimPrice + colorPrice + wheelsPrice + interiorPrice + techPrice;

  const toggleTech = (id) => {
    if (selectedTech.includes(id)) {
      setSelectedTech(selectedTech.filter(item => item !== id));
    } else {
      setSelectedTech([...selectedTech, id]);
    }
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const orderData = {
        userId: currentUser?.uid || 'guest-patron',
        userEmail: email || userProfile?.email || 'patron@tivora.luxury',
        userName: name || userProfile?.displayName || 'VIP Client',
        userPhone: phone,
        deliveryAddress,
        deliveryMethod,
        carId: car.id,
        carName: `${car.brand} ${car.model}`,
        carImage: car.images?.[0] || 'https://images.unsplash.com/photo-1542282088-72c9c27ed0cd?q=80&w=2070&auto=format&fit=crop',
        customConfig: {
          trim: selectedTrim,
          trimPrice,
          exteriorColor: { name: selectedColor, price: colorPrice },
          wheels: { name: selectedWheels, price: wheelsPrice },
          interior: { name: selectedInterior, price: interiorPrice },
          techPackages: selectedTech,
          basePrice,
          totalPrice
        },
        totalPrice,
        depositPaid: depositAmount,
        paymentType: 'Deposit',
        paymentStatus: 'Paid',
        orderStatus: 'Confirmed',
        createdAt: Date.now()
      };

      const docRef = await addDoc(collection(db, 'orders'), orderData);
      setOrderComplete({ id: docRef.id, ...orderData });
    } catch (err) {
      console.error('Failed to create order in Firestore:', err);
      // Fallback local display
      setOrderComplete({
        id: 'ORD-' + Math.floor(100000 + Math.random() * 900000),
        carName: `${car.brand} ${car.model}`,
        totalPrice,
        depositPaid: depositAmount,
        deliveryMethod,
        orderStatus: 'Confirmed'
      });
    } finally {
      setSubmitting(false);
    }
  };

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
          className="relative w-full max-w-4xl bg-[#090D1A] border border-white/15 rounded-3xl shadow-[0_0_80px_rgba(0,0,0,0.85)] overflow-hidden z-10 my-6 max-h-[92vh] flex flex-col"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-white/[0.02]">
            <div className="flex items-center gap-3">
              <span className="text-[10px] uppercase tracking-[0.3em] text-accent font-bold">
                Bespoke Atelier
              </span>
              <span className="text-white/40">•</span>
              <h3 className="text-base font-light text-white">{car.brand} {car.model}</h3>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-full text-neutral/40 hover:text-white hover:bg-white/5 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Stepper Header */}
          {!orderComplete && (
            <div className="px-6 py-3 bg-black/40 border-b border-white/10 flex items-center justify-between text-xs">
              <div className="flex items-center gap-6">
                {[
                  { num: 1, label: 'Trim & Power' },
                  { num: 2, label: 'Exterior & Wheels' },
                  { num: 3, label: 'Cabin & Tech' },
                  { num: 4, label: 'Reserve Allocation' }
                ].map(s => (
                  <button
                    key={s.num}
                    onClick={() => setStep(s.num)}
                    className={`flex items-center gap-1.5 transition-colors ${
                      step === s.num ? 'text-accent font-semibold' : step > s.num ? 'text-white' : 'text-neutral/40'
                    }`}
                  >
                    <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                      step === s.num ? 'bg-accent text-black' : step > s.num ? 'bg-white/20 text-white' : 'bg-white/5 text-neutral/40'
                    }`}>
                      {s.num}
                    </span>
                    <span className="hidden sm:inline">{s.label}</span>
                  </button>
                ))}
              </div>

              <div className="text-right">
                <span className="text-[10px] uppercase tracking-widest text-neutral/40 block">Configured Price</span>
                <span className="text-sm font-light text-accent font-mono">${totalPrice.toLocaleString()}</span>
              </div>
            </div>
          )}

          {/* Content Body */}
          <div className="p-6 sm:p-8 overflow-y-auto flex-1">
            {orderComplete ? (
              /* Success View */
              <div className="text-center py-8 space-y-6">
                <div className="w-16 h-16 rounded-full bg-accent/10 border border-accent flex items-center justify-center mx-auto text-accent">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <div>
                  <span className="text-xs uppercase tracking-[0.3em] text-accent font-bold">Allocation Confirmed</span>
                  <h3 className="text-2xl font-light text-white mt-1">Vehicle Reserved</h3>
                  <p className="text-xs text-neutral/40 mt-1">
                    Allocation #{orderComplete.id.slice(0, 8).toUpperCase()} for {orderComplete.carName}.
                  </p>
                </div>

                <div className="p-4 bg-white/5 border border-white/10 rounded-2xl max-w-md mx-auto text-left space-y-2 text-xs">
                  <div className="flex justify-between"><span className="text-neutral/50">Deposit Paid</span><span className="text-accent font-bold">${orderComplete.depositPaid?.toLocaleString()}</span></div>
                  <div className="flex justify-between"><span className="text-neutral/50">Total Price</span><span className="text-white">${orderComplete.totalPrice?.toLocaleString()}</span></div>
                  <div className="flex justify-between"><span className="text-neutral/50">Delivery Mode</span><span className="text-white">{orderComplete.deliveryMethod}</span></div>
                </div>

                <button
                  onClick={() => {
                    onClose();
                    if (onOrderSuccess) onOrderSuccess();
                  }}
                  className="px-8 py-3.5 bg-accent text-black font-bold text-xs tracking-widest uppercase rounded-xl hover:bg-white transition-all shadow-[0_0_20px_rgba(212,175,55,0.3)]"
                >
                  View in Patron Lounge
                </button>
              </div>
            ) : (
              <div>
                {/* Step 1: Trim */}
                {step === 1 && (
                  <div className="space-y-4">
                    <h4 className="text-sm font-medium text-white">Select Performance Trim</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      {[
                        { id: 'Pure', name: 'Pure Standard', price: 0, desc: 'Dual-Motor AWD, standard adaptive dampers.' },
                        { id: 'Dynamic', name: 'Dynamic Sport', price: 8500, desc: 'Torque vectoring, sport suspension tuning.' },
                        { id: 'Atelier Carbon', name: 'Atelier Carbon', price: 18000, desc: 'Track cooling pack, carbon aero elements.' }
                      ].map(t => (
                        <div
                          key={t.id}
                          onClick={() => setSelectedTrim(t.id)}
                          className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                            selectedTrim === t.id ? 'bg-accent/10 border-accent shadow-[0_0_20px_rgba(212,175,55,0.2)]' : 'bg-white/5 border-white/10 hover:border-white/30'
                          }`}
                        >
                          <div className="flex justify-between items-center">
                            <h5 className="text-xs font-semibold text-white">{t.name}</h5>
                            <span className="text-xs text-accent">{t.price === 0 ? 'Included' : `+$${t.price.toLocaleString()}`}</span>
                          </div>
                          <p className="text-[11px] text-neutral/50 mt-2">{t.desc}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Step 2: Exterior & Wheels */}
                {step === 2 && (
                  <div className="space-y-6">
                    <div>
                      <h4 className="text-sm font-medium text-white mb-3">Exterior Paint</h4>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {Object.entries(colorPrices).map(([cName, cPrice]) => (
                          <div
                            key={cName}
                            onClick={() => setSelectedColor(cName)}
                            className={`p-3 rounded-xl border cursor-pointer transition-all ${
                              selectedColor === cName ? 'bg-accent/10 border-accent' : 'bg-white/5 border-white/10 hover:border-white/30'
                            }`}
                          >
                            <h5 className="text-xs font-medium text-white">{cName}</h5>
                            <p className="text-[10px] text-accent mt-0.5">{cPrice === 0 ? 'Standard' : `+$${cPrice.toLocaleString()}`}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="text-sm font-medium text-white mb-3">Wheel Selection</h4>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {Object.entries(wheelPrices).map(([wName, wPrice]) => (
                          <div
                            key={wName}
                            onClick={() => setSelectedWheels(wName)}
                            className={`p-3 rounded-xl border cursor-pointer transition-all ${
                              selectedWheels === wName ? 'bg-accent/10 border-accent' : 'bg-white/5 border-white/10 hover:border-white/30'
                            }`}
                          >
                            <h5 className="text-xs font-medium text-white">{wName}</h5>
                            <p className="text-[10px] text-accent mt-0.5">{wPrice === 0 ? 'Standard' : `+$${wPrice.toLocaleString()}`}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Step 3: Interior & Packages */}
                {step === 3 && (
                  <div className="space-y-6">
                    <div>
                      <h4 className="text-sm font-medium text-white mb-3">Interior Finish</h4>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {Object.entries(interiorPrices).map(([iName, iPrice]) => (
                          <div
                            key={iName}
                            onClick={() => setSelectedInterior(iName)}
                            className={`p-3 rounded-xl border cursor-pointer transition-all ${
                              selectedInterior === iName ? 'bg-accent/10 border-accent' : 'bg-white/5 border-white/10 hover:border-white/30'
                            }`}
                          >
                            <h5 className="text-xs font-medium text-white">{iName}</h5>
                            <p className="text-[10px] text-accent mt-0.5">{iPrice === 0 ? 'Included' : `+$${iPrice.toLocaleString()}`}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="text-sm font-medium text-white mb-3">Technology & Performance Packages</h4>
                      <div className="space-y-2">
                        {techOptions.map(t => {
                          const active = selectedTech.includes(t.id);
                          return (
                            <div
                              key={t.id}
                              onClick={() => toggleTech(t.id)}
                              className={`p-3 rounded-xl border cursor-pointer flex items-center justify-between transition-all ${
                                active ? 'bg-accent/10 border-accent' : 'bg-white/5 border-white/10 hover:border-white/30'
                              }`}
                            >
                              <div className="flex items-center gap-3">
                                <div className={`w-4 h-4 rounded flex items-center justify-center ${active ? 'bg-accent text-black' : 'border border-white/30'}`}>
                                  {active && <Check className="w-3 h-3" />}
                                </div>
                                <span className="text-xs text-white font-medium">{t.name}</span>
                              </div>
                              <span className="text-xs text-accent">+${t.price.toLocaleString()}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {/* Step 4: Checkout */}
                {step === 4 && (
                  <form onSubmit={handlePlaceOrder} className="space-y-4">
                    <h4 className="text-sm font-medium text-white">Reservation Details</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] uppercase tracking-widest text-neutral/50 mb-1">Full Name</label>
                        <input
                          type="text"
                          required
                          value={name}
                          onChange={e => setName(e.target.value)}
                          placeholder="VIP Client Name"
                          className="w-full bg-white/5 border border-white/10 rounded-xl p-2.5 text-xs text-white outline-none focus:border-accent"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase tracking-widest text-neutral/50 mb-1">Email</label>
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={e => setEmail(e.target.value)}
                          placeholder="client@luxury.com"
                          className="w-full bg-white/5 border border-white/10 rounded-xl p-2.5 text-xs text-white outline-none focus:border-accent"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase tracking-widest text-neutral/50 mb-1">Delivery Preference</label>
                      <div className="grid grid-cols-2 gap-3">
                        {['Showroom VIP Handover', 'Concierge White Glove'].map(m => (
                          <button
                            key={m}
                            type="button"
                            onClick={() => setDeliveryMethod(m)}
                            className={`p-3 rounded-xl border text-xs text-left transition-all ${
                              deliveryMethod === m ? 'bg-accent/10 border-accent text-accent font-medium' : 'bg-white/5 border-white/10 text-neutral/60 hover:text-white'
                            }`}
                          >
                            {m}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Paystack Payment Escrow Card */}
                    <div className="p-4 bg-[#0B1528]/80 border border-[#0BA4DB]/30 rounded-2xl space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] uppercase tracking-widest text-[#0BA4DB] font-bold flex items-center gap-1.5">
                          <Shield className="w-3.5 h-3.5" />
                          Paystack Escrow Deposit
                        </span>
                        <span className="text-[9px] px-2 py-0.5 rounded-full bg-[#0BA4DB]/20 text-[#0BA4DB] border border-[#0BA4DB]/40 font-mono">
                          256-bit Encrypted
                        </span>
                      </div>
                      
                      <div className="flex justify-between text-xs pt-1">
                        <span className="text-neutral/40">Total Build Valuation</span>
                        <span className="text-white font-mono">${totalPrice.toLocaleString()} USD</span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-neutral/40">Refundable Reservation Escrow</span>
                        <span className="text-accent font-bold font-mono">${depositAmount.toLocaleString()} USD</span>
                      </div>
                      <div className="flex justify-between text-[11px] text-neutral/40 border-t border-white/5 pt-1.5">
                        <span>Settlement Support:</span>
                        <span>Cards, Bank Transfer, Apple Pay, USSD (USD/NGN/GBP/EUR)</span>
                      </div>
                    </div>

                    <div className="space-y-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          if (onPayWithPaystack) {
                            onClose();
                            onPayWithPaystack({
                              car,
                              amount: depositAmount,
                              paymentType: 'Custom Build Reservation Deposit',
                              customConfig: {
                                trim: selectedTrim,
                                trimPrice,
                                exteriorColor: { name: selectedColor, price: colorPrice },
                                wheels: { name: selectedWheels, price: wheelsPrice },
                                interior: { name: selectedInterior, price: interiorPrice },
                                techPackages: selectedTech,
                                basePrice,
                                totalPrice
                              },
                              customerInfo: {
                                name,
                                email,
                                phone
                              }
                            });
                          } else {
                            handlePlaceOrder(new Event('submit'));
                          }
                        }}
                        className="w-full py-4 bg-gradient-to-r from-accent via-[#f5db8b] to-accent text-black font-bold text-xs tracking-widest uppercase rounded-xl hover:brightness-110 transition-all shadow-[0_0_25px_rgba(212,175,55,0.35)] flex items-center justify-center gap-2"
                      >
                        <CreditCard className="w-4 h-4" />
                        <span>Pay ${depositAmount.toLocaleString()} Deposit via Paystack</span>
                      </button>

                      <button
                        type="submit"
                        disabled={submitting}
                        className="w-full py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 text-neutral/40 hover:text-white font-medium text-[11px] uppercase tracking-wider rounded-xl transition-all disabled:opacity-50"
                      >
                        {submitting ? 'Confirming...' : 'Direct Showroom Allocation Request (Manual Escrow)'}
                      </button>
                    </div>
                  </form>
                )}

                {/* Navigation Footer */}
                {step < 4 && (
                  <div className="flex justify-between pt-6 border-t border-white/10 mt-6">
                    <button
                      type="button"
                      disabled={step === 1}
                      onClick={() => setStep(step - 1)}
                      className="px-4 py-2 text-xs text-neutral/50 hover:text-white disabled:opacity-30"
                    >
                      Back
                    </button>
                    <button
                      type="button"
                      onClick={() => setStep(step + 1)}
                      className="px-6 py-2.5 bg-accent text-black font-bold text-xs uppercase tracking-wider rounded-xl hover:bg-white transition-all flex items-center gap-1.5"
                    >
                      <span>Continue</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
