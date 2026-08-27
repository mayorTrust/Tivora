import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Calculator, DollarSign, ArrowRight, CreditCard, Shield } from 'lucide-react';

export default function FinanceCalculatorModal({
  car,
  isOpen,
  onClose,
  onProceedToOrder,
  onPayWithPaystack
}) {
  const [vehiclePrice, setVehiclePrice] = useState(car?.price || 184200);
  const [downPayment, setDownPayment] = useState(35000);
  const [termMonths, setTermMonths] = useState(60);
  const [interestRate, setInterestRate] = useState(4.9);
  const [tradeInValue, setTradeInValue] = useState(0);

  if (!isOpen) return null;

  const loanAmount = Math.max(0, vehiclePrice - downPayment - tradeInValue);
  const monthlyRate = interestRate / 100 / 12;
  const monthlyPayment = loanAmount > 0 
    ? (loanAmount * (monthlyRate * Math.pow(1 + monthlyRate, termMonths))) / (Math.pow(1 + monthlyRate, termMonths) - 1)
    : 0;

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
                Financial Planning
              </span>
              <h3 className="text-xl font-light text-white mt-0.5">
                Financing Calculator
              </h3>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-full text-neutral/40 hover:text-white hover:bg-white/5 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-5 mt-6">
            
            {/* Monthly Estimate Display */}
            <div className="p-5 bg-accent/5 border border-accent/20 rounded-2xl flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase tracking-widest text-neutral/50 block">Estimated Monthly</span>
                <span className="text-3xl font-light text-accent">${Math.round(monthlyPayment).toLocaleString()}</span>
                <span className="text-xs text-neutral/40 block mt-0.5">for {termMonths} months</span>
              </div>
              <div className="text-right text-xs text-neutral/40">
                <p>Loan: ${Math.round(loanAmount).toLocaleString()}</p>
                <p>APR: {interestRate}%</p>
              </div>
            </div>

            {/* Inputs */}
            <div className="space-y-3 text-xs">
              <div>
                <div className="flex justify-between text-neutral/50 mb-1">
                  <span>Vehicle Price</span>
                  <span className="text-white">${vehiclePrice.toLocaleString()}</span>
                </div>
                <input
                  type="range"
                  min="50000"
                  max="500000"
                  step="5000"
                  value={vehiclePrice}
                  onChange={e => setVehiclePrice(Number(e.target.value))}
                  className="w-full accent-accent"
                />
              </div>

              <div>
                <div className="flex justify-between text-neutral/50 mb-1">
                  <span>Down Payment</span>
                  <span className="text-white">${downPayment.toLocaleString()}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max={vehiclePrice * 0.8}
                  step="2500"
                  value={downPayment}
                  onChange={e => setDownPayment(Number(e.target.value))}
                  className="w-full accent-accent"
                />
              </div>

              <div>
                <div className="flex justify-between text-neutral/50 mb-1">
                  <span>Trade-In Credit</span>
                  <span className="text-accent">${tradeInValue.toLocaleString()}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="150000"
                  step="2500"
                  value={tradeInValue}
                  onChange={e => setTradeInValue(Number(e.target.value))}
                  className="w-full accent-accent"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-neutral/50 mb-1">Term (Months)</label>
                  <select
                    value={termMonths}
                    onChange={e => setTermMonths(Number(e.target.value))}
                    className="w-full bg-black/80 border border-white/10 rounded-xl p-2.5 text-xs text-white outline-none focus:border-accent"
                  >
                    <option value={36}>36 Months</option>
                    <option value={48}>48 Months</option>
                    <option value={60}>60 Months</option>
                    <option value={72}>72 Months</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-neutral/50 mb-1">Estimated APR (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={interestRate}
                    onChange={e => setInterestRate(Number(e.target.value))}
                    className="w-full bg-white/5 border border-white/10 rounded-xl p-2.5 text-xs text-white outline-none focus:border-accent"
                  />
                </div>
              </div>
            </div>

            {/* CTAs */}
            <div className="space-y-2.5 pt-3">
              {onPayWithPaystack && car && (
                <button
                  onClick={() => {
                    onClose();
                    onPayWithPaystack({
                      car,
                      amount: downPayment,
                      paymentType: 'Financing Initial Down Payment Escrow',
                      customConfig: {
                        vehiclePrice,
                        downPayment,
                        termMonths,
                        interestRate,
                        estimatedMonthlyPayment: Math.round(monthlyPayment)
                      }
                    });
                  }}
                  className="w-full py-3.5 bg-gradient-to-r from-accent via-[#f6df96] to-accent text-black font-bold text-xs tracking-widest uppercase rounded-xl hover:brightness-110 transition-all shadow-[0_0_20px_rgba(212,175,55,0.35)] flex items-center justify-center gap-2"
                >
                  <CreditCard className="w-4 h-4" />
                  <span>Lock Down Payment (${downPayment.toLocaleString()} via Paystack)</span>
                </button>
              )}

              <div className="flex gap-3">
                {onProceedToOrder && car && (
                  <button
                    onClick={() => {
                      onClose();
                      onProceedToOrder(car);
                    }}
                    className="w-full py-3.5 bg-white/5 hover:bg-white/10 border border-white/10 text-white font-semibold text-xs tracking-widest uppercase rounded-xl transition-all flex items-center justify-center gap-1.5"
                  >
                    <span>Configure Vehicle</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  onClick={onClose}
                  className="w-full py-3.5 bg-white/5 hover:bg-white/10 border border-white/10 text-neutral/40 hover:text-white font-medium text-xs tracking-widest uppercase rounded-xl transition-all"
                >
                  Close
                </button>
              </div>
            </div>

          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
