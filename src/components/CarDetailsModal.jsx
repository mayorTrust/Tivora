import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  Sparkles, 
  Zap, 
  Gauge, 
  Fuel, 
  Compass, 
  ArrowRight, 
  Calendar, 
  DollarSign, 
  ChevronRight,
  ShieldCheck,
  CreditCard
} from 'lucide-react';

export default function CarDetailsModal({
  car,
  isOpen,
  onClose,
  onConfigure,
  onBookTestDrive,
  onCalculateFinance,
  onPayWithPaystack
}) {
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  if (!isOpen || !car) return null;

  const images = car.images?.length > 0 ? car.images : ['https://images.unsplash.com/photo-1542282088-72c9c27ed0cd?q=80&w=2070&auto=format&fit=crop'];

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
          {/* Header Bar */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-white/[0.02]">
            <div className="flex items-center gap-3">
              <span className="px-2.5 py-1 bg-accent/10 border border-accent/30 rounded-full text-[10px] text-accent font-bold uppercase tracking-wider">
                {car.category}
              </span>
              <h3 className="text-lg font-light text-white">{car.brand} {car.model}</h3>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-full text-neutral/40 hover:text-white hover:bg-white/5 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-6 sm:p-8 overflow-y-auto space-y-6">
            
            {/* Gallery */}
            <div className="space-y-3">
              <div className="aspect-[16/9] w-full rounded-2xl overflow-hidden bg-black/50 border border-white/10 relative">
                <img
                  src={images[activeImageIndex]}
                  alt={car.model}
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-3 right-3 px-3 py-1 bg-black/80 backdrop-blur-md rounded-lg text-xs text-accent font-mono font-medium">
                  ${car.price?.toLocaleString()} USD
                </div>
              </div>

              {images.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {images.map((img, i) => (
                    <button
                      key={i}
                      onClick={() => setActiveImageIndex(i)}
                      className={`relative w-20 h-14 rounded-xl overflow-hidden border transition-all shrink-0 ${
                        activeImageIndex === i ? 'border-accent scale-95 shadow-[0_0_10px_rgba(212,175,55,0.4)]' : 'border-white/10 opacity-60 hover:opacity-100'
                      }`}
                    >
                      <img src={img} alt="Thumbnail" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Performance Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 bg-white/5 border border-white/10 rounded-2xl text-center">
              <div>
                <span className="text-[10px] uppercase tracking-widest text-neutral/50 block">0-60 MPH</span>
                <span className="text-base font-light text-accent mt-0.5 block">{car.acceleration}</span>
              </div>
              <div>
                <span className="text-[10px] uppercase tracking-widest text-neutral/50 block">Horsepower</span>
                <span className="text-base font-light text-white mt-0.5 block">{car.horsepower}</span>
              </div>
              <div>
                <span className="text-[10px] uppercase tracking-widest text-neutral/50 block">Range / Fuel</span>
                <span className="text-base font-light text-white mt-0.5 block">{car.range}</span>
              </div>
              <div>
                <span className="text-[10px] uppercase tracking-widest text-neutral/50 block">Top Speed</span>
                <span className="text-base font-light text-white mt-0.5 block">{car.topSpeed || '200 mph'}</span>
              </div>
            </div>

            {/* Description */}
            <div className="space-y-2">
              <span className="text-[10px] uppercase tracking-widest text-accent font-bold block">Overview</span>
              <p className="text-xs sm:text-sm text-neutral/70 leading-relaxed font-light">
                {car.description || 'Precision engineering with aerodynamic dynamics, ultra-responsive acceleration, and a bespoke cabin.'}
              </p>
            </div>

            {/* Technical Specifications */}
            <div className="space-y-3">
              <span className="text-[10px] uppercase tracking-widest text-accent font-bold block">Key Specifications</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <div className="p-3 bg-white/5 rounded-xl border border-white/5 flex justify-between">
                  <span className="text-neutral/50">Transmission</span>
                  <span className="text-white font-medium">{car.transmission}</span>
                </div>
                <div className="p-3 bg-white/5 rounded-xl border border-white/5 flex justify-between">
                  <span className="text-neutral/50">Fuel / Power</span>
                  <span className="text-white font-medium">{car.fuelType}</span>
                </div>
                <div className="p-3 bg-white/5 rounded-xl border border-white/5 flex justify-between">
                  <span className="text-neutral/50">Drivetrain</span>
                  <span className="text-white font-medium">{car.driveType || 'All-Wheel Drive'}</span>
                </div>
                <div className="p-3 bg-white/5 rounded-xl border border-white/5 flex justify-between">
                  <span className="text-neutral/50">Exterior Finish</span>
                  <span className="text-white font-medium">{car.color || 'Tailored Paint'}</span>
                </div>
              </div>
            </div>

            {/* Action Bar */}
            <div className="space-y-3 pt-4 border-t border-white/10">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <button
                  onClick={() => {
                    onClose();
                    onConfigure(car);
                  }}
                  className="py-3.5 bg-accent text-black font-bold text-xs tracking-widest uppercase rounded-xl hover:bg-white transition-all shadow-[0_0_20px_rgba(212,175,55,0.3)] flex items-center justify-center gap-2"
                >
                  <span>Bespoke Studio</span>
                  <ChevronRight className="w-4 h-4" />
                </button>

                <button
                  onClick={() => {
                    onClose();
                    onBookTestDrive(car);
                  }}
                  className="py-3.5 bg-white/5 hover:bg-white/10 border border-white/10 text-white font-medium text-xs tracking-widest uppercase rounded-xl transition-all"
                >
                  Book Test Drive
                </button>

                <button
                  onClick={() => {
                    onClose();
                    onCalculateFinance(car);
                  }}
                  className="py-3.5 bg-white/5 hover:bg-white/10 border border-white/10 text-white font-medium text-xs tracking-widest uppercase rounded-xl transition-all"
                >
                  Estimate Financing
                </button>
              </div>

              {/* Instant Paystack Allocation Reservation */}
              {onPayWithPaystack && (
                <button
                  onClick={() => {
                    onClose();
                    onPayWithPaystack({
                      car,
                      amount: 2500,
                      paymentType: 'Direct Vehicle Allocation Deposit',
                      customConfig: {
                        totalPrice: car.price,
                        basePrice: car.price,
                        trim: 'Showroom Stock Specification'
                      }
                    });
                  }}
                  className="w-full py-3 bg-[#0B1528] hover:bg-[#101F3B] border border-[#0BA4DB]/40 text-white rounded-xl text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-[0_0_15px_rgba(11,164,219,0.2)]"
                >
                  <CreditCard className="w-4 h-4 text-[#0BA4DB]" />
                  <span>Reserve Vehicle Allocation ($2,500 via Paystack)</span>
                </button>
              )}
            </div>

          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
