import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Sparkles, 
  Heart, 
  ChevronRight,
  Zap,
  Activity,
  Layers,
  SlidersHorizontal,
  Info,
  Car as CarIcon,
  Flame,
  Clock,
  CheckCircle2,
  Compass
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { MOCK_SHOWROOM_CARS } from '../data/mockCars';

export default function Inventory({
  cars = [], // Real live cars from Firestore
  mockCars = MOCK_SHOWROOM_CARS,
  onSelectCar,
  onConfigureCar,
  onBookTestDrive
}) {
  const { userProfile, toggleWishlist } = useAuth();
  
  // State
  const [search, setSearch] = useState('');
  const [sourceFilter, setSourceFilter] = useState('all'); // 'all' | 'live' | 'mock'
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('featured');

  // Format real cars and mock cars with consistent metadata
  const formattedRealCars = useMemo(() => {
    return cars.map(car => ({
      ...car,
      isMock: false,
      source: 'live',
      sourceLabel: 'Live In-Stock',
      sourceSub: 'Verified Factory Inventory'
    }));
  }, [cars]);

  const formattedMockCars = useMemo(() => {
    return mockCars.map(car => ({
      ...car,
      isMock: true,
      source: 'mock',
      sourceLabel: car.badgeLabel || 'Showroom Prototype',
      sourceSub: 'Atelier Concept Showcase'
    }));
  }, [mockCars]);

  // Combine both real and mock data for the fleet
  const allFleetCars = useMemo(() => {
    // Deduplicate in case a car ID happens to match
    const map = new Map();
    formattedRealCars.forEach(c => map.set(c.id, c));
    formattedMockCars.forEach(c => {
      if (!map.has(c.id)) {
        map.set(c.id, c);
      }
    });
    return Array.from(map.values());
  }, [formattedRealCars, formattedMockCars]);

  // Derive unique categories from combined fleet
  const categories = useMemo(() => {
    const list = ['All'];
    allFleetCars.forEach(c => {
      if (c.category && !list.includes(c.category)) list.push(c.category);
    });
    return list;
  }, [allFleetCars]);

  // Filter and sort the combined fleet
  const filteredCars = useMemo(() => {
    return allFleetCars
      .filter(car => {
        // Source Filter (All / Live Real Data / Mock Concept Data)
        if (sourceFilter === 'live' && car.isMock) return false;
        if (sourceFilter === 'mock' && !car.isMock) return false;

        // Search Filter
        const query = search.toLowerCase().trim();
        const matchesSearch = 
          !query ||
          car.brand?.toLowerCase().includes(query) ||
          car.model?.toLowerCase().includes(query) ||
          car.category?.toLowerCase().includes(query) ||
          car.fuelType?.toLowerCase().includes(query) ||
          car.color?.toLowerCase().includes(query) ||
          (car.isMock ? 'concept prototype showcase mock' : 'live real inventory stock').includes(query);

        // Category Filter
        const matchesCategory = selectedCategory === 'All' || car.category === selectedCategory;

        return matchesSearch && matchesCategory;
      })
      .sort((a, b) => {
        if (sortBy === 'live-first') {
          if (!a.isMock && b.isMock) return -1;
          if (a.isMock && !b.isMock) return 1;
        }
        if (sortBy === 'price-low') return (a.price || 0) - (b.price || 0);
        if (sortBy === 'price-high') return (b.price || 0) - (a.price || 0);
        if (sortBy === 'hp') return (parseInt(b.horsepower) || 0) - (parseInt(a.horsepower) || 0);
        if (sortBy === 'year') return (b.year || 0) - (a.year || 0);
        return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
      });
  }, [allFleetCars, sourceFilter, search, selectedCategory, sortBy]);

  const liveCount = formattedRealCars.length;
  const mockCount = formattedMockCars.length;
  const totalCount = allFleetCars.length;

  return (
    <section id="showroom" className="py-16 max-w-7xl mx-auto px-4 sm:px-6">
      
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 pb-6 border-b border-white/10 gap-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] uppercase tracking-[0.3em] text-accent font-bold">
              Showroom Catalog & Fleet
            </span>
            <span className="px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-[9px] text-neutral/60">
              Live & Concept Collection
            </span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-light text-white tracking-tight mt-1">
            Explore the Fleet
          </h2>
          <p className="text-xs text-neutral/50 mt-1.5 max-w-xl font-light">
            Browse live factory inventory updated in real-time alongside exclusive concept prototypes and bespoke showroom exhibition editions.
          </p>
        </div>

        {/* Search & Sort Controls */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Search Bar */}
          <div className="relative min-w-[240px] flex-1 sm:flex-initial">
            <Search className="w-4 h-4 text-neutral/40 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search model, brand, live data..."
              className="w-full bg-white/5 border border-white/10 rounded-xl py-2 pl-9 pr-4 text-xs text-white placeholder-neutral/40 focus:outline-none focus:border-accent transition-colors"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-neutral/40 hover:text-white"
              >
                Clear
              </button>
            )}
          </div>

          {/* Sort Dropdown */}
          <div className="flex items-center gap-1.5 bg-black/80 border border-white/10 rounded-xl px-2.5 py-1">
            <SlidersHorizontal className="w-3.5 h-3.5 text-neutral/40" />
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value)}
              className="bg-transparent text-xs text-neutral/80 focus:outline-none py-1 cursor-pointer"
            >
              <option value="featured">Featured First</option>
              <option value="live-first">⚡ Live Inventory First</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="hp">Horsepower: High to Low</option>
              <option value="year">Newest Year</option>
            </select>
          </div>
        </div>
      </div>

      {/* Fleet Overview Metrics & Data Source Filter Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mb-8">
        
        {/* Source Filter Switcher (All vs Live vs Mock) */}
        <div className="lg:col-span-8 bg-white/[0.03] border border-white/10 rounded-2xl p-2 flex flex-wrap sm:flex-nowrap gap-2 items-center">
          
          {/* Filter: All */}
          <button
            onClick={() => setSourceFilter('all')}
            className={`flex-1 min-w-[130px] flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs transition-all ${
              sourceFilter === 'all'
                ? 'bg-white text-black font-semibold shadow-lg'
                : 'text-neutral/70 hover:text-white hover:bg-white/5'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>All Fleet</span>
            <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
              sourceFilter === 'all' ? 'bg-black/15 text-black' : 'bg-white/10 text-neutral/40'
            }`}>
              {totalCount}
            </span>
          </button>

          {/* Filter: Live Data (Real Firestore) */}
          <button
            onClick={() => setSourceFilter('live')}
            className={`flex-1 min-w-[160px] flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs transition-all ${
              sourceFilter === 'live'
                ? 'bg-emerald-500 text-black font-semibold shadow-[0_0_20px_rgba(16,185,129,0.3)]'
                : 'text-neutral/70 hover:text-emerald-400 hover:bg-emerald-500/10 border border-transparent hover:border-emerald-500/20'
            }`}
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400"></span>
            </span>
            <span>Live Inventory</span>
            <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono ${
              sourceFilter === 'live' ? 'bg-black/20 text-black' : 'bg-emerald-500/20 text-emerald-300'
            }`}>
              {liveCount} Real
            </span>
          </button>

          {/* Filter: Showroom Showcase (Mock Concept Data) */}
          <button
            onClick={() => setSourceFilter('mock')}
            className={`flex-1 min-w-[170px] flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs transition-all ${
              sourceFilter === 'mock'
                ? 'bg-accent text-black font-semibold shadow-[0_0_20px_rgba(212,175,55,0.35)]'
                : 'text-neutral/70 hover:text-accent hover:bg-accent/10 border border-transparent hover:border-accent/20'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-accent" />
            <span>Showroom Showcase</span>
            <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono ${
              sourceFilter === 'mock' ? 'bg-black/20 text-black' : 'bg-accent/20 text-accent'
            }`}>
              {mockCount} Concepts
            </span>
          </button>
        </div>

        {/* Quick Informational Pill */}
        <div className="lg:col-span-4 bg-[#0A0E1C] border border-white/10 rounded-2xl p-3 flex items-center gap-3">
          <div className="p-2.5 bg-accent/10 border border-accent/20 rounded-xl text-accent shrink-0">
            <Info className="w-4 h-4" />
          </div>
          <div className="text-[11px] leading-tight">
            <div className="font-medium text-white flex items-center gap-1.5">
              <span>Dual Fleet Catalog</span>
              <span className="text-[9px] px-1.5 py-0.2 bg-white/10 rounded text-neutral/40">Active</span>
            </div>
            <p className="text-neutral/50 mt-0.5 font-light">
              Live factory database sync with curated hypercar concept exhibitions.
            </p>
          </div>
        </div>

      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-6 scrollbar-none">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-1.5 rounded-full text-xs whitespace-nowrap transition-all ${
              selectedCategory === cat
                ? 'bg-accent text-black font-bold shadow-[0_0_15px_rgba(212,175,55,0.3)]'
                : 'bg-white/5 border border-white/10 text-neutral/60 hover:text-white hover:bg-white/10'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Vehicle Grid */}
      {filteredCars.length === 0 ? (
        <div className="text-center py-20 bg-white/5 rounded-3xl border border-white/10">
          <CarIcon className="w-10 h-10 text-neutral/30 mx-auto mb-3" />
          <h3 className="text-base font-light text-white">No vehicles found</h3>
          <p className="text-xs text-neutral/50 mt-1 max-w-sm mx-auto">
            Try adjusting your search query, switching data source filters, or choosing a different category.
          </p>
          <button
            onClick={() => {
              setSearch('');
              setSourceFilter('all');
              setSelectedCategory('All');
            }}
            className="mt-4 px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs transition-colors"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCars.map(car => {
            const isWishlisted = userProfile?.wishlist?.includes(car.id);
            const isLiveRealCar = !car.isMock;

            return (
              <div
                key={car.id}
                onClick={() => onSelectCar(car)}
                className="bg-[#090D1A] border border-white/10 rounded-2xl overflow-hidden group hover:border-accent/50 transition-all flex flex-col justify-between shadow-lg hover:shadow-[0_0_30px_rgba(0,0,0,0.5)] cursor-pointer"
                title="Click to view detailed vehicle specifications & gallery"
              >
                {/* Image Area */}
                <div className="relative aspect-[16/10] overflow-hidden bg-black/40">
                  <img
                    src={car.images?.[0] || 'https://images.unsplash.com/photo-1542282088-72c9c27ed0cd?q=80&w=2070&auto=format&fit=crop'}
                    alt={`${car.brand} ${car.model}`}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />

                  {/* Top Left Badges */}
                  <div className="absolute top-3 left-3 flex flex-col gap-1.5 items-start">
                    
                    {/* Live Data vs Mock Concept Badge */}
                    {isLiveRealCar ? (
                      <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/80 backdrop-blur-md border border-emerald-500/50 text-[10px] text-emerald-400 font-medium">
                        <span className="relative flex h-1.5 w-1.5">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-400"></span>
                        </span>
                        <span>Live Inventory</span>
                      </span>
                    ) : (
                      <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/80 backdrop-blur-md border border-accent/40 text-[10px] text-accent font-medium">
                        <Sparkles className="w-3 h-3 text-accent" />
                        <span>{car.badgeLabel || 'Showroom Prototype'}</span>
                      </span>
                    )}

                    <div className="flex items-center gap-1">
                      <span className="px-2 py-0.5 rounded bg-black/70 backdrop-blur-md text-[9px] text-white/90">
                        {car.category}
                      </span>
                      {car.featured && (
                        <span className="px-2 py-0.5 rounded bg-accent text-black font-bold text-[9px] uppercase tracking-wider">
                          Featured
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Action Overlay Icons */}
                  <div className="absolute top-3 right-3 flex items-center gap-1.5">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleWishlist(car.id);
                      }}
                      title="Save to wishlist"
                      className={`p-2 rounded-full backdrop-blur-md transition-all ${
                        isWishlisted 
                          ? 'bg-red-500 text-white shadow-lg' 
                          : 'bg-black/60 text-white/80 hover:bg-black hover:text-white'
                      }`}
                    >
                      <Heart className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-current' : ''}`} />
                    </button>
                  </div>

                  {/* Bottom Image Gradient & Drivetrain */}
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#090D1A] via-[#090D1A]/60 to-transparent p-3 pt-6 flex justify-between items-end">
                    <span className="text-[10px] text-neutral/40 font-mono">
                      {car.driveType || 'All-Wheel Drive'}
                    </span>
                    <span className={`text-[9px] px-2 py-0.5 rounded-full font-mono ${
                      isLiveRealCar 
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                        : 'bg-accent/10 text-accent border border-accent/20'
                    }`}>
                      {isLiveRealCar ? 'Factory Verified' : 'Atelier Design'}
                    </span>
                  </div>
                </div>

                {/* Info Content */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex justify-between items-start gap-2">
                      <div>
                        <h3 className="text-base font-medium text-white group-hover:text-accent transition-colors">
                          {car.brand} {car.model}
                        </h3>
                        <p className="text-[10px] text-neutral/50 uppercase tracking-widest mt-0.5">
                          {car.year} • {car.fuelType}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-base font-light text-accent">
                          ${car.price?.toLocaleString()}
                        </p>
                        <span className="text-[9px] text-neutral/50 block">MSRP / Config</span>
                      </div>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-white/10 text-center">
                      <div className="bg-white/[0.02] p-2 rounded-xl border border-white/5">
                        <span className="text-[9px] text-neutral/50 block uppercase">0-60 mph</span>
                        <span className="text-xs text-white font-medium">{car.acceleration}</span>
                      </div>
                      <div className="bg-white/[0.02] p-2 rounded-xl border border-white/5">
                        <span className="text-[9px] text-neutral/50 block uppercase">Power</span>
                        <span className="text-xs text-white font-medium">{car.horsepower}</span>
                      </div>
                      <div className="bg-white/[0.02] p-2 rounded-xl border border-white/5">
                        <span className="text-[9px] text-neutral/50 block uppercase">Range</span>
                        <span className="text-xs text-white font-medium">{car.range}</span>
                      </div>
                    </div>
                  </div>

                  {/* Buttons */}
                  <div className="space-y-2 pt-2 border-t border-white/10">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onConfigureCar(car);
                        }}
                        className="flex-1 py-2.5 bg-accent text-black font-bold text-xs uppercase tracking-wider rounded-xl hover:bg-white transition-all shadow-[0_0_15px_rgba(212,175,55,0.25)] flex items-center justify-center gap-1.5"
                      >
                        <span>Configure & Order</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectCar(car);
                        }}
                        className="px-3.5 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 text-white rounded-xl text-xs transition-colors flex items-center gap-1"
                        title="View full specs"
                      >
                        <span>Specs</span>
                      </button>
                    </div>

                    {/* Secondary Action: Book Test Drive */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onBookTestDrive(car);
                      }}
                      className="w-full py-1.5 text-[11px] text-neutral/50 hover:text-white flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Clock className="w-3 h-3 text-accent" />
                      <span>Request VIP Test Drive</span>
                    </button>
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      )}

    </section>
  );
}

