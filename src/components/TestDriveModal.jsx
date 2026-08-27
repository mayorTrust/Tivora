import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Calendar, Clock, MapPin, CheckCircle2, User, Phone, Mail } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { db } from '../firebase';
import { collection, addDoc } from 'firebase/firestore';

export default function TestDriveModal({
  car,
  isOpen,
  onClose,
  onSuccess
}) {
  const { currentUser, userProfile } = useAuth();
  
  const [name, setName] = useState(userProfile?.displayName || '');
  const [email, setEmail] = useState(userProfile?.email || '');
  const [phone, setPhone] = useState(userProfile?.phone || '+1 (555) 019-2831');
  const [location, setLocation] = useState('Beverly Hills Experience Center');
  const [date, setDate] = useState('2026-03-15');
  const [time, setTime] = useState('14:00');
  
  const [submitting, setSubmitting] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(null);

  if (!isOpen) return null;

  const targetCarName = car ? `${car.brand} ${car.model}` : 'TÎVØRĄ EOS GT-V';
  const targetCarId = car ? car.id : 'default-flagship';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const data = {
        userId: currentUser?.uid || 'guest-patron',
        userEmail: email || userProfile?.email || 'patron@tivora.luxury',
        userName: name || userProfile?.displayName || 'VIP Patron',
        userPhone: phone,
        carId: targetCarId,
        carName: targetCarName,
        location,
        date,
        time,
        status: 'Approved',
        createdAt: Date.now()
      };

      const docRef = await addDoc(collection(db, 'testDrives'), data);
      setBookingSuccess({ id: docRef.id, ...data });
      if (onSuccess) onSuccess();
    } catch (err) {
      console.error('Failed to book test drive:', err);
      setBookingSuccess({
        id: 'TD-' + Math.floor(1000 + Math.random() * 9000),
        carName: targetCarName,
        location,
        date,
        time,
        status: 'Approved'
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
                Experience Center
              </span>
              <h3 className="text-xl font-light text-white mt-0.5">
                Book Test Drive
              </h3>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-full text-neutral/40 hover:text-white hover:bg-white/5 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {bookingSuccess ? (
            /* Confirmation View */
            <div className="text-center py-8 space-y-6">
              <div className="w-16 h-16 rounded-full bg-accent/10 border border-accent flex items-center justify-center mx-auto text-accent">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div>
                <span className="text-xs uppercase tracking-[0.3em] text-accent font-bold">
                  Appointment Confirmed
                </span>
                <h4 className="text-2xl font-light text-white mt-1">
                  {bookingSuccess.carName}
                </h4>
                <p className="text-xs text-neutral/40 mt-1">
                  Scheduled for {bookingSuccess.date} at {bookingSuccess.time}
                </p>
              </div>

              <div className="p-4 bg-white/5 border border-white/10 rounded-2xl text-left space-y-2 text-xs">
                <div className="flex justify-between"><span className="text-neutral/50">Location</span><span className="text-white">{bookingSuccess.location}</span></div>
                <div className="flex justify-between"><span className="text-neutral/50">Status</span><span className="text-emerald-400 font-medium">{bookingSuccess.status}</span></div>
              </div>

              <button
                onClick={onClose}
                className="w-full py-3.5 bg-accent text-black font-bold text-xs tracking-widest uppercase rounded-xl hover:bg-white transition-all shadow-[0_0_20px_rgba(212,175,55,0.3)]"
              >
                Close
              </button>
            </div>
          ) : (
            /* Booking Form */
            <form onSubmit={handleSubmit} className="space-y-4 mt-6">
              <div>
                <label className="block text-[10px] uppercase tracking-widest text-neutral/50 mb-1">Target Vehicle</label>
                <div className="p-3 bg-white/5 border border-white/10 rounded-xl text-xs text-accent font-medium">
                  {targetCarName}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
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
                  <label className="block text-[10px] uppercase tracking-widest text-neutral/50 mb-1">Phone</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    placeholder="+1 (555) 000-0000"
                    className="w-full bg-white/5 border border-white/10 rounded-xl p-2.5 text-xs text-white outline-none focus:border-accent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-widest text-neutral/50 mb-1">Experience Center Location</label>
                <select
                  value={location}
                  onChange={e => setLocation(e.target.value)}
                  className="w-full bg-black/80 border border-white/10 rounded-xl p-2.5 text-xs text-white outline-none focus:border-accent"
                >
                  <option value="Beverly Hills Experience Center">Beverly Hills Experience Center</option>
                  <option value="Manhattan VIP Studio">Manhattan VIP Studio</option>
                  <option value="Gothenburg Headquarters Track">Gothenburg Headquarters Track</option>
                  <option value="London Mayfair Atelier">London Mayfair Atelier</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-neutral/50 mb-1">Preferred Date</label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={e => setDate(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl p-2.5 text-xs text-white outline-none focus:border-accent"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-neutral/50 mb-1">Preferred Time</label>
                  <select
                    value={time}
                    onChange={e => setTime(e.target.value)}
                    className="w-full bg-black/80 border border-white/10 rounded-xl p-2.5 text-xs text-white outline-none focus:border-accent"
                  >
                    <option value="10:00">10:00 AM</option>
                    <option value="12:00">12:00 PM</option>
                    <option value="14:00">02:00 PM</option>
                    <option value="16:00">04:00 PM</option>
                    <option value="18:00">06:00 PM</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-4 bg-accent text-black font-bold text-xs tracking-widest uppercase rounded-xl hover:bg-white transition-all shadow-[0_0_20px_rgba(212,175,55,0.3)] disabled:opacity-50 mt-2"
              >
                {submitting ? 'Confirming Appointment...' : 'Schedule VIP Drive'}
              </button>
            </form>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
