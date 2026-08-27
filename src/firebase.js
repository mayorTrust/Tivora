import { initializeApp } from 'firebase/app';
import { 
  getFirestore, 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  setDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  onSnapshot,
  getDocFromServer,
  query,
  where,
  orderBy
} from 'firebase/firestore';
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut,
  onAuthStateChanged
} from 'firebase/auth';
import { getStorage, ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import firebaseConfig from '../firebase-applet-config.json';

// Initialize Firebase
export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const storage = getStorage(app);

// Test connection on boot
(async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'system', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn('Firebase connection check: client offline or database provisioning.');
    }
  }
})();

// Master Showcase & Factory Vehicle Catalog (12 Comprehensive Luxury Models)
export const MASTER_FLEET_SEED = [
  {
    brand: 'TÎVØRĄ',
    model: 'EOS GT-V',
    year: 2026,
    price: 184200,
    images: [
      'https://images.unsplash.com/photo-1542282088-72c9c27ed0cd?q=80&w=2070&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1503376713919-4876b668d2f5?q=80&w=2070&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1617788138017-80ad40651399?q=80&w=2070&auto=format&fit=crop'
    ],
    category: 'Electric Hypercar',
    acceleration: '2.1s 0-60',
    horsepower: '1150 hp',
    range: '460 mi',
    topSpeed: '210 mph',
    transmission: 'Direct Drive',
    fuelType: 'Electric',
    availability: 'Available',
    featured: true,
    description: 'Flagship electric hypercar with active aero, quad electric architecture, and bespoke cockpit.',
    color: 'Midnight Slate & Champagne Gold',
    interiorColor: 'Champagne Silk & Carbon',
    driveType: 'AWD',
    badgeLabel: 'Flagship Edition'
  },
  {
    brand: 'TÎVØRĄ',
    model: 'Vision Chironex Hyper-GT',
    year: 2026,
    price: 320000,
    images: [
      'https://images.unsplash.com/photo-1542282088-72c9c27ed0cd?q=80&w=2070&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1503376713919-4876b668d2f5?q=80&w=2070&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1617788138017-80ad40651399?q=80&w=2070&auto=format&fit=crop'
    ],
    category: 'Concept Hyper-GT',
    acceleration: '1.75s 0-60',
    horsepower: '1450 hp',
    range: '520 mi',
    topSpeed: '235 mph',
    transmission: 'Direct Drive with Torque Vectoring',
    fuelType: 'Electric',
    availability: 'Showroom Prototype',
    featured: true,
    badgeLabel: 'Concept Prototype',
    description: 'Next-generation solid-state battery architecture featuring morphing carbon aerodynamics and an augmented glass canopy.',
    color: 'Liquid Mercury & Forged Gold',
    interiorColor: 'Alcantara Obsidian & Champagne Carbon',
    driveType: 'Quad-Motor AWD'
  },
  {
    brand: 'Rimac',
    model: 'Nevera Time Attack',
    year: 2025,
    price: 2400000,
    images: [
      'https://images.unsplash.com/photo-1617788138017-80ad40651399?q=80&w=2070&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1542282088-72c9c27ed0cd?q=80&w=2070&auto=format&fit=crop'
    ],
    category: 'Electric Hypercar',
    acceleration: '1.74s 0-60',
    horsepower: '1914 hp',
    range: '300 mi',
    topSpeed: '258 mph',
    transmission: 'Single-Speed Independent Gearboxes',
    fuelType: 'Electric',
    availability: 'Available',
    featured: true,
    badgeLabel: 'Exhibition Model',
    description: 'Record-shattering all-electric hypercar featuring four custom liquid-cooled permanent magnet electric motors.',
    color: 'Squadron Black & Electric Green',
    interiorColor: 'Black Carbon & Alcantara',
    driveType: 'All-Wheel Torque Vectoring'
  },
  {
    brand: 'Ferrari',
    model: 'Daytona SP3 Icona',
    year: 2025,
    price: 2250000,
    images: [
      'https://images.unsplash.com/photo-1503376713919-4876b668d2f5?q=80&w=2070&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?q=80&w=2070&auto=format&fit=crop'
    ],
    category: 'Bespoke Icona',
    acceleration: '2.85s 0-60',
    horsepower: '829 hp',
    range: '280 mi',
    topSpeed: '211 mph',
    transmission: '7-Speed Dual-Clutch F1',
    fuelType: 'Gasoline',
    availability: 'Reserved',
    featured: true,
    badgeLabel: 'Limited Heritage',
    description: 'Naturally aspirated 6.5-liter mid-rear V12 masterpiece paying homage to the historic 1967 24 Hours of Daytona.',
    color: 'Rosso Corsa Speciale',
    interiorColor: 'Blu Scuro Alcantara',
    driveType: 'RWD'
  },
  {
    brand: 'Porsche',
    model: '911 GT3 RS',
    year: 2025,
    price: 223800,
    images: [
      'https://images.unsplash.com/photo-1503376713919-4876b668d2f5?q=80&w=2070&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?q=80&w=2070&auto=format&fit=crop'
    ],
    category: 'Track Sports',
    acceleration: '3.0s 0-60',
    horsepower: '518 hp',
    range: '310 mi',
    topSpeed: '184 mph',
    transmission: '7-Speed PDK',
    fuelType: 'Gasoline',
    availability: 'Available',
    featured: true,
    description: 'Track-focused naturally aspirated performance with active DRS aerodynamics.',
    color: 'Arctic Silver',
    interiorColor: 'Race-Tex Red',
    driveType: 'RWD',
    badgeLabel: 'Track Performance'
  },
  {
    brand: 'TÎVØRĄ',
    model: 'Apex Monolith Grand Coupé',
    year: 2026,
    price: 480000,
    images: [
      'https://images.unsplash.com/photo-1631295868223-63265b40d9e4?q=80&w=2070&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?q=80&w=2070&auto=format&fit=crop'
    ],
    category: 'Ultra-Luxury Coupé',
    acceleration: '2.0s 0-60',
    horsepower: '1200 hp',
    range: '490 mi',
    topSpeed: '215 mph',
    transmission: 'Direct Dual-Vector',
    fuelType: 'Electric',
    availability: 'Available',
    featured: false,
    badgeLabel: 'Atelier Edition',
    description: 'Hand-sculpted brushed obsidian titanium body with starlight diamond weave roof and soundstage active acoustic cabin.',
    color: 'Brushed Obsidian Titanium',
    interiorColor: 'Cognac Saddle & Nordic Walnut',
    driveType: 'AWD'
  },
  {
    brand: 'Bugatti',
    model: 'W16 Mistral Roadster',
    year: 2025,
    price: 5000000,
    images: [
      'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?q=80&w=2070&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1563720223185-11003d516935?q=80&w=2070&auto=format&fit=crop'
    ],
    category: 'Open-Top Hypercar',
    acceleration: '2.4s 0-60',
    horsepower: '1600 hp',
    range: '290 mi',
    topSpeed: '261 mph',
    transmission: '7-Speed Dual-Clutch',
    fuelType: 'Gasoline',
    availability: 'Reserved',
    featured: false,
    badgeLabel: 'Collector Exhibition',
    description: 'The ultimate open-top roadster celebrating the legendary quad-turbo W16 engine with bespoke coachbuilt details.',
    color: 'Warm Titanium & French Racing Blue',
    interiorColor: 'Woven Amber Leather',
    driveType: 'AWD'
  },
  {
    brand: 'Aston Martin',
    model: 'Valkyrie AMR Pro',
    year: 2025,
    price: 3500000,
    images: [
      'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?q=80&w=2070&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1508974239320-0a029497e820?q=80&w=2070&auto=format&fit=crop'
    ],
    category: 'Track Weapon',
    acceleration: '2.3s 0-60',
    horsepower: '1000 hp',
    range: '240 mi',
    topSpeed: '225 mph',
    transmission: '7-Speed Paddle Shift',
    fuelType: 'Gasoline',
    availability: 'Production Slot',
    featured: false,
    badgeLabel: 'Track Prototype',
    description: 'Track-only extreme hypercar co-engineered with Formula 1 aerodynamics generating over twice its weight in downforce.',
    color: 'Stirling Green & AMR Lime',
    interiorColor: 'Pure Carbon Fiber Race Shell',
    driveType: 'RWD'
  },
  {
    brand: 'Tesla',
    model: 'Model S Plaid',
    year: 2025,
    price: 89990,
    images: [
      'https://images.unsplash.com/photo-1617788138017-80ad40651399?q=80&w=2070&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1536700503339-1e4b06520771?q=80&w=2070&auto=format&fit=crop'
    ],
    category: 'Electric Sedan',
    acceleration: '1.99s 0-60',
    horsepower: '1020 hp',
    range: '359 mi',
    topSpeed: '200 mph',
    transmission: 'Fixed Gear',
    fuelType: 'Electric',
    availability: 'Available',
    featured: true,
    description: 'Tri-motor luxury sedan with sub-two-second acceleration and acoustic glass.',
    color: 'Stealth Grey',
    interiorColor: 'Black & Carbon',
    driveType: 'AWD',
    badgeLabel: 'Tri-Motor Plaid'
  },
  {
    brand: 'Mercedes-Benz',
    model: 'AMG GT 63 S',
    year: 2025,
    price: 194900,
    images: [
      'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?q=80&w=2070&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1563720223185-11003d516935?q=80&w=2070&auto=format&fit=crop'
    ],
    category: 'Grand Tourer',
    acceleration: '2.8s 0-60',
    horsepower: '831 hp',
    range: '380 mi',
    topSpeed: '196 mph',
    transmission: 'AMG 9G',
    fuelType: 'Hybrid',
    availability: 'Available',
    featured: false,
    description: 'V8 Biturbo hybrid grand tourer with race-engineered dynamics.',
    color: 'Magno Night Black',
    interiorColor: 'Nappa Titanium',
    driveType: '4MATIC+',
    badgeLabel: 'E-Performance'
  },
  {
    brand: 'Rolls-Royce',
    model: 'Spectre Coupé',
    year: 2025,
    price: 422750,
    images: [
      'https://images.unsplash.com/photo-1631295868223-63265b40d9e4?q=80&w=2070&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?q=80&w=2070&auto=format&fit=crop'
    ],
    category: 'Ultra-Luxury Coupé',
    acceleration: '4.4s 0-60',
    horsepower: '577 hp',
    range: '320 mi',
    topSpeed: '155 mph',
    transmission: 'Direct Drive',
    fuelType: 'Electric',
    availability: 'Available',
    featured: true,
    description: 'Ultra-luxury electric coupe with handcrafted coachwork and starlight cabin.',
    color: 'Twilight Purple',
    interiorColor: 'Grace White',
    driveType: 'AWD',
    badgeLabel: 'Bespoke Starlight'
  },
  {
    brand: 'Lucid',
    model: 'Air Sapphire',
    year: 2025,
    price: 249000,
    images: [
      'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?q=80&w=2070&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1508974239320-0a029497e820?q=80&w=2070&auto=format&fit=crop'
    ],
    category: 'Electric Sedan',
    acceleration: '1.89s 0-60',
    horsepower: '1234 hp',
    range: '427 mi',
    topSpeed: '205 mph',
    transmission: 'Tri-Motor Drive',
    fuelType: 'Electric',
    availability: 'Available',
    featured: false,
    description: 'Tri-motor electric super sedan with carbon-ceramic brakes.',
    color: 'Sapphire Blue',
    interiorColor: 'Sapphire Leather',
    driveType: 'AWD',
    badgeLabel: 'Sapphire Edition'
  }
];

export const SEED_CARS = MASTER_FLEET_SEED;

// Sanitize car data to prevent Firestore undefined errors
export function sanitizeCarData(data = {}, isNew = true) {
  const sanitized = {};
  if (data.brand !== undefined) sanitized.brand = String(data.brand || 'TÎVØRĄ').trim();
  if (data.model !== undefined) sanitized.model = String(data.model || '').trim();
  if (data.year !== undefined) sanitized.year = Number(data.year) || 2026;
  if (data.price !== undefined) sanitized.price = Number(data.price) || 0;
  if (data.category !== undefined) sanitized.category = String(data.category || 'Electric Hypercar').trim();
  if (data.acceleration !== undefined) sanitized.acceleration = String(data.acceleration || '2.0s 0-60').trim();
  if (data.horsepower !== undefined) sanitized.horsepower = String(data.horsepower || '1000 hp').trim();
  if (data.range !== undefined) sanitized.range = String(data.range || '400 mi').trim();
  if (data.topSpeed !== undefined) sanitized.topSpeed = String(data.topSpeed || '200 mph').trim();
  if (data.transmission !== undefined) sanitized.transmission = String(data.transmission || 'Direct Drive').trim();
  if (data.fuelType !== undefined) sanitized.fuelType = String(data.fuelType || 'Electric').trim();
  if (data.availability !== undefined) sanitized.availability = String(data.availability || 'Available').trim();
  if (data.featured !== undefined) sanitized.featured = Boolean(data.featured);
  if (data.color !== undefined) sanitized.color = String(data.color || 'Liquid Titanium & Carbon').trim();
  if (data.interiorColor !== undefined) sanitized.interiorColor = String(data.interiorColor || 'Obsidian & Nappa Gold').trim();
  if (data.driveType !== undefined) sanitized.driveType = String(data.driveType || 'AWD').trim();
  if (data.description !== undefined) sanitized.description = String(data.description || '').trim();
  if (data.badgeLabel !== undefined) sanitized.badgeLabel = String(data.badgeLabel || '').trim();

  if (Array.isArray(data.images)) {
    sanitized.images = data.images.filter(img => typeof img === 'string' && img.trim().length > 0);
  }
  if (!sanitized.images || sanitized.images.length === 0) {
    if (isNew) {
      sanitized.images = ['https://images.unsplash.com/photo-1542282088-72c9c27ed0cd?q=80&w=2070&auto=format&fit=crop'];
    }
  }

  sanitized.isMock = false;
  sanitized.source = 'live';

  return sanitized;
}

// Seed all vehicles to Firestore
export async function seedCarsIfEmpty(force = false) {
  try {
    const carsCol = collection(db, 'cars');
    const snapshot = await getDocs(carsCol);
    
    // If empty or force reset, write all master models
    if (snapshot.empty || force) {
      if (force) {
        for (const docSnap of snapshot.docs) {
          await deleteDoc(doc(db, 'cars', docSnap.id));
        }
      }
      for (const car of MASTER_FLEET_SEED) {
        const sanitized = sanitizeCarData(car, true);
        await addDoc(carsCol, {
          ...sanitized,
          createdAt: Date.now(),
          updatedAt: Date.now()
        });
      }
      console.log(`Successfully seeded ${MASTER_FLEET_SEED.length} vehicles into Firestore database.`);
      return true;
    } else if (snapshot.size < MASTER_FLEET_SEED.length) {
      // Complement existing collection with any missing master models
      const existingModels = new Set(snapshot.docs.map(d => `${d.data().brand || ''}_${d.data().model || ''}`.toLowerCase().trim()));
      for (const car of MASTER_FLEET_SEED) {
        const key = `${car.brand}_${car.model}`.toLowerCase().trim();
        if (!existingModels.has(key)) {
          const sanitized = sanitizeCarData(car, true);
          await addDoc(carsCol, {
            ...sanitized,
            createdAt: Date.now(),
            updatedAt: Date.now()
          });
        }
      }
    }
    return true;
  } catch (err) {
    console.warn('Firestore car seeding check:', err);
    return false;
  }
}

// Reset car database to factory seed
export async function resetCarsDatabase() {
  return await seedCarsIfEmpty(true);
}

export const syncAllMockDataToFirestore = resetCarsDatabase;

// User & Admin Database Setup
export async function getUserProfile(uid) {
  try {
    const userRef = doc(db, 'users', uid);
    const userSnap = await getDoc(userRef);
    if (userSnap.exists()) {
      return userSnap.data();
    }
    return null;
  } catch (err) {
    console.error('Error fetching user profile:', err);
    return null;
  }
}

export async function findUserByEmail(email) {
  try {
    const usersRef = collection(db, 'users');
    const q = query(usersRef, where('email', '==', email.toLowerCase().trim()));
    const snap = await getDocs(q);
    if (!snap.empty) {
      const firstDoc = snap.docs[0];
      return { id: firstDoc.id, ...firstDoc.data() };
    }
    return null;
  } catch (err) {
    console.warn('Error finding user by email:', err);
    return null;
  }
}

export async function createUserProfile(uid, data = {}) {
  const userRef = doc(db, 'users', uid);
  const email = (data.email || '').toLowerCase().trim();
  
  // STRICT ADMIN ASSIGNMENT: Only admin@tivora.com is assigned admin role
  const isStrictAdmin = email === 'admin@tivora.com';
  const role = isStrictAdmin ? 'admin' : 'customer';

  const profile = {
    uid,
    email,
    displayName: data.displayName || data.name || (isStrictAdmin ? 'Executive Director' : email.split('@')[0]) || 'VIP Patron',
    role,
    phone: data.phone || '',
    address: data.address || '',
    wishlist: data.wishlist || [],
    createdAt: data.createdAt || Date.now(),
    updatedAt: Date.now()
  };

  try {
    await setDoc(userRef, profile, { merge: true });
    if (role === 'admin') {
      await ensureAdminDocument(uid, email);
    }
  } catch (err) {
    console.warn('Firestore setDoc user profile warning:', err);
  }

  return profile;
}

export async function ensureAdminDocument(uid, email) {
  try {
    const adminRef = doc(db, 'admins', uid);
    await setDoc(adminRef, {
      uid,
      email: email || '',
      assignedAt: Date.now()
    }, { merge: true });
  } catch (err) {
    console.warn('Admin marker write warning:', err);
  }
}

export async function updateUserProfile(uid, updates) {
  try {
    const userRef = doc(db, 'users', uid);
    await updateDoc(userRef, {
      ...updates,
      updatedAt: Date.now()
    });
    return true;
  } catch (err) {
    console.error('Error updating user profile:', err);
    throw err;
  }
}

export async function toggleWishlistInDb(uid, carId, currentWishlist = []) {
  try {
    const userRef = doc(db, 'users', uid);
    const exists = currentWishlist.includes(carId);
    const newWishlist = exists 
      ? currentWishlist.filter(id => id !== carId)
      : [...currentWishlist, carId];
    
    await updateDoc(userRef, { wishlist: newWishlist, updatedAt: Date.now() });
    return newWishlist;
  } catch (err) {
    console.error('Error updating wishlist in DB:', err);
    return currentWishlist;
  }
}

// ---------------- INVENTORY / PRODUCT MANAGEMENT ---------------- //

export async function addCarToInventory(carData) {
  try {
    const carsCol = collection(db, 'cars');
    const sanitized = sanitizeCarData(carData, true);
    const docRef = await addDoc(carsCol, {
      ...sanitized,
      createdAt: Date.now(),
      updatedAt: Date.now()
    });
    return docRef.id;
  } catch (err) {
    console.error('Error adding car to inventory:', err);
    throw err;
  }
}

export async function updateCarInInventory(carId, updates) {
  try {
    if (!carId) throw new Error('Missing vehicle ID for update');
    const carRef = doc(db, 'cars', String(carId));
    const sanitized = sanitizeCarData(updates, false);
    await setDoc(carRef, {
      ...sanitized,
      updatedAt: Date.now()
    }, { merge: true });
    return true;
  } catch (err) {
    console.error('Error updating car:', err);
    throw err;
  }
}

export async function deleteCarFromInventory(carId) {
  try {
    if (!carId) throw new Error('Missing vehicle ID for deletion');
    const carRef = doc(db, 'cars', String(carId));
    await deleteDoc(carRef);
    return true;
  } catch (err) {
    console.error('Error deleting car:', err);
    throw err;
  }
}

// Real-time Fleet Subscription directly from Firestore
export function subscribeToCars(callback) {
  const carsCol = collection(db, 'cars');
  return onSnapshot(carsCol, (snapshot) => {
    if (snapshot.empty) {
      seedCarsIfEmpty().then(() => {
        const list = MASTER_FLEET_SEED.map((c, i) => ({ id: `seed-${i}`, ...c, isMock: false }));
        callback(list);
      }).catch(() => {
        callback(MASTER_FLEET_SEED.map((c, i) => ({ id: `seed-${i}`, ...c, isMock: false })));
      });
    } else {
      const carsList = [];
      snapshot.forEach((docSnap) => {
        carsList.push({
          id: docSnap.id,
          ...docSnap.data(),
          isMock: false,
          source: 'live',
          sourceLabel: docSnap.data().badgeLabel || 'Live In-Stock'
        });
      });
      // Sort featured first, then by newest
      carsList.sort((a, b) => {
        if (b.featured && !a.featured) return 1;
        if (a.featured && !b.featured) return -1;
        return (b.createdAt || 0) - (a.createdAt || 0);
      });
      callback(carsList);
    }
  }, (error) => {
    console.warn('Firestore fallback to default fleet:', error);
    callback(MASTER_FLEET_SEED.map((c, i) => ({ id: `seed-${i}`, ...c, isMock: false })));
  });
}

// ---------------- ORDERS MANAGEMENT ---------------- //

export function subscribeToOrders(callback, userFilter = null) {
  const ordersCol = collection(db, 'orders');
  return onSnapshot(ordersCol, (snapshot) => {
    const list = [];
    snapshot.forEach(docSnap => {
      const data = docSnap.data();
      if (!userFilter || data.userId === userFilter || data.userEmail === userFilter) {
        list.push({ id: docSnap.id, ...data });
      }
    });
    // Sort descending by creation date
    list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    callback(list);
  }, (err) => {
    console.warn('Orders subscription error:', err);
    callback([]);
  });
}

export async function updateOrderStatus(orderId, orderStatus, extraUpdates = {}) {
  try {
    const orderRef = doc(db, 'orders', orderId);
    await updateDoc(orderRef, {
      orderStatus,
      ...extraUpdates,
      updatedAt: Date.now()
    });
    return true;
  } catch (err) {
    console.error('Error updating order status:', err);
    throw err;
  }
}

export async function deleteOrder(orderId) {
  try {
    const orderRef = doc(db, 'orders', orderId);
    await deleteDoc(orderRef);
    return true;
  } catch (err) {
    console.error('Error deleting order:', err);
    throw err;
  }
}

// ---------------- PAYMENTS / PAYSTACK AUDIT MANAGEMENT ---------------- //

export function subscribeToPayments(callback, userFilter = null) {
  const paymentsCol = collection(db, 'payments');
  return onSnapshot(paymentsCol, (snapshot) => {
    const list = [];
    snapshot.forEach(docSnap => {
      const data = docSnap.data();
      if (!userFilter || data.customerEmail === userFilter || data.userId === userFilter) {
        list.push({ id: docSnap.id, ...data });
      }
    });
    list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    callback(list);
  }, (err) => {
    console.warn('Payments subscription error:', err);
    callback([]);
  });
}

export async function recordPaymentInDb(paymentData) {
  try {
    const paymentsCol = collection(db, 'payments');
    const docRef = await addDoc(paymentsCol, {
      ...paymentData,
      createdAt: paymentData.createdAt || Date.now()
    });
    return docRef.id;
  } catch (err) {
    console.error('Error recording payment:', err);
    throw err;
  }
}

// ---------------- TEST DRIVES MANAGEMENT ---------------- //

export function subscribeToTestDrives(callback, userFilter = null) {
  const tdCol = collection(db, 'testDrives');
  return onSnapshot(tdCol, (snapshot) => {
    const list = [];
    snapshot.forEach(docSnap => {
      const data = docSnap.data();
      if (!userFilter || data.userId === userFilter || data.userEmail === userFilter) {
        list.push({ id: docSnap.id, ...data });
      }
    });
    list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    callback(list);
  }, (err) => {
    console.warn('Test drives subscription error:', err);
    callback([]);
  });
}

export async function updateTestDriveStatus(tdId, status, notes = '') {
  try {
    const tdRef = doc(db, 'testDrives', tdId);
    await updateDoc(tdRef, {
      status,
      notes: notes || undefined,
      updatedAt: Date.now()
    });
    return true;
  } catch (err) {
    console.error('Error updating test drive status:', err);
    throw err;
  }
}

export async function deleteTestDrive(tdId) {
  try {
    const tdRef = doc(db, 'testDrives', tdId);
    await deleteDoc(tdRef);
    return true;
  } catch (err) {
    console.error('Error deleting test drive:', err);
    throw err;
  }
}

// ---------------- TRADE-IN MANAGEMENT ---------------- //

export function subscribeToTradeIns(callback, userFilter = null) {
  const tradeCol = collection(db, 'tradeIns');
  return onSnapshot(tradeCol, (snapshot) => {
    const list = [];
    snapshot.forEach(docSnap => {
      const data = docSnap.data();
      if (!userFilter || data.userId === userFilter || data.userEmail === userFilter) {
        list.push({ id: docSnap.id, ...data });
      }
    });
    list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    callback(list);
  }, (err) => {
    console.warn('Trade-in subscription error:', err);
    callback([]);
  });
}

export async function updateTradeInStatus(tradeId, status, offerAmount = null, notes = '') {
  try {
    const tradeRef = doc(db, 'tradeIns', tradeId);
    const updates = { status, updatedAt: Date.now() };
    if (offerAmount !== null) updates.offerAmount = Number(offerAmount);
    if (notes) updates.notes = notes;
    await updateDoc(tradeRef, updates);
    return true;
  } catch (err) {
    console.error('Error updating trade-in status:', err);
    throw err;
  }
}

// ---------------- CLIENTS / USERS CRM ---------------- //

export function subscribeToUsers(callback) {
  const usersCol = collection(db, 'users');
  return onSnapshot(usersCol, (snapshot) => {
    const list = [];
    snapshot.forEach(docSnap => {
      list.push({ id: docSnap.id, ...docSnap.data() });
    });
    callback(list);
  }, (err) => {
    console.warn('Users CRM subscription error:', err);
    callback([]);
  });
}

// ---------------- FILE UPLOADS ---------------- //
export async function uploadCarImage(file) {
  try {
    if (!file) throw new Error('No file provided');
    // Create a unique filename
    const uniqueName = `car_${Date.now()}_${Math.random().toString(36).substring(2, 9)}_${file.name}`;
    const storageRef = ref(storage, `cars/${uniqueName}`);
    
    // Upload the file
    const uploadTask = await uploadBytesResumable(storageRef, file);
    
    // Get download URL
    const downloadURL = await getDownloadURL(uploadTask.ref);
    return downloadURL;
  } catch (err) {
    console.error('Error uploading car image:', err);
    throw err;
  }
}

export const seedInitialDataIfNeeded = seedCarsIfEmpty;
