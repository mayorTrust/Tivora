import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, RefreshCw, CheckCircle2, DollarSign } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { db } from '../firebase';
import { collection, addDoc } from 'firebase/firestore';

export default function TradeInModal({
  isOpen,
  onClose,
  onValuationComplete
}) {
  const { currentUser, userProfile } = useAuth();
  
  const [make, setMake] = useState('');
  const [model, setModel] = useState('');
  const [year, setYear] = useState(2022);
  const [mileage, setMileage] = useState(18000);
  const [condition, setCondition] = useState('Excellent');
  const [name, setName] = useState(userProfile?.displayName || '');
  const [email, setEmail] = useState(userProfile?.email || '');

  const [submitting, setSubmitting] = useState(false);
  const [valuationResult, setValuationResult] = useState(null);

  if (!isOpen) return null;

  const calculateEstimate = () => {
    let base = 45000;
    if (['porsche', 'ferrari', 'mclaren', 'aston', 'lamborghini', 'rolls'].some(b => make.toLowerCase().includes(b))) {
      base = 110000;
    } else if (['bmw', 'mercedes', 'audi', 'tesla', 'lucid'].some(b => make.toLowerCase().includes(b))) {
      base = 65000;
    }

    const yearFactor = Math.max(0.6, 1 - (2025 - year) * 0.08);
    const mileageFactor = Math.max(0.5, 1 - (mileage / 100000) * 0.4);
    const conditionMultipliers = { 'Flawless': 1.1, 'Excellent': 1.0, 'Good': 0.88, 'Fair': 0.72 };
    
    return Math.round(base * yearFactor * mileageFactor * (conditionMultipliers[condition] || 1.0));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    const estimatedValue = calculateEstimate();

    try {
      const data = {
        userId: currentUser?.uid || 'guest',
        userEmail: email || userProfile?.email || 'patron@tivora.luxury',
        userName: name || userProfile?.displayName || 'VIP Client',
        make,
        model,
        year: Number(year),
        mileage: Number(mileage),
        condition,
        estimatedValue,
        status: 'Appraisal Approved',
        createdAt: Date.now()
      };

      const docRef = await addDoc(collection(db, 'tradeIns'), data);
      setValuationResult({ id: docRef.id, ...data });
      if (onValuationComplete) onValuationComplete(estimatedValue);
    } catch (err) {
      console.error('Firestore trade-in record error:', err);
      setValuationResult({
        id: 'TI-' + Math.floor(1000 + Math.random() * 9000),
        make,
        model,
        year: Number(year),
        mileage: Number(mileage),
        condition,
        estimatedValue,
        status: 'Appraisal Approved'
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
          className="relative w-full max-w-xl bg-[#090D1A] border border-white/15 rounded-3xl shadow-[0_0_80px_rgba(0,0,0,0.85)] overflow-hidden z-10 my-6 p-6 sm:p-8"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-white/10">
            <div>
              <span className="text-[10px] uppercase tracking-[0.3em] text-accent font-bold">
                Vehicle Appraisal
              </span>
              <h3 className="text-xl font-light text-white mt-0.5">
                Trade-In Valuation
              </h3>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-full text-neutral/40 hover:text-white hover:bg-white/5 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {valuationResult ? (
            /* Valuation Result */
            <div className="text-center py-8 space-y-6">
              <div className="w-16 h-16 rounded-full bg-accent/10 border border-accent flex items-center justify-center mx-auto text-accent">
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <div>
                <span className="text-xs uppercase tracking-[0.3em] text-accent font-bold">Estimated Credit</span>
                <h4 className="text-4xl font-light text-white mt-1">
                  ${valuationResult.estimatedValue.toLocaleString()} <span className="text-xs text-neutral/50">USD</span>
                </h4>
                <p className="text-xs text-neutral/40 mt-1">
                  for your {valuationResult.year} {valuationResult.make} {valuationResult.model}
                </p>
              </div>

              <div className="p-4 bg-white/5 border border-white/10 rounded-2xl max-w-md mx-auto text-left space-y-2 text-xs">
                <div className="flex justify-between"><span className="text-neutral/50">Condition</span><span className="text-white">{valuationResult.condition}</span></div>
                <div className="flex justify-between"><span className="text-neutral/50">Mileage</span><span className="text-white">{valuationResult.mileage.toLocaleString()} mi</span></div>
                <div className="flex justify-between"><span className="text-neutral/50">Appraisal Ref</span><span className="text-accent font-mono">#{valuationResult.id.slice(0, 8).toUpperCase()}</span></div>
              </div>

              <button
                onClick={onClose}
                className="w-full py-3.5 bg-accent text-black font-bold text-xs tracking-widest uppercase rounded-xl hover:bg-white transition-all shadow-[0_0_20px_rgba(212,175,55,0.3)]"
              >
                Apply to Allocation
              </button>
            </div>
          ) : (
            /* Appraisal Form */
            <form onSubmit={handleSubmit} className="space-y-4 mt-6">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-neutral/50 mb-1">Make / Brand</label>
                  <input
                    type="text"
                    required
                    value={make}
                    onChange={e => setMake(e.target.value)}
                    placeholder="e.g. Porsche"
                    className="w-full bg-white/5 border border-white/10 rounded-xl p-2.5 text-xs text-white outline-none focus:border-accent"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-neutral/50 mb-1">Model</label>
                  <input
                    type="text"
                    required
                    value={model}
                    onChange={e => setModel(e.target.value)}
                    placeholder="e.g. Taycan Turbo S"
                    className="w-full bg-white/5 border border-white/10 rounded-xl p-2.5 text-xs text-white outline-none focus:border-accent"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-neutral/50 mb-1">Year</label>
                  <input
                    type="number"
                    min="2010"
                    max="2026"
                    value={year}
                    onChange={e => setYear(Number(e.target.value))}
                    className="w-full bg-white/5 border border-white/10 rounded-xl p-2.5 text-xs text-white outline-none focus:border-accent"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-neutral/50 mb-1">Mileage (Miles)</label>
                  <input
                    type="number"
                    min="0"
                    max="200000"
                    value={mileage}
                    onChange={e => setMileage(Number(e.target.value))}
                    className="w-full bg-white/5 border border-white/10 rounded-xl p-2.5 text-xs text-white outline-none focus:border-accent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-widest text-neutral/50 mb-1">Vehicle Condition</label>
                <div className="grid grid-cols-4 gap-2">
                  {['Flawless', 'Excellent', 'Good', 'Fair'].map(c => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setCondition(c)}
                      className={`py-2 rounded-xl border text-xs text-center transition-all ${
                        condition === c ? 'bg-accent/10 border-accent text-accent font-medium' : 'bg-white/5 border-white/10 text-neutral/60 hover:text-white'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-neutral/50 mb-1">Your Name</label>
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
                  <label className="block text-[10px] uppercase tracking-widest text-neutral/50 mb-1">Your Email</label>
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

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-4 bg-accent text-black font-bold text-xs tracking-widest uppercase rounded-xl hover:bg-white transition-all shadow-[0_0_20px_rgba(212,175,55,0.3)] disabled:opacity-50 mt-2"
              >
                {submitting ? 'Calculating Value...' : 'Generate Instant Appraisal'}
              </button>
            </form>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
