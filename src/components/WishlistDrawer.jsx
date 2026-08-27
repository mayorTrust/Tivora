import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Heart, Trash2, ArrowRight, ChevronRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function WishlistDrawer({
  isOpen,
  onClose,
  allCars = [],
  onSelectCar,
  onConfigureCar
}) {
  const { userProfile, toggleWishlist } = useAuth();

  if (!isOpen) return null;

  const wishlistCars = allCars.filter(c => userProfile?.wishlist?.includes(c.id));

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex justify-end">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/80 backdrop-blur-md"
        />

        <motion.div
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className="relative w-full max-w-md bg-[#090D1A] border-l border-white/15 h-full z-10 flex flex-col p-6 shadow-2xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-white/10">
            <div className="flex items-center gap-2">
              <Heart className="w-4 h-4 text-red-500 fill-current" />
              <h3 className="text-base font-light text-white">Saved Vehicles ({wishlistCars.length})</h3>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full text-neutral/40 hover:text-white hover:bg-white/5 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* List */}
          <div className="flex-1 overflow-y-auto py-4 space-y-3">
            {wishlistCars.length === 0 ? (
              <div className="text-center py-16 text-neutral/40 text-xs">
                <Heart className="w-8 h-8 mx-auto mb-2 opacity-30" />
                <p>No saved vehicles yet.</p>
              </div>
            ) : (
              wishlistCars.map(car => (
                <div
                  key={car.id}
                  className="p-3 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-between gap-3 group hover:border-accent/40 transition-all"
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
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => {
                        onClose();
                        onConfigureCar(car);
                      }}
                      className="p-2 rounded-xl bg-accent text-black font-bold hover:bg-white transition-all text-xs"
                      title="Configure"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => toggleWishlist(car.id)}
                      className="p-2 rounded-xl text-neutral/40 hover:text-red-400 hover:bg-white/5 transition-colors"
                      title="Remove"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
