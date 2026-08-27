import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles, Shield, Zap, ChevronDown } from 'lucide-react';
import HeroScene from './HeroScene.jsx';
import smokeHeroBg from '../assets/images/tivora_smoke_hero_bg_1787783485240.jpg';

export default function Hero({ 
  flagshipCar, 
  onConfigure, 
  onExplore, 
  onBookTestDrive 
}) {
  const car = flagshipCar || {
    brand: 'TÎVØRĄ',
    model: 'EOS GT-V',
    price: 184200,
    acceleration: '2.1s 0-60',
    horsepower: '1150 hp',
    range: '460 mi',
    topSpeed: '210 mph'
  };

  return (
    <section className="relative min-h-[92vh] flex items-center justify-center pt-24 pb-14 overflow-hidden">
      {/* Cinematic Smoke & Performance Vehicle Background Layer */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <img 
          src={smokeHeroBg} 
          alt="TÎVØRĄ Performance Hypercar in Smoke & Mist"
          className="w-full h-full object-cover object-center opacity-65 sm:opacity-75 filter contrast-125 brightness-95 scale-100 transition-opacity duration-700"
          referrerPolicy="no-referrer"
        />
        {/* Cinematic Vignette & Dynamic lighting gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#050811] via-transparent to-[#050811]/70" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#050811]/90 via-[#050811]/20 to-[#050811]/85" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(5,8,17,0.65)_100%)]" />
      </div>

      {/* 3D Particle Backdrop */}
      <HeroScene />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* Main Copy */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 border border-accent/30 text-accent text-xs font-semibold uppercase tracking-widest"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Flagship Electric Hypercar</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-4xl sm:text-6xl font-light tracking-tight text-white leading-none"
            >
              {car.brand} <span className="font-extralight text-accent">{car.model}</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-sm sm:text-base text-neutral/70 max-w-xl mx-auto lg:mx-0 leading-relaxed font-light"
            >
              Scandinavian electric performance engineered with precision aerodynamics, 1,150 horsepower, and a bespoke cabin.
            </motion.p>

            {/* Quick Metrics */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="grid grid-cols-3 gap-4 py-4 max-w-md mx-auto lg:mx-0 border-y border-white/10"
            >
              <div>
                <span className="text-[10px] uppercase tracking-widest text-neutral/50 block">0-60 MPH</span>
                <span className="text-xl sm:text-2xl font-light text-accent">{car.acceleration}</span>
              </div>
              <div>
                <span className="text-[10px] uppercase tracking-widest text-neutral/50 block">Power</span>
                <span className="text-xl sm:text-2xl font-light text-white">{car.horsepower}</span>
              </div>
              <div>
                <span className="text-[10px] uppercase tracking-widest text-neutral/50 block">Range</span>
                <span className="text-xl sm:text-2xl font-light text-white">{car.range}</span>
              </div>
            </motion.div>

            {/* CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-2"
            >
              <button
                onClick={() => onConfigure(car)}
                className="px-6 py-3.5 bg-accent text-black font-bold text-xs tracking-widest uppercase rounded-xl hover:bg-white transition-all shadow-[0_0_25px_rgba(212,175,55,0.3)] flex items-center gap-2"
              >
                <span>Bespoke Studio</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => onExplore(car)}
                className="px-6 py-3.5 bg-white/5 hover:bg-white/10 border border-white/15 text-white font-medium text-xs tracking-widest uppercase rounded-xl transition-all"
              >
                View Specs
              </button>

              <a
                href="#showroom"
                className="px-6 py-3.5 bg-accent/10 hover:bg-accent/20 border border-accent/40 text-accent font-semibold text-xs tracking-widest uppercase rounded-xl transition-all flex items-center gap-1.5 shadow-[0_0_20px_rgba(212,175,55,0.15)]"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Explore Fleet</span>
              </a>

              <button
                onClick={onBookTestDrive}
                className="px-6 py-3.5 bg-transparent hover:bg-white/5 text-neutral/70 hover:text-white text-xs tracking-widest uppercase rounded-xl transition-all"
              >
                Book Test Drive
              </button>
            </motion.div>
          </div>

          {/* Hero Vehicle Visual */}
          <div className="lg:col-span-5 relative">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="relative rounded-3xl overflow-hidden border border-white/15 bg-white/5 backdrop-blur-md shadow-[0_20px_50px_rgba(0,0,0,0.8)] group"
            >
              <div className="aspect-[16/10] overflow-hidden">
                <img
                  src={car.images?.[0] || 'https://images.unsplash.com/photo-1542282088-72c9c27ed0cd?q=80&w=2070&auto=format&fit=crop'}
                  alt={car.model}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
              </div>
              <div className="p-4 bg-[#090D1A]/90 border-t border-white/10 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-accent uppercase tracking-widest font-bold">Base Allocation</span>
                  <p className="text-xl font-light text-white">${car.price?.toLocaleString()} <span className="text-xs text-neutral/50">USD</span></p>
                </div>
                <button
                  onClick={() => onConfigure(car)}
                  className="px-4 py-2 bg-accent/20 hover:bg-accent hover:text-black text-accent text-xs font-bold uppercase rounded-lg border border-accent/30 transition-all"
                >
                  Configure
                </button>
              </div>
            </motion.div>
          </div>

        </div>
      </div>
    </section>
  );
}
