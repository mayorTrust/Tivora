import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  User, 
  Heart, 
  Menu, 
  X, 
  Sparkles,
  ShoppingBag,
  LogOut,
  ChevronDown
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import BrandLogo from './BrandLogo.jsx';

export default function Navbar({
  onOpenAuth,
  onOpenAdmin,
  onOpenCustomerDashboard,
  onOpenWishlist,
  onOpenFinance,
  onOpenTradeIn,
  onOpenTestDrive
}) {
  const { currentUser, userProfile, isAdmin, logout } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const wishlistCount = userProfile?.wishlist?.length || 0;

  return (
    <header className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
      scrolled ? 'bg-[#050811]/90 backdrop-blur-xl border-b border-white/10 py-3 shadow-2xl' : 'bg-transparent py-5'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between">
        
        {/* Brand Logo */}
        <div className="flex items-center gap-6">
          <a href="#" className="flex items-center">
            <BrandLogo size="md" />
          </a>

          {/* Desktop Nav Links */}
          <nav className="hidden lg:flex items-center gap-6 text-xs uppercase tracking-widest text-neutral/70">
            <a href="#atelier" className="text-accent hover:text-white transition-colors flex items-center gap-1 font-semibold">
              <Sparkles className="w-3 h-3 text-accent" />
              <span>Atelier</span>
            </a>
            <a href="#showroom" className="hover:text-white transition-colors">Showroom</a>
            <button onClick={() => onOpenTestDrive()} className="hover:text-white transition-colors">Test Drive</button>
            <button onClick={onOpenFinance} className="hover:text-white transition-colors">Financing</button>
            <button onClick={onOpenTradeIn} className="hover:text-white transition-colors">Trade-In</button>
          </nav>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          
          {/* Wishlist / Saved Garage */}
          <button 
            onClick={onOpenWishlist}
            title="Saved vehicles in garage"
            className="p-2 sm:px-3 sm:py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-neutral/80 hover:text-white flex items-center gap-1.5 transition-all"
          >
            <Heart className="w-3.5 h-3.5 text-red-400" />
            <span className="hidden sm:inline">Garage</span>
            {wishlistCount > 0 && (
              <span className="w-4 h-4 rounded-full bg-accent text-black font-bold text-[10px] flex items-center justify-center">
                {wishlistCount}
              </span>
            )}
          </button>

          {/* Admin Suite Button - ONLY for admin@tivora.com */}
          {isAdmin && (
            <button
              onClick={onOpenAdmin}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-accent/20 border border-accent/40 text-xs font-semibold text-accent hover:bg-accent hover:text-black transition-all shadow-[0_0_15px_rgba(212,175,55,0.2)]"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Admin Center</span>
            </button>
          )}

          {/* User Dashboard Button - For regular users */}
          {currentUser && !isAdmin && (
            <button
              onClick={onOpenCustomerDashboard}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-white transition-all"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-accent" />
              <span className="hidden sm:inline">My Orders</span>
            </button>
          )}

          {/* User Account / Profile Dropdown */}
          {currentUser ? (
            <div className="relative">
              <button
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-white transition-all"
              >
                <div className={`w-5 h-5 rounded-full flex items-center justify-center font-bold text-[10px] ${
                  isAdmin ? 'bg-accent text-black' : 'bg-accent/20 text-accent'
                }`}>
                  {userProfile?.displayName?.charAt(0) || (isAdmin ? 'A' : 'U')}
                </div>
                <span className="hidden sm:inline max-w-[110px] truncate">
                  {userProfile?.displayName || (isAdmin ? 'Executive Admin' : 'VIP Patron')}
                </span>
                <ChevronDown className="w-3 h-3 text-neutral/50" />
              </button>

              {userDropdownOpen && (
                <div className="absolute right-0 mt-2 w-52 bg-[#090D1A] border border-white/15 rounded-2xl shadow-2xl p-2 z-50 space-y-1">
                  
                  {isAdmin ? (
                    <button
                      onClick={() => {
                        setUserDropdownOpen(false);
                        onOpenAdmin();
                      }}
                      className="w-full text-left px-3 py-2 text-xs text-accent hover:bg-accent/10 rounded-xl transition-colors flex items-center gap-2 font-medium"
                    >
                      <ShieldCheck className="w-3.5 h-3.5 text-accent" />
                      <span>Executive Admin Portal</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        setUserDropdownOpen(false);
                        onOpenCustomerDashboard();
                      }}
                      className="w-full text-left px-3 py-2 text-xs text-white hover:bg-white/10 rounded-xl transition-colors flex items-center gap-2"
                    >
                      <ShoppingBag className="w-3.5 h-3.5 text-accent" />
                      <span>My Orders & Allocations</span>
                    </button>
                  )}

                  {!isAdmin && (
                    <button
                      onClick={() => {
                        setUserDropdownOpen(false);
                        onOpenCustomerDashboard();
                      }}
                      className="w-full text-left px-3 py-2 text-xs text-neutral/30 hover:text-white hover:bg-white/5 rounded-xl transition-colors flex items-center gap-2"
                    >
                      <User className="w-3.5 h-3.5 text-neutral/40" />
                      <span>Profile & Settings</span>
                    </button>
                  )}

                  <div className="border-t border-white/10 my-1" />
                  
                  <button
                    onClick={() => {
                      setUserDropdownOpen(false);
                      logout();
                    }}
                    className="w-full text-left px-3 py-2 text-xs text-red-400 hover:bg-red-500/10 rounded-xl transition-colors flex items-center gap-2"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className="px-4 py-1.5 rounded-full bg-accent text-black font-semibold text-xs tracking-wider uppercase hover:bg-white transition-all shadow-[0_0_15px_rgba(212,175,55,0.3)]"
            >
              Sign In
            </button>
          )}

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 text-neutral/70 hover:text-white"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#050811] border-b border-white/10 px-6 py-4 space-y-3">
          <a 
            href="#showroom" 
            onClick={() => setMobileMenuOpen(false)}
            className="block text-xs uppercase tracking-widest text-neutral/80 hover:text-white py-1"
          >
            Showroom
          </a>
          <button 
            onClick={() => { setMobileMenuOpen(false); onOpenTestDrive(); }}
            className="block w-full text-left text-xs uppercase tracking-widest text-neutral/80 hover:text-white py-1"
          >
            Test Drive
          </button>
          <button 
            onClick={() => { setMobileMenuOpen(false); onOpenFinance(); }}
            className="block w-full text-left text-xs uppercase tracking-widest text-neutral/80 hover:text-white py-1"
          >
            Financing
          </button>
          <button 
            onClick={() => { setMobileMenuOpen(false); onOpenTradeIn(); }}
            className="block w-full text-left text-xs uppercase tracking-widest text-neutral/80 hover:text-white py-1"
          >
            Trade-In
          </button>
          {isAdmin ? (
            <button 
              onClick={() => { setMobileMenuOpen(false); onOpenAdmin(); }}
              className="block w-full text-left text-xs uppercase tracking-widest text-accent font-bold py-1"
            >
              Executive Admin Portal
            </button>
          ) : currentUser ? (
            <button 
              onClick={() => { setMobileMenuOpen(false); onOpenCustomerDashboard(); }}
              className="block w-full text-left text-xs uppercase tracking-widest text-accent font-bold py-1"
            >
              My Orders & Allocations
            </button>
          ) : null}
        </div>
      )}
    </header>
  );
}
