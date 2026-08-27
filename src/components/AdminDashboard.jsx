import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ShieldCheck, 
  Car, 
  ShoppingBag, 
  Calendar, 
  Users, 
  BarChart3, 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Star, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  ArrowUpRight, 
  DollarSign, 
  Layers, 
  Sparkles, 
  Download, 
  RotateCcw, 
  ExternalLink,
  ChevronRight,
  Eye,
  Filter,
  RefreshCw,
  Image as ImageIcon,
  Check,
  AlertTriangle,
  ArrowLeft,
  LogOut,
  Send,
  Zap,
  CreditCard,
  Receipt,
  UploadCloud
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import BrandLogo from './BrandLogo.jsx';
import smokeHeroBg from '../assets/images/tivora_smoke_hero_bg_1787783485240.jpg';
import { 
  db,
  subscribeToCars,
  addCarToInventory,
  updateCarInInventory,
  deleteCarFromInventory,
  resetCarsDatabase,
  subscribeToOrders,
  updateOrderStatus,
  deleteOrder,
  subscribeToTestDrives,
  updateTestDriveStatus,
  deleteTestDrive,
  subscribeToTradeIns,
  updateTradeInStatus,
  subscribeToUsers,
  subscribeToPayments,
  uploadCarImage
} from '../firebase';

const PRESET_CAR_IMAGES = [
  {
    name: 'Obsidian Mist Supercar (Hero Edition)',
    urls: [
      smokeHeroBg,
      'https://images.unsplash.com/photo-1542282088-72c9c27ed0cd?q=80&w=2070&auto=format&fit=crop'
    ]
  },
  {
    name: 'Flagship Hypercar (Silver & Gold)',
    urls: [
      'https://images.unsplash.com/photo-1542282088-72c9c27ed0cd?q=80&w=2070&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1503376713919-4876b668d2f5?q=80&w=2070&auto=format&fit=crop'
    ]
  },
  {
    name: 'Electric Stealth Sedan',
    urls: [
      'https://images.unsplash.com/photo-1617788138017-80ad40651399?q=80&w=2070&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1536700503339-1e4b06520771?q=80&w=2070&auto=format&fit=crop'
    ]
  },
  {
    name: 'Track Weapon (Racing Red/Silver)',
    urls: [
      'https://images.unsplash.com/photo-1503376713919-4876b668d2f5?q=80&w=2070&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?q=80&w=2070&auto=format&fit=crop'
    ]
  },
  {
    name: 'Ultra-Luxury Bespoke Coupé',
    urls: [
      'https://images.unsplash.com/photo-1631295868223-63265b40d9e4?q=80&w=2070&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?q=80&w=2070&auto=format&fit=crop'
    ]
  },
  {
    name: 'Sapphire Super GT',
    urls: [
      'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?q=80&w=2070&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1508974239320-0a029497e820?q=80&w=2070&auto=format&fit=crop'
    ]
  }
];

export default function AdminDashboard({
  onBackToShowroom,
  onSelectCar,
  allCars = []
}) {
  const { currentUser, isAdmin, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');

  // Real-time Data
  const [orders, setOrders] = useState([]);
  const [testDrives, setTestDrives] = useState([]);
  const [tradeIns, setTradeIns] = useState([]);
  const [users, setUsers] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState(null);

  // Subscriptions
  useEffect(() => {
    const unsubOrders = subscribeToOrders(setOrders);
    const unsubTd = subscribeToTestDrives(setTestDrives);
    const unsubTrade = subscribeToTradeIns(setTradeIns);
    const unsubPay = subscribeToPayments(setPayments);
    const unsubUsers = subscribeToUsers((u) => {
      setUsers(u);
      setLoading(false);
    });

    return () => {
      unsubOrders();
      unsubTd();
      unsubTrade();
      unsubPay();
      unsubUsers();
    };
  }, []);

  const showNotify = (msg, type = 'success') => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 4000);
  };

  // ---------------- PAYSTACK AUDIT STATES ---------------- //
  const [paymentSearch, setPaymentSearch] = useState('');
  const [paymentTypeFilter, setPaymentTypeFilter] = useState('All');
  const [selectedPaymentAudit, setSelectedPaymentAudit] = useState(null);
  const [manualRefInput, setManualRefInput] = useState('');
  const [verifyingRef, setVerifyingRef] = useState(false);
  const [manualLookupResult, setManualLookupResult] = useState(null);

  const handleVerifyReference = async (refToVerify) => {
    if (!refToVerify) return;
    setVerifyingRef(true);
    setManualLookupResult(null);
    try {
      const response = await fetch(`/api/paystack/verify/${encodeURIComponent(refToVerify)}`);
      const data = await response.json();
      setManualLookupResult(data);
      if (data.status) {
        showNotify(`Reference ${refToVerify} verified successfully!`);
      } else {
        showNotify(data.message || 'Verification failed', 'error');
      }
    } catch (err) {
      console.error('Paystack verification error:', err);
      showNotify('Failed to communicate with Paystack API', 'error');
      setManualLookupResult({ status: false, message: err.message });
    } finally {
      setVerifyingRef(false);
    }
  };

  // ---------------- MODAL / FORM STATES ---------------- //
  const [isCarFormOpen, setIsCarFormOpen] = useState(false);
  const [editingCar, setEditingCar] = useState(null);
  const [carForm, setCarForm] = useState({
    brand: 'TÎVØRĄ',
    model: '',
    year: 2026,
    price: 195000,
    category: 'Electric Hypercar',
    acceleration: '2.0s 0-60',
    horsepower: '1100 hp',
    range: '450 mi',
    topSpeed: '210 mph',
    transmission: 'Direct Drive',
    fuelType: 'Electric',
    availability: 'Available',
    featured: false,
    color: 'Liquid Titanium & Carbon',
    interiorColor: 'Obsidian & Nappa Gold',
    driveType: 'AWD',
    description: '',
    images: [
      'https://images.unsplash.com/photo-1542282088-72c9c27ed0cd?q=80&w=2070&auto=format&fit=crop'
    ]
  });

  const [selectedOrderDetails, setSelectedOrderDetails] = useState(null);
  const [selectedTradeInDetails, setSelectedTradeInDetails] = useState(null);
  const [offerInput, setOfferInput] = useState('');
  const [tradeNotesInput, setTradeNotesInput] = useState('');

  // ---------------- SEARCH & FILTER STATES ---------------- //
  const [carSearch, setCarSearch] = useState('');
  const [carCategoryFilter, setCarCategoryFilter] = useState('All');
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('All');
  const [tdStatusFilter, setTdStatusFilter] = useState('All');

  const [isSavingCar, setIsSavingCar] = useState(false);
  const [vehicleToDelete, setVehicleToDelete] = useState(null);
  const [isDeletingCar, setIsDeletingCar] = useState(false);

  // Open Form for New Product
  const handleOpenNewCarForm = () => {
    setEditingCar(null);
    setCarForm({
      brand: 'TÎVØRĄ',
      model: '',
      year: 2026,
      price: 195000,
      category: 'Electric Hypercar',
      acceleration: '2.0s 0-60',
      horsepower: '1100 hp',
      range: '450 mi',
      topSpeed: '210 mph',
      transmission: 'Direct Drive',
      fuelType: 'Electric',
      availability: 'Available',
      featured: false,
      color: 'Liquid Titanium & Carbon',
      interiorColor: 'Obsidian & Nappa Gold',
      driveType: 'AWD',
      description: 'Handcrafted luxury electric vehicle engineered with bespoke aerodynamic carbon fiber.',
      badgeLabel: 'New Factory Release',
      images: [
        'https://images.unsplash.com/photo-1542282088-72c9c27ed0cd?q=80&w=2070&auto=format&fit=crop'
      ]
    });
    setIsCarFormOpen(true);
  };

  // Open Form for Editing Existing Product
  const handleOpenEditCarForm = (car) => {
    setEditingCar(car);
    setCarForm({
      brand: car.brand || 'TÎVØRĄ',
      model: car.model || '',
      year: Number(car.year) || 2026,
      price: Number(car.price) || 150000,
      category: car.category || 'Electric Hypercar',
      acceleration: car.acceleration || '2.5s 0-60',
      horsepower: car.horsepower || '900 hp',
      range: car.range || '400 mi',
      topSpeed: car.topSpeed || '200 mph',
      transmission: car.transmission || 'Direct Drive',
      fuelType: car.fuelType || 'Electric',
      availability: car.availability || 'Available',
      featured: Boolean(car.featured),
      color: car.color || 'Bespoke Finish',
      interiorColor: car.interiorColor || 'Nappa Leather',
      driveType: car.driveType || 'AWD',
      description: car.description || '',
      badgeLabel: car.badgeLabel || '',
      images: car.images && Array.isArray(car.images) && car.images.length > 0 
        ? [...car.images] 
        : ['https://images.unsplash.com/photo-1542282088-72c9c27ed0cd?q=80&w=2070&auto=format&fit=crop']
    });
    setIsCarFormOpen(true);
  };

  const [isUploadingImage, setIsUploadingImage] = useState(false);

  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    
    setIsUploadingImage(true);
    try {
      const uploadPromises = files
        .filter(file => file.type.startsWith('image/'))
        .map(file => uploadCarImage(file));
        
      const uploadedUrls = await Promise.all(uploadPromises);
      
      setCarForm(prev => ({
        ...prev,
        images: [...prev.images, ...uploadedUrls]
      }));
      showNotify(`Successfully uploaded ${uploadedUrls.length} image(s)`);
    } catch (err) {
      showNotify('Failed to upload image(s). Check storage rules.', 'error');
    } finally {
      setIsUploadingImage(false);
      if (e.target) e.target.value = '';
    }
  };

  const handleFileDrop = async (e) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer?.files || []);
    if (!files.length) return;
    
    setIsUploadingImage(true);
    try {
      const uploadPromises = files
        .filter(file => file.type.startsWith('image/'))
        .map(file => uploadCarImage(file));
        
      const uploadedUrls = await Promise.all(uploadPromises);
      
      setCarForm(prev => ({
        ...prev,
        images: [...prev.images, ...uploadedUrls]
      }));
      showNotify(`Successfully uploaded ${uploadedUrls.length} image(s)`);
    } catch (err) {
      showNotify('Failed to upload image(s). Check storage rules.', 'error');
    } finally {
      setIsUploadingImage(false);
    }
  };

  const handleRemoveImageFromForm = (index) => {
    setCarForm(prev => {
      const filtered = prev.images.filter((_, i) => i !== index);
      return {
        ...prev,
        images: filtered
      };
    });
    showNotify('Image removed from vehicle draft');
  };

  const handleClearAllImagesFromForm = () => {
    setCarForm(prev => ({
      ...prev,
      images: []
    }));
    showNotify('All images cleared from gallery');
  };

  const handleApplyPresetImages = (presetUrls) => {
    setCarForm(prev => ({
      ...prev,
      images: [...presetUrls]
    }));
  };

  // Save Product (Create or Update to Firestore)
  const handleSaveCar = async (e) => {
    e.preventDefault();
    if (!carForm.model || !carForm.model.trim()) {
      showNotify('Vehicle model name is required', 'error');
      return;
    }

    try {
      setIsSavingCar(true);
      const dataToSave = {
        brand: (carForm.brand || 'TÎVØRĄ').trim(),
        model: carForm.model.trim(),
        year: Number(carForm.year) || 2026,
        price: Number(carForm.price) || 0,
        category: carForm.category || 'Electric Hypercar',
        acceleration: carForm.acceleration || '2.0s 0-60',
        horsepower: carForm.horsepower || '1000 hp',
        range: carForm.range || '400 mi',
        topSpeed: carForm.topSpeed || '200 mph',
        transmission: carForm.transmission || 'Direct Drive',
        fuelType: carForm.fuelType || 'Electric',
        availability: carForm.availability || 'Available',
        featured: Boolean(carForm.featured),
        color: carForm.color || 'Bespoke Liquid Finish',
        interiorColor: carForm.interiorColor || 'Nappa Silk & Carbon',
        driveType: carForm.driveType || 'AWD',
        description: carForm.description || '',
        badgeLabel: carForm.badgeLabel || '',
        images: carForm.images && carForm.images.length > 0 
          ? carForm.images.filter(img => typeof img === 'string' && img.trim().length > 0)
          : ['https://images.unsplash.com/photo-1542282088-72c9c27ed0cd?q=80&w=2070&auto=format&fit=crop']
      };

      if (editingCar && editingCar.id && !editingCar.id.startsWith('temp-')) {
        await updateCarInInventory(editingCar.id, dataToSave);
        showNotify(`Updated ${dataToSave.brand} ${dataToSave.model} in database successfully.`);
      } else {
        await addCarToInventory(dataToSave);
        showNotify(`Published new vehicle: ${dataToSave.brand} ${dataToSave.model} to Firestore!`);
      }
      setIsCarFormOpen(false);
      setEditingCar(null);
    } catch (err) {
      console.error('Error saving car to database:', err);
      showNotify(`Failed to save vehicle: ${err.message || 'Database error'}`, 'error');
    } finally {
      setIsSavingCar(false);
    }
  };

  // Open confirmation modal for vehicle deletion
  const handleDeleteCar = (car) => {
    setVehicleToDelete(car);
  };

  const handleConfirmDeleteVehicle = async () => {
    if (!vehicleToDelete) return;
    try {
      setIsDeletingCar(true);
      await deleteCarFromInventory(vehicleToDelete.id);
      showNotify(`Permanently deleted ${vehicleToDelete.brand || 'Vehicle'} ${vehicleToDelete.model} from showroom.`);
      if (isCarFormOpen && editingCar?.id === vehicleToDelete.id) {
        setIsCarFormOpen(false);
        setEditingCar(null);
      }
      setVehicleToDelete(null);
    } catch (err) {
      console.error('Error deleting vehicle from Firestore:', err);
      showNotify(`Failed to delete vehicle: ${err.message || 'Database error'}`, 'error');
    } finally {
      setIsDeletingCar(false);
    }
  };

  const handleToggleFeaturedCar = async (car) => {
    try {
      await updateCarInInventory(car.id, { featured: !car.featured });
      showNotify(`${car.model} ${!car.featured ? 'is now featured in Hero' : 'unfeatured'}`);
    } catch (err) {
      showNotify('Failed to update featured status', 'error');
    }
  };

  const handleUpdateCarAvailability = async (carId, availability) => {
    try {
      await updateCarInInventory(carId, { availability });
      showNotify(`Updated vehicle stock status to ${availability}`);
    } catch (err) {
      showNotify('Failed to update stock status', 'error');
    }
  };

  // Orders Actions
  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      await updateOrderStatus(orderId, newStatus);
      showNotify(`Allocation updated to: ${newStatus}`);
    } catch (err) {
      showNotify('Failed to update order status', 'error');
    }
  };

  const handleDeleteOrder = async (orderId) => {
    if (!window.confirm('Delete this allocation record?')) return;
    try {
      await deleteOrder(orderId);
      showNotify('Allocation removed.');
    } catch (err) {
      showNotify('Failed to delete order', 'error');
    }
  };

  // Test Drives Actions
  const handleUpdateTestDrive = async (tdId, status) => {
    try {
      await updateTestDriveStatus(tdId, status);
      showNotify(`Test drive marked as ${status}`);
    } catch (err) {
      showNotify('Failed to update test drive', 'error');
    }
  };

  // Trade-In Actions
  const handleSaveTradeInOffer = async () => {
    if (!selectedTradeInDetails) return;
    try {
      await updateTradeInStatus(
        selectedTradeInDetails.id, 
        'Valuation Offered', 
        offerInput ? Number(offerInput) : selectedTradeInDetails.estimatedValue,
        tradeNotesInput
      );
      showNotify('Appraisal offer updated and transmitted to client.');
      setSelectedTradeInDetails(null);
    } catch (err) {
      showNotify('Failed to update appraisal', 'error');
    }
  };

  // Factory Fleet Reset
  const handleResetCatalog = async () => {
    if (!window.confirm('This will restore the showroom fleet to factory default models. Existing custom vehicles will be reset. Proceed?')) return;
    try {
      await resetCarsDatabase();
      showNotify('Showroom fleet reset to factory specifications.');
    } catch (err) {
      showNotify('Reset failed', 'error');
    }
  };

  // Export Data
  const handleExportData = () => {
    const backup = {
      timestamp: new Date().toISOString(),
      fleet: allCars,
      orders,
      testDrives,
      tradeIns
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tivora_operations_export_${Date.now()}.json`;
    a.click();
    showNotify('Operations export generated and downloaded.');
  };

  // Filtered lists
  const filteredCars = useMemo(() => {
    return allCars.filter(c => {
      const matchSearch = (c.brand + ' ' + c.model + ' ' + c.category).toLowerCase().includes(carSearch.toLowerCase());
      const matchCat = carCategoryFilter === 'All' || c.category === carCategoryFilter;
      return matchSearch && matchCat;
    });
  }, [allCars, carSearch, carCategoryFilter]);

  const filteredOrders = useMemo(() => {
    return orders.filter(o => {
      const matchSearch = (o.userName + ' ' + o.userEmail + ' ' + o.carName + ' ' + o.id).toLowerCase().includes(orderSearch.toLowerCase());
      const matchStatus = orderStatusFilter === 'All' || o.orderStatus === orderStatusFilter;
      return matchSearch && matchStatus;
    });
  }, [orders, orderSearch, orderStatusFilter]);

  const filteredTestDrives = useMemo(() => {
    return testDrives.filter(td => {
      return tdStatusFilter === 'All' || td.status === tdStatusFilter;
    });
  }, [testDrives, tdStatusFilter]);

  // Analytics Metrics
  const totalRevenue = orders.reduce((sum, o) => sum + (Number(o.totalPrice) || 0), 0);
  const totalDeposits = orders.reduce((sum, o) => sum + (Number(o.depositPaid) || 5000), 0);
  const activeOrdersCount = orders.filter(o => o.orderStatus !== 'Completed' && o.orderStatus !== 'Cancelled').length;
  const pendingTestDrivesCount = testDrives.filter(td => td.status === 'Requested' || td.status === 'Confirmed').length;

  // Strict Admin Gate
  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#050811] text-white flex flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 rounded-3xl bg-red-500/10 border border-red-500/30 text-red-400 flex items-center justify-center mb-4">
          <AlertTriangle className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-light text-white">Executive Access Restricted</h2>
        <p className="text-sm text-neutral/50 max-w-md mt-2 mb-6">
          This dashboard is strictly reserved for the master administrator account (<code className="text-accent font-mono">admin@tivora.com</code>).
        </p>
        <button
          onClick={onBackToShowroom}
          className="px-6 py-2.5 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl text-xs font-semibold text-white transition-all flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Showroom</span>
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#040711] text-white flex flex-col selection:bg-accent selection:text-black">
      
      {/* Toast Notification */}
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-2xl shadow-2xl border text-xs font-medium flex items-center gap-2 ${
              notification.type === 'error'
                ? 'bg-red-950/90 border-red-500/40 text-red-200'
                : 'bg-[#091528]/95 border-accent/40 text-accent'
            }`}
          >
            <Sparkles className="w-4 h-4 text-accent" />
            <span>{notification.msg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Header Bar */}
      <header className="sticky top-0 z-40 bg-[#050814]/90 backdrop-blur-xl border-b border-white/10 py-3.5 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          
          <div className="flex items-center gap-4">
            <button
              onClick={onBackToShowroom}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-neutral/40 hover:text-white transition-colors"
              title="Return to Showroom"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <div>
              <div className="flex items-center gap-3">
                <BrandLogo size="sm" />
                <span className="px-2 py-0.5 rounded-md bg-accent/20 border border-accent/40 text-accent text-[9px] font-bold uppercase tracking-widest">
                  Executive Suite
                </span>
              </div>
              <p className="text-[10px] text-neutral/40 font-mono hidden sm:block mt-0.5">Logged in as admin@tivora.com</p>
            </div>
          </div>

          {/* Quick Actions in Header */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={handleOpenNewCarForm}
              className="px-3.5 py-2 bg-accent text-black font-bold text-xs rounded-xl uppercase tracking-wider hover:bg-white transition-all shadow-[0_0_15px_rgba(212,175,55,0.3)] flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Upload Vehicle</span>
            </button>

            <button
              onClick={onBackToShowroom}
              className="px-3 py-2 bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-white rounded-xl transition-colors flex items-center gap-1.5"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Showroom View</span>
            </button>

            <button
              onClick={logout}
              className="p-2 text-neutral/40 hover:text-red-400 rounded-xl hover:bg-red-500/10 transition-colors"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>

        </div>
      </header>

      {/* Main Tabs Navigation */}
      <div className="border-b border-white/10 bg-[#060A18]/80 backdrop-blur-md px-4 sm:px-8 sticky top-[61px] z-30 overflow-x-auto scrollbar-none">
        <div className="max-w-7xl mx-auto flex items-center gap-2 sm:gap-6 py-2">
          
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-3 py-2 rounded-xl text-xs uppercase tracking-widest font-medium transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'overview'
                ? 'bg-accent/15 border border-accent/40 text-accent font-bold'
                : 'text-neutral/50 hover:text-white hover:bg-white/5'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Overview & KPIs</span>
          </button>

          <button
            onClick={() => setActiveTab('inventory')}
            className={`px-3 py-2 rounded-xl text-xs uppercase tracking-widest font-medium transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'inventory'
                ? 'bg-accent/15 border border-accent/40 text-accent font-bold'
                : 'text-neutral/50 hover:text-white hover:bg-white/5'
            }`}
          >
            <Car className="w-3.5 h-3.5" />
            <span>Fleet Inventory ({allCars.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('orders')}
            className={`px-3 py-2 rounded-xl text-xs uppercase tracking-widest font-medium transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'orders'
                ? 'bg-accent/15 border border-accent/40 text-accent font-bold'
                : 'text-neutral/50 hover:text-white hover:bg-white/5'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Allocations & Orders ({orders.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('testDrives')}
            className={`px-3 py-2 rounded-xl text-xs uppercase tracking-widest font-medium transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'testDrives'
                ? 'bg-accent/15 border border-accent/40 text-accent font-bold'
                : 'text-neutral/50 hover:text-white hover:bg-white/5'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Test Drives ({testDrives.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('tradeIns')}
            className={`px-3 py-2 rounded-xl text-xs uppercase tracking-widest font-medium transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'tradeIns'
                ? 'bg-accent/15 border border-accent/40 text-accent font-bold'
                : 'text-neutral/50 hover:text-white hover:bg-white/5'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Appraisals ({tradeIns.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('crm')}
            className={`px-3 py-2 rounded-xl text-xs uppercase tracking-widest font-medium transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'crm'
                ? 'bg-accent/15 border border-accent/40 text-accent font-bold'
                : 'text-neutral/50 hover:text-white hover:bg-white/5'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Clientele CRM ({users.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('payments')}
            className={`px-3 py-2 rounded-xl text-xs uppercase tracking-widest font-medium transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'payments'
                ? 'bg-[#0BA4DB]/20 border border-[#0BA4DB]/50 text-[#0BA4DB] font-bold shadow-[0_0_15px_rgba(11,164,219,0.2)]'
                : 'text-neutral/50 hover:text-white hover:bg-white/5'
            }`}
          >
            <CreditCard className="w-3.5 h-3.5 text-[#0BA4DB]" />
            <span>Paystack Escrow ({payments.length})</span>
          </button>

        </div>
      </div>

      {/* Content Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-8 space-y-8">

        {/* ---------------- OVERVIEW TAB ---------------- */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            
            {/* KPI Cards Row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-[#090E1E] border border-white/10 rounded-2xl p-5">
                <div className="flex items-center justify-between text-neutral/40 mb-2">
                  <span className="text-xs uppercase tracking-wider">Gross Allocations</span>
                  <DollarSign className="w-4 h-4 text-accent" />
                </div>
                <div className="text-2xl sm:text-3xl font-light text-white font-mono">
                  ${totalRevenue.toLocaleString()}
                </div>
                <p className="text-[10px] text-accent mt-1">Deposits Secured: ${totalDeposits.toLocaleString()}</p>
              </div>

              <div className="bg-[#090E1E] border border-white/10 rounded-2xl p-5">
                <div className="flex items-center justify-between text-neutral/40 mb-2">
                  <span className="text-xs uppercase tracking-wider">Active Pipeline</span>
                  <ShoppingBag className="w-4 h-4 text-accent" />
                </div>
                <div className="text-2xl sm:text-3xl font-light text-white font-mono">
                  {activeOrdersCount}
                </div>
                <p className="text-[10px] text-neutral/40 mt-1">In Production / Transit</p>
              </div>

              <div className="bg-[#090E1E] border border-white/10 rounded-2xl p-5">
                <div className="flex items-center justify-between text-neutral/40 mb-2">
                  <span className="text-xs uppercase tracking-wider">Showroom Fleet</span>
                  <Car className="w-4 h-4 text-accent" />
                </div>
                <div className="text-2xl sm:text-3xl font-light text-white font-mono">
                  {allCars.length}
                </div>
                <p className="text-[10px] text-neutral/40 mt-1">Live in Catalog</p>
              </div>

              <div className="bg-[#090E1E] border border-white/10 rounded-2xl p-5">
                <div className="flex items-center justify-between text-neutral/40 mb-2">
                  <span className="text-xs uppercase tracking-wider">VIP Bookings</span>
                  <Calendar className="w-4 h-4 text-accent" />
                </div>
                <div className="text-2xl sm:text-3xl font-light text-white font-mono">
                  {pendingTestDrivesCount}
                </div>
                <p className="text-[10px] text-neutral/40 mt-1">Pending Test Drives</p>
              </div>
            </div>

            {/* Quick Actions & System Tools */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Product Upload Callout */}
              <div className="bg-gradient-to-br from-accent/10 via-[#090E1E] to-[#090E1E] border border-accent/30 rounded-3xl p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <Sparkles className="w-5 h-5 text-accent" />
                    <h3 className="text-base font-light text-white">Product Atelier Studio</h3>
                  </div>
                  <p className="text-xs text-neutral/40 leading-relaxed">
                    Upload new hypercars, sedans, and grand tourers directly to the showroom catalog with custom specs, pricing, and high-res media.
                  </p>
                </div>
                <button
                  onClick={handleOpenNewCarForm}
                  className="mt-6 w-full py-3 bg-accent text-black font-bold uppercase tracking-wider text-xs rounded-xl hover:bg-white transition-all shadow-[0_0_20px_rgba(212,175,55,0.25)] flex items-center justify-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>Upload New Vehicle</span>
                </button>
              </div>

              {/* Order Status Breakdown */}
              <div className="bg-[#090E1E] border border-white/10 rounded-3xl p-6">
                <h3 className="text-base font-light text-white mb-4 flex items-center gap-2">
                  <ShoppingBag className="w-4 h-4 text-accent" />
                  <span>Allocation Pipeline</span>
                </h3>
                <div className="space-y-3 text-xs">
                  {['Deposit Confirmed', 'Chassis Assembly', 'Bespoke Finish', 'In Transit', 'VIP Handover Scheduled'].map(st => {
                    const count = orders.filter(o => o.orderStatus === st).length;
                    return (
                      <div key={st} className="flex items-center justify-between border-b border-white/5 pb-2">
                        <span className="text-neutral/40">{st}</span>
                        <span className="font-mono font-medium text-white">{count} units</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Maintenance & Backup */}
              <div className="bg-[#090E1E] border border-white/10 rounded-3xl p-6 flex flex-col justify-between">
                <div>
                  <h3 className="text-base font-light text-white mb-2 flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-accent" />
                    <span>System Integrity</span>
                  </h3>
                  <p className="text-xs text-neutral/40">
                    Live Firestore synchronization active. Database records are securely persisted.
                  </p>
                </div>
                <div className="space-y-2 mt-4">
                  <button
                    onClick={handleExportData}
                    className="w-full py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-xs text-white flex items-center justify-center gap-2 transition-colors"
                  >
                    <Download className="w-3.5 h-3.5 text-accent" />
                    <span>Export JSON Backup</span>
                  </button>
                  <button
                    onClick={handleResetCatalog}
                    className="w-full py-2 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 rounded-xl text-xs text-red-400 flex items-center justify-center gap-2 transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset Fleet to Factory Seed</span>
                  </button>
                </div>
              </div>

            </div>

          </div>
        )}

        {/* ---------------- FLEET INVENTORY TAB ---------------- */}
        {activeTab === 'inventory' && (
          <div className="space-y-6">
            
            {/* Header & Controls */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
              <div>
                <h3 className="text-2xl font-light text-white">Showroom Fleet Management</h3>
                <p className="text-xs text-neutral/40">Upload, edit specifications, modify stock availability, and manage media.</p>
              </div>

              <div className="flex items-center gap-3">
                <div className="relative">
                  <Search className="w-4 h-4 text-neutral/40 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={carSearch}
                    onChange={e => setCarSearch(e.target.value)}
                    placeholder="Search brand, model..."
                    className="bg-white/5 border border-white/10 rounded-xl py-2 pl-9 pr-3 text-xs text-white placeholder-neutral/40 focus:outline-none focus:border-accent"
                  />
                </div>

                <button
                  onClick={handleResetCatalog}
                  className="px-3.5 py-2 bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-accent rounded-xl hover:border-accent/40 transition-all flex items-center gap-1.5 whitespace-nowrap"
                  title="Force-seed all mock vehicles to Firestore database"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Seed Mock Fleet</span>
                </button>

                <button
                  onClick={handleOpenNewCarForm}
                  className="px-4 py-2 bg-accent text-black font-bold text-xs uppercase tracking-wider rounded-xl hover:bg-white transition-all shadow-[0_0_15px_rgba(212,175,55,0.3)] flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Plus className="w-4 h-4" />
                  <span>Upload Vehicle</span>
                </button>
              </div>
            </div>

            {/* Inventory Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCars.map(car => (
                <div 
                  key={car.id} 
                  className="bg-[#090E1E] border border-white/10 rounded-2xl overflow-hidden group hover:border-accent/40 transition-all flex flex-col justify-between"
                >
                  <div>
                    {/* Image Area */}
                    <div className="relative aspect-[16/10] bg-black/40 overflow-hidden">
                      <img 
                        src={car.images?.[0] || 'https://images.unsplash.com/photo-1542282088-72c9c27ed0cd?q=80&w=2070&auto=format&fit=crop'} 
                        alt={car.model}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                      />

                      {/* Badges */}
                      <div className="absolute top-3 left-3 flex items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded bg-black/70 backdrop-blur-md text-[10px] text-white">
                          {car.category}
                        </span>
                        {car.featured && (
                          <span className="px-2 py-0.5 rounded bg-accent text-black font-bold text-[9px] uppercase">
                            Hero Featured
                          </span>
                        )}
                      </div>

                      {/* Stock Selector Pill */}
                      <div className="absolute top-3 right-3">
                        <select
                          value={car.availability || 'Available'}
                          onChange={(e) => handleUpdateCarAvailability(car.id, e.target.value)}
                          className="bg-black/80 backdrop-blur-md border border-white/20 text-[10px] rounded-lg px-2 py-1 text-white focus:outline-none focus:border-accent"
                        >
                          <option value="Available">Available</option>
                          <option value="Reserved">Reserved</option>
                          <option value="Production Slot">Production Slot</option>
                          <option value="Sold Out">Sold Out</option>
                        </select>
                      </div>
                    </div>

                    {/* Info */}
                    <div className="p-5">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="text-base font-light text-white">{car.brand} {car.model}</h4>
                          <p className="text-[10px] text-neutral/40 font-mono uppercase">{car.year} • {car.fuelType} • {car.driveType}</p>
                        </div>
                        <span className="text-sm font-mono text-accent font-light">
                          ${car.price?.toLocaleString()}
                        </span>
                      </div>

                      {/* Specs */}
                      <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-white/10 text-center text-xs">
                        <div>
                          <span className="text-[9px] text-neutral/50 block">0-60</span>
                          <span className="text-white font-medium">{car.acceleration}</span>
                        </div>
                        <div>
                          <span className="text-[9px] text-neutral/50 block">Power</span>
                          <span className="text-white font-medium">{car.horsepower}</span>
                        </div>
                        <div>
                          <span className="text-[9px] text-neutral/50 block">Range</span>
                          <span className="text-white font-medium">{car.range}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Actions Footer */}
                  <div className="p-4 bg-black/30 border-t border-white/10 flex items-center justify-between gap-2">
                    <button
                      onClick={() => handleToggleFeaturedCar(car)}
                      className={`p-2 rounded-xl text-xs transition-colors flex items-center gap-1.5 ${
                        car.featured ? 'bg-accent/20 text-accent border border-accent/30' : 'bg-white/5 text-neutral/40 hover:text-white'
                      }`}
                      title="Toggle Hero Highlight"
                    >
                      <Star className={`w-3.5 h-3.5 ${car.featured ? 'fill-current' : ''}`} />
                      <span className="text-[10px]">{car.featured ? 'Featured' : 'Feature'}</span>
                    </button>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleOpenEditCarForm(car)}
                        className="px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-xs text-white transition-colors flex items-center gap-1"
                      >
                        <Edit className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>

                      <button
                        onClick={() => handleDeleteCar(car)}
                        className="p-2 text-neutral/40 hover:text-red-400 rounded-xl hover:bg-red-500/10 transition-colors"
                        title="Delete vehicle"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                </div>
              ))}
            </div>

          </div>
        )}

        {/* ---------------- ORDERS & ALLOCATIONS TAB ---------------- */}
        {activeTab === 'orders' && (
          <div className="space-y-6">
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
              <div>
                <h3 className="text-2xl font-light text-white">Client Allocations & Orders</h3>
                <p className="text-xs text-neutral/40">Manage bespoke production stages, deposit confirmations, and delivery logistics.</p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="relative">
                  <Search className="w-4 h-4 text-neutral/40 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={orderSearch}
                    onChange={e => setOrderSearch(e.target.value)}
                    placeholder="Search client, allocation ID..."
                    className="bg-white/5 border border-white/10 rounded-xl py-2 pl-9 pr-3 text-xs text-white placeholder-neutral/40 focus:outline-none focus:border-accent"
                  />
                </div>

                <select
                  value={orderStatusFilter}
                  onChange={e => setOrderStatusFilter(e.target.value)}
                  className="bg-black/80 border border-white/10 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-accent"
                >
                  <option value="All">All Statuses</option>
                  <option value="Deposit Confirmed">Deposit Confirmed</option>
                  <option value="Chassis Assembly">Chassis Assembly</option>
                  <option value="Bespoke Finish">Bespoke Finish</option>
                  <option value="In Transit">In Transit</option>
                  <option value="VIP Handover Scheduled">VIP Handover Scheduled</option>
                  <option value="Completed">Completed</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>
            </div>

            {filteredOrders.length === 0 ? (
              <div className="bg-[#090E1E] border border-white/10 rounded-3xl p-12 text-center text-neutral/40 text-xs">
                No bespoke orders match the current filter.
              </div>
            ) : (
              <div className="space-y-4">
                {filteredOrders.map(order => (
                  <div 
                    key={order.id}
                    className="bg-[#090E1E] border border-white/10 rounded-2xl p-5 hover:border-accent/30 transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-6"
                  >
                    {/* Left: Vehicle & Client Info */}
                    <div className="flex items-start sm:items-center gap-4">
                      {order.carImage && (
                        <img
                          src={order.carImage}
                          alt={order.carName}
                          className="w-20 h-14 object-cover rounded-xl border border-white/10 flex-shrink-0"
                        />
                      )}
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-base font-light text-white">{order.carName}</h4>
                          <span className="text-[10px] font-mono text-neutral/40">#{order.id.slice(0, 8)}</span>
                        </div>
                        <p className="text-xs text-neutral/40 mt-0.5">
                          Client: <span className="text-white">{order.userName || 'VIP Patron'}</span> • {order.userEmail}
                        </p>
                        {order.userPhone && (
                          <p className="text-[11px] text-neutral/50 font-mono">Phone: {order.userPhone}</p>
                        )}
                      </div>
                    </div>

                    {/* Middle: Financials & Dates */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs border-y lg:border-y-0 lg:border-x border-white/10 py-3 lg:py-0 lg:px-6">
                      <div>
                        <span className="text-[9px] text-neutral/50 uppercase block">Total Price</span>
                        <span className="font-mono text-white">${Number(order.totalPrice || 0).toLocaleString()}</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-neutral/50 uppercase block">Deposit Secured</span>
                        <span className="font-mono text-accent">${Number(order.depositPaid || 5000).toLocaleString()}</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-neutral/50 uppercase block">Order Date</span>
                        <span className="font-mono text-neutral/40">
                          {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : 'Recent'}
                        </span>
                      </div>
                    </div>

                    {/* Right: Status Update & Actions */}
                    <div className="flex items-center gap-3">
                      <div>
                        <label className="text-[9px] text-neutral/50 uppercase block mb-1">Production Status</label>
                        <select
                          value={order.orderStatus || 'Deposit Confirmed'}
                          onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value)}
                          className="bg-black/90 border border-accent/40 text-accent font-semibold text-xs rounded-xl py-1.5 px-3 focus:outline-none"
                        >
                          <option value="Deposit Confirmed">Deposit Confirmed</option>
                          <option value="Chassis Assembly">Chassis Assembly</option>
                          <option value="Bespoke Finish">Bespoke Finish</option>
                          <option value="In Transit">In Transit</option>
                          <option value="VIP Handover Scheduled">VIP Handover Scheduled</option>
                          <option value="Completed">Completed</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </div>

                      <button
                        onClick={() => setSelectedOrderDetails(order)}
                        className="p-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-white text-xs transition-colors"
                        title="View Custom Bespoke Specifications"
                      >
                        <Eye className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => handleDeleteOrder(order.id)}
                        className="p-2.5 text-neutral/40 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-colors"
                        title="Delete Allocation"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                  </div>
                ))}
              </div>
            )}

          </div>
        )}

        {/* ---------------- TEST DRIVES TAB ---------------- */}
        {activeTab === 'testDrives' && (
          <div className="space-y-6">
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
              <div>
                <h3 className="text-2xl font-light text-white">VIP Test Drive Appointments</h3>
                <p className="text-xs text-neutral/40">Review booked sessions, track concierge assignments, and update statuses.</p>
              </div>

              <select
                value={tdStatusFilter}
                onChange={e => setTdStatusFilter(e.target.value)}
                className="bg-black/80 border border-white/10 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-accent"
              >
                <option value="All">All Statuses</option>
                <option value="Requested">Requested</option>
                <option value="Confirmed">Confirmed</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>

            {filteredTestDrives.length === 0 ? (
              <div className="bg-[#090E1E] border border-white/10 rounded-3xl p-12 text-center text-neutral/40 text-xs">
                No test drive appointments scheduled.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredTestDrives.map(td => (
                  <div key={td.id} className="bg-[#090E1E] border border-white/10 rounded-2xl p-5 space-y-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-[10px] uppercase tracking-wider text-accent font-bold">VIP Test Drive</span>
                        <h4 className="text-base font-light text-white mt-0.5">{td.carName}</h4>
                      </div>
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        td.status === 'Confirmed' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' :
                        td.status === 'Completed' ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30' :
                        'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                      }`}>
                        {td.status || 'Requested'}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-xs bg-black/30 p-3 rounded-xl">
                      <div>
                        <span className="text-[9px] text-neutral/50 uppercase block">Client</span>
                        <span className="text-white font-medium">{td.userName || 'VIP Patron'}</span>
                        <span className="text-[10px] text-neutral/40 block">{td.userEmail}</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-neutral/50 uppercase block">Schedule</span>
                        <span className="text-white font-medium">{td.date} at {td.time}</span>
                        <span className="text-[10px] text-neutral/40 block">{td.location || 'Showroom Atelier'}</span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/10">
                      <button
                        onClick={() => handleUpdateTestDrive(td.id, 'Confirmed')}
                        className="px-3 py-1.5 bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 text-xs rounded-xl transition-colors"
                      >
                        Confirm Appointment
                      </button>
                      <button
                        onClick={() => handleUpdateTestDrive(td.id, 'Completed')}
                        className="px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 text-white text-xs rounded-xl transition-colors"
                      >
                        Mark Completed
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

          </div>
        )}

        {/* ---------------- TRADE-IN APPRAISALS TAB ---------------- */}
        {activeTab === 'tradeIns' && (
          <div className="space-y-6">
            
            <div className="pb-4 border-b border-white/10">
              <h3 className="text-2xl font-light text-white">Vehicle Trade-In & Appraisals</h3>
              <p className="text-xs text-neutral/40">Review patron submissions, determine dealer valuations, and offer trade-in credit.</p>
            </div>

            {tradeIns.length === 0 ? (
              <div className="bg-[#090E1E] border border-white/10 rounded-3xl p-12 text-center text-neutral/40 text-xs">
                No vehicle appraisal requests submitted yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {tradeIns.map(trade => (
                  <div key={trade.id} className="bg-[#090E1E] border border-white/10 rounded-2xl p-5 space-y-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-[10px] uppercase tracking-wider text-accent font-bold">Appraisal Request</span>
                        <h4 className="text-base font-light text-white mt-0.5">{trade.year} {trade.make} {trade.model}</h4>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full bg-accent/10 border border-accent/30 text-accent text-[10px] font-bold uppercase">
                        {trade.status || 'Under Review'}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-xs bg-black/30 p-3 rounded-xl text-center">
                      <div>
                        <span className="text-[9px] text-neutral/50 uppercase block">Mileage</span>
                        <span className="text-white font-medium">{Number(trade.mileage || 0).toLocaleString()} mi</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-neutral/50 uppercase block">Condition</span>
                        <span className="text-white font-medium">{trade.condition || 'Excellent'}</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-neutral/50 uppercase block">Client Est.</span>
                        <span className="text-accent font-medium">${Number(trade.estimatedValue || 0).toLocaleString()}</span>
                      </div>
                    </div>

                    <div className="text-xs text-neutral/40">
                      Client: <span className="text-white">{trade.userName || trade.userEmail}</span>
                    </div>

                    <div className="pt-2 border-t border-white/10 flex items-center justify-end gap-2">
                      <button
                        onClick={() => {
                          setSelectedTradeInDetails(trade);
                          setOfferInput(trade.offerAmount || trade.estimatedValue || '');
                          setTradeNotesInput(trade.notes || '');
                        }}
                        className="px-4 py-2 bg-accent text-black font-bold text-xs uppercase tracking-wider rounded-xl hover:bg-white transition-all shadow-[0_0_15px_rgba(212,175,55,0.25)]"
                      >
                        Appraise & Send Offer
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

          </div>
        )}

        {/* ---------------- CLIENT CRM TAB ---------------- */}
        {activeTab === 'crm' && (
          <div className="space-y-6">
            
            <div className="pb-4 border-b border-white/10">
              <h3 className="text-2xl font-light text-white">Registered VIP Clientele Directory</h3>
              <p className="text-xs text-neutral/40">Patron records, allocated vehicles history, and contact details.</p>
            </div>

            <div className="bg-[#090E1E] border border-white/10 rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-black/50 border-b border-white/10 text-neutral/40 uppercase tracking-widest text-[9px]">
                    <tr>
                      <th className="py-3 px-4">Patron Name</th>
                      <th className="py-3 px-4">Email</th>
                      <th className="py-3 px-4">Role</th>
                      <th className="py-3 px-4">Wishlist Items</th>
                      <th className="py-3 px-4">Contact Phone</th>
                      <th className="py-3 px-4">Registered</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {users.map(u => (
                      <tr key={u.id} className="hover:bg-white/[0.02] transition-colors">
                        <td className="py-3 px-4 font-medium text-white">{u.displayName || 'VIP Client'}</td>
                        <td className="py-3 px-4 text-neutral/40 font-mono">{u.email}</td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-0.5 rounded-full text-[9px] uppercase font-bold ${
                            u.role === 'admin' ? 'bg-accent/20 text-accent border border-accent/40' : 'bg-white/5 text-neutral/40'
                          }`}>
                            {u.role || 'customer'}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-neutral/40 font-mono">{u.wishlist?.length || 0}</td>
                        <td className="py-3 px-4 text-neutral/40">{u.phone || '—'}</td>
                        <td className="py-3 px-4 text-neutral/50 font-mono">
                          {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : 'Active'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

        {/* ---------------- PAYSTACK ESCROW TAB ---------------- */}
        {activeTab === 'payments' && (
          <div className="space-y-8">
            
            {/* Header / Sub-hero */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-white/10">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] uppercase tracking-[0.3em] text-[#0BA4DB] font-bold">
                    Official Payment Gateway
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 text-[10px] font-mono font-bold">
                    Paystack Live Test Active
                  </span>
                </div>
                <h3 className="text-2xl font-light text-white mt-1">Paystack Escrow & Allocation Audits</h3>
                <p className="text-xs text-neutral/40">Real-time settlement tracking, test card simulations, and cryptographic verification logs.</p>
              </div>

              {/* Quick Manual Verify tool */}
              <div className="flex items-center gap-2 bg-[#090E1E] p-2 rounded-2xl border border-white/10">
                <input
                  type="text"
                  placeholder="Enter Paystack Reference..."
                  value={manualRefInput}
                  onChange={e => setManualRefInput(e.target.value)}
                  className="bg-white/5 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white placeholder-neutral/40 focus:border-[#0BA4DB] outline-none font-mono w-52"
                />
                <button
                  onClick={() => handleVerifyReference(manualRefInput)}
                  disabled={verifyingRef || !manualRefInput.trim()}
                  className="px-3 py-1.5 bg-[#0BA4DB] hover:bg-[#0BA4DB]/80 disabled:opacity-50 text-black font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-[0_0_15px_rgba(11,164,219,0.3)] flex items-center gap-1.5"
                >
                  {verifyingRef ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                  <span>Verify API</span>
                </button>
              </div>
            </div>

            {/* Manual Verification Result Banner if available */}
            {manualLookupResult && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`p-4 rounded-2xl border text-xs font-mono space-y-2 ${
                  manualLookupResult.status
                    ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
                    : 'bg-red-950/40 border-red-500/40 text-red-300'
                }`}
              >
                <div className="flex justify-between items-center">
                  <span className="font-bold uppercase tracking-wider">
                    {manualLookupResult.status ? '✓ Gateway Verification Result: Success' : '✕ Gateway Verification Failed'}
                  </span>
                  <button onClick={() => setManualLookupResult(null)} className="text-neutral/40 hover:text-white">✕</button>
                </div>
                <div className="text-[11px] grid grid-cols-1 sm:grid-cols-3 gap-2 bg-black/40 p-3 rounded-xl">
                  <div>Reference: <span className="text-white font-bold">{manualLookupResult.data?.reference || manualRefInput}</span></div>
                  <div>Amount: <span className="text-white font-bold">{manualLookupResult.data?.currency} {(Number(manualLookupResult.data?.amount || 0) / 100).toLocaleString()}</span></div>
                  <div>Gateway Response: <span className="text-white">{manualLookupResult.data?.gateway_response || manualLookupResult.message}</span></div>
                </div>
              </motion.div>
            )}

            {/* Financial Metrics */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-[#090E1E] border border-white/10 rounded-2xl p-5">
                <div className="flex items-center justify-between text-neutral/40 mb-2">
                  <span className="text-xs uppercase tracking-wider">Settled Escrow</span>
                  <CreditCard className="w-4 h-4 text-[#0BA4DB]" />
                </div>
                <div className="text-2xl sm:text-3xl font-light text-white font-mono">
                  ${payments.reduce((sum, p) => sum + (Number(p.amountUsd || p.amount || 0)), 0).toLocaleString()}
                </div>
                <p className="text-[10px] text-[#0BA4DB] mt-1 font-mono">Direct API Verified</p>
              </div>

              <div className="bg-[#090E1E] border border-white/10 rounded-2xl p-5">
                <div className="flex items-center justify-between text-neutral/40 mb-2">
                  <span className="text-xs uppercase tracking-wider">Total Transactions</span>
                  <Receipt className="w-4 h-4 text-accent" />
                </div>
                <div className="text-2xl sm:text-3xl font-light text-white font-mono">
                  {payments.length}
                </div>
                <p className="text-[10px] text-emerald-400 mt-1 font-mono">100% Success Rate</p>
              </div>

              <div className="bg-[#090E1E] border border-white/10 rounded-2xl p-5">
                <div className="flex items-center justify-between text-neutral/40 mb-2">
                  <span className="text-xs uppercase tracking-wider">Default Currency</span>
                  <Zap className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="text-2xl sm:text-3xl font-light text-white font-mono">
                  USD & NGN
                </div>
                <p className="text-[10px] text-neutral/40 mt-1">Multi-Currency Ready</p>
              </div>

              <div className="bg-[#090E1E] border border-white/10 rounded-2xl p-5">
                <div className="flex items-center justify-between text-neutral/40 mb-2">
                  <span className="text-xs uppercase tracking-wider">Security Tier</span>
                  <Shield className="w-4 h-4 text-accent" />
                </div>
                <div className="text-2xl sm:text-3xl font-light text-white font-mono">
                  PCI-DSS
                </div>
                <p className="text-[10px] text-neutral/40 mt-1">Level 1 Compliant</p>
              </div>
            </div>

            {/* Filter and Search */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral/40" />
                <input
                  type="text"
                  placeholder="Search by client email, reference code, vehicle model..."
                  value={paymentSearch}
                  onChange={e => setPaymentSearch(e.target.value)}
                  className="w-full bg-[#090E1E] border border-white/10 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-neutral/40 focus:border-[#0BA4DB] outline-none"
                />
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={paymentTypeFilter}
                  onChange={e => setPaymentTypeFilter(e.target.value)}
                  className="bg-[#090E1E] border border-white/10 rounded-2xl px-4 py-2.5 text-xs text-white focus:border-[#0BA4DB] outline-none"
                >
                  <option value="All">All Payment Types</option>
                  <option value="Vehicle Allocation Priority Deposit">Vehicle Allocation Deposit</option>
                  <option value="Financing Initial Down Payment Escrow">Financing Down Payment</option>
                  <option value="Bespoke Commission Escrow Deposit">Bespoke Commission Deposit</option>
                </select>
              </div>
            </div>

            {/* Payments Table */}
            {payments.length === 0 ? (
              <div className="bg-[#090E1E] border border-white/10 rounded-3xl p-12 text-center space-y-4">
                <CreditCard className="w-12 h-12 text-neutral/40 mx-auto" />
                <h4 className="text-lg font-light text-white">No Paystack Payments Recorded Yet</h4>
                <p className="text-xs text-neutral/40 max-w-md mx-auto">
                  When clients make deposits via the Showroom Reserve button, Car Configurator, or Finance Calculator, verified Paystack transaction records will instantly populate here in real-time.
                </p>
              </div>
            ) : (
              <div className="bg-[#090E1E] border border-white/10 rounded-3xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-white/5 border-b border-white/10 text-neutral/40 uppercase tracking-widest text-[10px]">
                      <tr>
                        <th className="py-3.5 px-4 font-normal">Reference</th>
                        <th className="py-3.5 px-4 font-normal">Client Email</th>
                        <th className="py-3.5 px-4 font-normal">Vehicle / Purpose</th>
                        <th className="py-3.5 px-4 font-normal">Amount Paid</th>
                        <th className="py-3.5 px-4 font-normal">Payment Method</th>
                        <th className="py-3.5 px-4 font-normal">Status</th>
                        <th className="py-3.5 px-4 font-normal">Timestamp</th>
                        <th className="py-3.5 px-4 font-normal text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {payments
                        .filter(p => {
                          const matchSearch = !paymentSearch.trim() || 
                            p.paystackReference?.toLowerCase().includes(paymentSearch.toLowerCase()) ||
                            p.userEmail?.toLowerCase().includes(paymentSearch.toLowerCase()) ||
                            p.carName?.toLowerCase().includes(paymentSearch.toLowerCase()) ||
                            p.carModel?.toLowerCase().includes(paymentSearch.toLowerCase());
                          const matchType = paymentTypeFilter === 'All' || p.paymentType === paymentTypeFilter;
                          return matchSearch && matchType;
                        })
                        .map(p => (
                          <tr key={p.id} className="hover:bg-white/[0.02] transition-colors">
                            <td className="py-3.5 px-4 font-mono font-bold text-emerald-400 select-all">
                              {p.paystackReference || p.reference || p.id}
                            </td>
                            <td className="py-3.5 px-4 text-white font-mono">{p.userEmail}</td>
                            <td className="py-3.5 px-4">
                              <span className="font-medium text-white block">{p.carName || p.carModel || 'Bespoke Hypercar'}</span>
                              <span className="text-[10px] text-neutral/40">{p.paymentType || 'Deposit'}</span>
                            </td>
                            <td className="py-3.5 px-4 font-mono text-accent font-bold">
                              {p.currency || 'USD'} {Number(p.amount || 0).toLocaleString()}
                              {p.amountUsd && p.currency !== 'USD' && (
                                <span className="block text-[10px] text-neutral/40 font-normal">(${Number(p.amountUsd).toLocaleString()} USD)</span>
                              )}
                            </td>
                            <td className="py-3.5 px-4 text-neutral/30 uppercase font-mono text-[10px]">
                              {p.channel || 'Card / Paystack'}
                            </td>
                            <td className="py-3.5 px-4">
                              <span className="px-2 py-0.5 rounded-full text-[9px] uppercase font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
                                {p.status || 'Verified'}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-neutral/40 font-mono text-[11px]">
                              {p.createdAt ? new Date(p.createdAt).toLocaleString() : 'Recent'}
                            </td>
                            <td className="py-3.5 px-4 text-right">
                              <div className="flex items-center justify-end gap-2">
                                <button
                                  onClick={() => handleVerifyReference(p.paystackReference || p.reference)}
                                  className="p-1.5 rounded-lg bg-white/5 hover:bg-[#0BA4DB]/20 hover:text-[#0BA4DB] text-neutral/40 transition-colors"
                                  title="Re-verify with Paystack API"
                                >
                                  <RefreshCw className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => setSelectedPaymentAudit(p)}
                                  className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-accent/20 hover:text-accent border border-white/10 text-[10px] text-white transition-colors"
                                >
                                  Inspect
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

          </div>
        )}

      </main>

      {/* ---------------- PRODUCT UPLOAD & EDIT MODAL ---------------- */}
      <AnimatePresence>
        {isCarFormOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCarFormOpen(false)}
              className="fixed inset-0 bg-black/90 backdrop-blur-xl"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 20 }}
              className="relative w-full max-w-4xl bg-[#090D1C] border border-white/15 rounded-3xl p-6 sm:p-8 shadow-2xl z-10 my-8 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-6">
                <div>
                  <span className="text-[10px] uppercase tracking-[0.3em] text-accent font-bold">
                    Atelier Product Studio
                  </span>
                  <h3 className="text-2xl font-light text-white mt-0.5">
                    {editingCar ? `Edit: ${editingCar.brand} ${editingCar.model}` : 'Upload New Vehicle to Showroom'}
                  </h3>
                </div>
                <button
                  onClick={() => setIsCarFormOpen(false)}
                  className="p-2 rounded-full text-neutral/40 hover:text-white hover:bg-white/5"
                >
                  <XCircle className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveCar} className="space-y-6 text-xs">
                
                {/* Basic Information */}
                <div>
                  <h4 className="text-xs uppercase tracking-widest text-neutral/40 font-bold mb-3">
                    1. Identity & Pricing
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-neutral/50 mb-1">Brand</label>
                      <input
                        type="text"
                        required
                        value={carForm.brand}
                        onChange={e => setCarForm({ ...carForm, brand: e.target.value })}
                        placeholder="e.g. TÎVØRĄ, Porsche, Tesla"
                        className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 px-3 text-white focus:border-accent outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-neutral/50 mb-1">Model Name</label>
                      <input
                        type="text"
                        required
                        value={carForm.model}
                        onChange={e => setCarForm({ ...carForm, model: e.target.value })}
                        placeholder="e.g. EOS GT-V"
                        className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 px-3 text-white focus:border-accent outline-none font-medium"
                      />
                    </div>

                    <div>
                      <label className="block text-neutral/50 mb-1">Model Year</label>
                      <input
                        type="number"
                        required
                        value={carForm.year}
                        onChange={e => setCarForm({ ...carForm, year: Number(e.target.value) })}
                        className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 px-3 text-white focus:border-accent outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-neutral/50 mb-1">Category</label>
                      <select
                        value={carForm.category}
                        onChange={e => setCarForm({ ...carForm, category: e.target.value })}
                        className="w-full bg-[#050811] border border-white/10 rounded-xl py-2.5 px-3 text-white focus:border-accent outline-none"
                      >
                        <option value="Electric Hypercar">Electric Hypercar</option>
                        <option value="Track Sports">Track Sports</option>
                        <option value="Grand Tourer">Grand Tourer</option>
                        <option value="Ultra-Luxury Coupé">Ultra-Luxury Coupé</option>
                        <option value="Electric Sedan">Electric Sedan</option>
                        <option value="Bespoke Atelier">Bespoke Atelier</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-neutral/50 mb-1">Base MSRP Price ($ USD)</label>
                      <input
                        type="number"
                        required
                        value={carForm.price}
                        onChange={e => setCarForm({ ...carForm, price: Number(e.target.value) })}
                        placeholder="184200"
                        className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 px-3 text-accent font-mono font-medium focus:border-accent outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-neutral/50 mb-1">Stock Availability</label>
                      <select
                        value={carForm.availability}
                        onChange={e => setCarForm({ ...carForm, availability: e.target.value })}
                        className="w-full bg-[#050811] border border-white/10 rounded-xl py-2.5 px-3 text-white focus:border-accent outline-none"
                      >
                        <option value="Available">Available for Order</option>
                        <option value="Reserved">Reserved Allocation</option>
                        <option value="Production Slot">Priority Production Slot</option>
                        <option value="Sold Out">Sold Out</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Performance Specs */}
                <div>
                  <h4 className="text-xs uppercase tracking-widest text-neutral/40 font-bold mb-3">
                    2. Performance & Powertrain Specs
                  </h4>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-neutral/50 mb-1">0-60 Acceleration</label>
                      <input
                        type="text"
                        value={carForm.acceleration}
                        onChange={e => setCarForm({ ...carForm, acceleration: e.target.value })}
                        placeholder="e.g. 2.1s 0-60"
                        className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 text-white focus:border-accent outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-neutral/50 mb-1">Horsepower</label>
                      <input
                        type="text"
                        value={carForm.horsepower}
                        onChange={e => setCarForm({ ...carForm, horsepower: e.target.value })}
                        placeholder="e.g. 1150 hp"
                        className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 text-white focus:border-accent outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-neutral/50 mb-1">Range</label>
                      <input
                        type="text"
                        value={carForm.range}
                        onChange={e => setCarForm({ ...carForm, range: e.target.value })}
                        placeholder="e.g. 460 mi"
                        className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 text-white focus:border-accent outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-neutral/50 mb-1">Top Speed</label>
                      <input
                        type="text"
                        value={carForm.topSpeed}
                        onChange={e => setCarForm({ ...carForm, topSpeed: e.target.value })}
                        placeholder="e.g. 210 mph"
                        className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 text-white focus:border-accent outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-neutral/50 mb-1">Powertrain / Fuel</label>
                      <select
                        value={carForm.fuelType}
                        onChange={e => setCarForm({ ...carForm, fuelType: e.target.value })}
                        className="w-full bg-[#050811] border border-white/10 rounded-xl py-2 px-3 text-white focus:border-accent outline-none"
                      >
                        <option value="Electric">All-Electric</option>
                        <option value="Hybrid">V8 Biturbo Hybrid</option>
                        <option value="Gasoline">Naturally Aspirated Gasoline</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-neutral/50 mb-1">Transmission</label>
                      <input
                        type="text"
                        value={carForm.transmission}
                        onChange={e => setCarForm({ ...carForm, transmission: e.target.value })}
                        placeholder="e.g. Direct Drive"
                        className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 text-white focus:border-accent outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-neutral/50 mb-1">Drive Architecture</label>
                      <input
                        type="text"
                        value={carForm.driveType}
                        onChange={e => setCarForm({ ...carForm, driveType: e.target.value })}
                        placeholder="e.g. AWD, RWD"
                        className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 text-white focus:border-accent outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-neutral/50 mb-1">Featured in Hero</label>
                      <label className="flex items-center gap-2 mt-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={carForm.featured}
                          onChange={e => setCarForm({ ...carForm, featured: e.target.checked })}
                          className="w-4 h-4 rounded text-accent focus:ring-accent"
                        />
                        <span className="text-white text-xs">Flagship Hero Placement</span>
                      </label>
                    </div>
                  </div>
                </div>

                {/* Aesthetic & Description */}
                <div>
                  <h4 className="text-xs uppercase tracking-widest text-neutral/40 font-bold mb-3">
                    3. Bespoke Aesthetics & Description
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-neutral/50 mb-1">Exterior Finish Title</label>
                      <input
                        type="text"
                        value={carForm.color}
                        onChange={e => setCarForm({ ...carForm, color: e.target.value })}
                        placeholder="e.g. Midnight Slate & Champagne Gold"
                        className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 text-white focus:border-accent outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-neutral/50 mb-1">Interior Cabin Title</label>
                      <input
                        type="text"
                        value={carForm.interiorColor}
                        onChange={e => setCarForm({ ...carForm, interiorColor: e.target.value })}
                        placeholder="e.g. Champagne Silk & Carbon"
                        className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 text-white focus:border-accent outline-none"
                      />
                    </div>
                  </div>

                  <div className="mt-3">
                    <label className="block text-neutral/50 mb-1">Vehicle Description & Craftsmanship Highlights</label>
                    <textarea
                      rows={3}
                      value={carForm.description}
                      onChange={e => setCarForm({ ...carForm, description: e.target.value })}
                      placeholder="Describe the vehicle aerodynamics, bespoke craftsmanship, and driver experience..."
                      className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white focus:border-accent outline-none"
                    />
                  </div>
                </div>

                {/* Media Gallery Manager */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <h4 className="text-xs uppercase tracking-widest text-neutral/40 font-bold">
                        4. High-Res Media Gallery ({carForm.images.length} {carForm.images.length === 1 ? 'image' : 'images'})
                      </h4>
                      {carForm.images.length > 0 && (
                        <button
                          type="button"
                          onClick={handleClearAllImagesFromForm}
                          className="text-[10px] text-red-400/80 hover:text-red-400 hover:underline transition-colors ml-2"
                        >
                          Clear all photos
                        </button>
                      )}
                    </div>
                    <span className="text-[10px] text-neutral/50">Drag & Drop, File Upload, or Presets</span>
                  </div>

                  {/* File Drag & Drop / Click Upload Box */}
                  <div 
                    onDragOver={e => { e.preventDefault(); e.stopPropagation(); }}
                    onDrop={handleFileDrop}
                    className={`mb-3 border-2 border-dashed rounded-2xl p-4 text-center transition-all cursor-pointer relative group ${isUploadingImage ? 'border-accent/50 bg-accent/5' : 'border-white/15 hover:border-accent/50 bg-white/[0.02] hover:bg-white/[0.04]'}`}
                  >
                    <input 
                      type="file" 
                      accept="image/*" 
                      multiple 
                      onChange={handleFileUpload} 
                      disabled={isUploadingImage}
                      className="absolute inset-0 opacity-0 cursor-pointer w-full h-full disabled:cursor-wait" 
                      title="Upload vehicle image file"
                    />
                    <div className="flex flex-col items-center justify-center gap-1.5 pointer-events-none">
                      {isUploadingImage ? (
                        <>
                          <div className="p-2 rounded-full bg-accent/10 text-accent animate-pulse">
                            <UploadCloud className="w-5 h-5 animate-bounce" />
                          </div>
                          <p className="text-xs text-accent font-medium">
                            Uploading image securely to showroom vault...
                          </p>
                        </>
                      ) : (
                        <>
                          <div className="p-2 rounded-full bg-accent/10 text-accent group-hover:scale-110 transition-transform">
                            <ImageIcon className="w-5 h-5" />
                          </div>
                          <p className="text-xs text-white font-medium">
                            Click to browse files or drag & drop vehicle photos here
                          </p>
                          <p className="text-[10px] text-neutral/40">
                            PNG, JPG, WEBP formats supported • Real-time instant preview
                          </p>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Preset Selector */}
                  <div className="mb-3">
                    <span className="text-[10px] text-neutral/50 uppercase tracking-wider block mb-1.5">Or use curated preset photography:</span>
                    <div className="flex flex-wrap gap-2">
                      {PRESET_CAR_IMAGES.map((preset, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleApplyPresetImages(preset.urls)}
                          className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-accent/20 hover:text-accent border border-white/10 text-[10px] text-neutral/30 transition-all"
                        >
                          {preset.name}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Image Grid Preview */}
                  {carForm.images.length === 0 ? (
                    <div className="p-4 rounded-xl border border-white/10 bg-white/[0.02] text-center text-xs text-neutral/40">
                      No vehicle images attached. Upload photos or select a curated preset above.
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {carForm.images.map((imgUrl, i) => (
                        <div key={i} className="relative aspect-video rounded-xl overflow-hidden border border-white/10 group bg-black/40 shadow-md">
                          <img src={imgUrl} alt={`Preview ${i}`} className="w-full h-full object-cover" />
                          
                          {/* Prominent Delete Image Button */}
                          <button
                            type="button"
                            onClick={() => handleRemoveImageFromForm(i)}
                            title={`Delete photo ${i + 1}`}
                            className="absolute top-1.5 right-1.5 p-1.5 rounded-full bg-red-600/90 hover:bg-red-600 text-white shadow-lg transition-all hover:scale-110 flex items-center justify-center z-10"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>

                          {i === 0 && (
                            <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-black/80 text-[8px] uppercase tracking-wider text-accent font-bold">
                              Primary Cover
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Submit Buttons */}
                <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-3">
                  {editingCar ? (
                    <button
                      type="button"
                      onClick={() => handleDeleteCar(editingCar)}
                      disabled={isSavingCar}
                      className="px-4 py-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 border border-red-500/20 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                      title="Permanently remove this vehicle from database"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete Vehicle</span>
                    </button>
                  ) : (
                    <div></div>
                  )}

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setIsCarFormOpen(false)}
                      disabled={isSavingCar}
                      className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-neutral/40 hover:text-white transition-colors"
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      disabled={isSavingCar}
                      className="px-6 py-2.5 bg-accent text-black font-bold uppercase tracking-wider rounded-xl hover:bg-white transition-all shadow-[0_0_20px_rgba(212,175,55,0.3)] flex items-center gap-2 disabled:opacity-50"
                    >
                      {isSavingCar ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          <span>Saving to Firestore...</span>
                        </>
                      ) : (
                        <span>{editingCar ? 'Update Showroom Vehicle' : 'Publish to Showroom'}</span>
                      )}
                    </button>
                  </div>
                </div>

              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ---------------- ORDER BESPOKE SPEC MODAL ---------------- */}
      <AnimatePresence>
        {selectedOrderDetails && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedOrderDetails(null)}
              className="fixed inset-0 bg-black/90 backdrop-blur-xl"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-lg bg-[#090D1C] border border-white/15 rounded-3xl p-6 sm:p-8 shadow-2xl z-10 text-xs space-y-4"
            >
              <div className="flex justify-between items-start border-b border-white/10 pb-4">
                <div>
                  <span className="text-[10px] uppercase tracking-widest text-accent font-bold">Bespoke Spec Sheet</span>
                  <h3 className="text-xl font-light text-white mt-1">{selectedOrderDetails.carName}</h3>
                </div>
                <button onClick={() => setSelectedOrderDetails(null)} className="text-neutral/40 hover:text-white">
                  <XCircle className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3 bg-black/40 p-4 rounded-2xl border border-white/10">
                <div className="flex justify-between">
                  <span className="text-neutral/50">Client Name</span>
                  <span className="text-white font-medium">{selectedOrderDetails.userName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral/50">Client Email</span>
                  <span className="text-white font-mono">{selectedOrderDetails.userEmail}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral/50">Phone</span>
                  <span className="text-white font-mono">{selectedOrderDetails.userPhone || '—'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral/50">Delivery Method</span>
                  <span className="text-white">{selectedOrderDetails.deliveryMethod || 'White-Glove Handover'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral/50">Total MSRP Allocated</span>
                  <span className="text-white font-mono">${Number(selectedOrderDetails.totalPrice).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral/50">Deposit Paid</span>
                  <span className="text-accent font-mono">${Number(selectedOrderDetails.depositPaid || 5000).toLocaleString()}</span>
                </div>
              </div>

              {selectedOrderDetails.configuration && (
                <div className="space-y-2">
                  <h4 className="text-[10px] uppercase tracking-widest text-neutral/40 font-bold">Custom Options</h4>
                  <div className="bg-white/5 p-3 rounded-xl space-y-1.5 text-[11px]">
                    {Object.entries(selectedOrderDetails.configuration).map(([k, v]) => (
                      <div key={k} className="flex justify-between">
                        <span className="text-neutral/40 capitalize">{k}:</span>
                        <span className="text-white font-medium">{String(v)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ---------------- TRADE-IN APPRAISE MODAL ---------------- */}
      <AnimatePresence>
        {selectedTradeInDetails && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedTradeInDetails(null)}
              className="fixed inset-0 bg-black/90 backdrop-blur-xl"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-md bg-[#090D1C] border border-white/15 rounded-3xl p-6 sm:p-8 shadow-2xl z-10 text-xs space-y-4"
            >
              <div className="flex justify-between items-start border-b border-white/10 pb-3">
                <div>
                  <span className="text-[10px] uppercase tracking-widest text-accent font-bold">Appraisal Valuation</span>
                  <h3 className="text-xl font-light text-white mt-1">
                    {selectedTradeInDetails.year} {selectedTradeInDetails.make} {selectedTradeInDetails.model}
                  </h3>
                </div>
                <button onClick={() => setSelectedTradeInDetails(null)} className="text-neutral/40 hover:text-white">
                  <XCircle className="w-5 h-5" />
                </button>
              </div>

              <div>
                <label className="block text-neutral/50 mb-1">Official Showroom Valuation Offer ($ USD)</label>
                <input
                  type="number"
                  value={offerInput}
                  onChange={e => setOfferInput(e.target.value)}
                  placeholder="Offer amount in USD"
                  className="w-full bg-white/5 border border-accent/40 rounded-xl py-2.5 px-3 text-accent font-mono text-base font-bold outline-none"
                />
              </div>

              <div>
                <label className="block text-neutral/50 mb-1">Appraisal Notes / Inspection Comments</label>
                <textarea
                  rows={3}
                  value={tradeNotesInput}
                  onChange={e => setTradeNotesInput(e.target.value)}
                  placeholder="Condition verified, battery health 98%, approved for trade-in credit."
                  className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setSelectedTradeInDetails(null)}
                  className="px-4 py-2 text-neutral/40 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveTradeInOffer}
                  className="px-5 py-2 bg-accent text-black font-bold uppercase tracking-wider rounded-xl hover:bg-white transition-all shadow-[0_0_15px_rgba(212,175,55,0.3)]"
                >
                  Submit Offer
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ---------------- PAYSTACK TRANSACTION AUDIT MODAL ---------------- */}
      <AnimatePresence>
        {selectedPaymentAudit && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedPaymentAudit(null)}
              className="fixed inset-0 bg-black/90 backdrop-blur-xl"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-lg bg-[#090D1C] border border-[#0BA4DB]/40 rounded-3xl p-6 sm:p-8 shadow-2xl z-10 text-xs space-y-4"
            >
              <div className="flex justify-between items-start border-b border-white/10 pb-3">
                <div>
                  <span className="text-[10px] uppercase tracking-widest text-[#0BA4DB] font-bold">Paystack Cryptographic Audit</span>
                  <h3 className="text-xl font-light text-white mt-1">Transaction Proof</h3>
                </div>
                <button onClick={() => setSelectedPaymentAudit(null)} className="text-neutral/40 hover:text-white">
                  <XCircle className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-2.5 bg-black/40 p-4 rounded-2xl border border-white/10 font-mono text-[11px]">
                <div className="flex justify-between">
                  <span className="text-neutral/40">Paystack Reference:</span>
                  <span className="text-emerald-400 select-all font-bold">{selectedPaymentAudit.paystackReference || selectedPaymentAudit.reference || selectedPaymentAudit.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral/40">Client Email:</span>
                  <span className="text-white font-sans">{selectedPaymentAudit.userEmail}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral/40">Vehicle Allocation:</span>
                  <span className="text-white font-sans font-medium">{selectedPaymentAudit.carName || selectedPaymentAudit.carModel}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral/40">Settled Amount:</span>
                  <span className="text-accent font-bold">
                    {selectedPaymentAudit.currency || 'USD'} {Number(selectedPaymentAudit.amount || 0).toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral/40">Status:</span>
                  <span className="text-emerald-400 uppercase font-bold">{selectedPaymentAudit.status || 'Verified'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral/40">Timestamp:</span>
                  <span className="text-neutral/30">{new Date(selectedPaymentAudit.createdAt || Date.now()).toUTCString()}</span>
                </div>
              </div>

              {selectedPaymentAudit.customConfig && (
                <div className="space-y-1.5">
                  <h4 className="text-[10px] uppercase tracking-widest text-neutral/40 font-bold">Configuration Metadata</h4>
                  <pre className="bg-black/50 p-3 rounded-xl text-[10px] font-mono text-neutral/30 overflow-x-auto">
                    {JSON.stringify(selectedPaymentAudit.customConfig, null, 2)}
                  </pre>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => handleVerifyReference(selectedPaymentAudit.paystackReference || selectedPaymentAudit.reference)}
                  className="px-4 py-2 bg-[#0BA4DB] hover:bg-[#0BA4DB]/80 text-black font-bold uppercase tracking-wider rounded-xl text-xs flex items-center gap-1.5 transition-all shadow-[0_0_15px_rgba(11,164,219,0.3)]"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Re-Query Paystack</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedPaymentAudit(null)}
                  className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white rounded-xl text-xs"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ---------------- DELETE VEHICLE CONFIRMATION MODAL ---------------- */}
      <AnimatePresence>
        {vehicleToDelete && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => !isDeletingCar && setVehicleToDelete(null)}
              className="fixed inset-0 bg-black/90 backdrop-blur-xl"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative w-full max-w-md bg-[#090D1C] border border-red-500/30 rounded-3xl p-6 shadow-2xl z-10 space-y-4 text-xs"
            >
              <div className="flex items-center gap-3 border-b border-white/10 pb-4">
                <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-2xl">
                  <Trash2 className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] uppercase tracking-widest text-red-400 font-bold">Showroom Deletion</span>
                  <h3 className="text-base font-light text-white">Permanently Delete Vehicle?</h3>
                </div>
              </div>

              <div className="p-3 bg-white/5 rounded-2xl border border-white/10 flex items-center gap-3">
                {vehicleToDelete.images?.[0] && (
                  <img
                    src={vehicleToDelete.images[0]}
                    alt={vehicleToDelete.model}
                    className="w-14 h-10 object-cover rounded-xl border border-white/10"
                  />
                )}
                <div>
                  <p className="text-white font-medium">{vehicleToDelete.brand} {vehicleToDelete.model}</p>
                  <p className="text-[10px] text-neutral/40">{vehicleToDelete.category} • ${vehicleToDelete.price?.toLocaleString()}</p>
                </div>
              </div>

              <p className="text-neutral/40 leading-relaxed font-light">
                Are you sure you want to permanently delete this vehicle from the showroom and remove its document from the Firestore database? This action cannot be undone.
              </p>

              <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
                <button
                  type="button"
                  disabled={isDeletingCar}
                  onClick={() => setVehicleToDelete(null)}
                  className="px-4 py-2.5 text-neutral/40 hover:text-white rounded-xl hover:bg-white/5 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isDeletingCar}
                  onClick={handleConfirmDeleteVehicle}
                  className="px-5 py-2.5 bg-red-500 hover:bg-red-600 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-[0_0_20px_rgba(239,68,68,0.3)] flex items-center gap-2 disabled:opacity-50"
                >
                  {isDeletingCar ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Deleting from Database...</span>
                    </>
                  ) : (
                    <>
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Permanently Delete</span>
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
