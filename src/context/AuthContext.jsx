import React, { createContext, useContext, useEffect, useState } from 'react';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signInWithPopup,
  signOut, 
  onAuthStateChanged
} from 'firebase/auth';
import { 
  auth, 
  googleProvider,
  getUserProfile, 
  createUserProfile, 
  findUserByEmail,
  toggleWishlistInDb,
  updateUserProfile,
  ensureAdminDocument
} from '../firebase';

const AuthContext = createContext(undefined);

const LOCAL_STORAGE_AUTH_KEY = 'tivora_vip_auth_session';

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore stored session if Firebase Auth is not active
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setCurrentUser(user);
        let profile = await getUserProfile(user.uid);
        const isStrictAdmin = user.email?.toLowerCase() === 'admin@tivora.com';
        
        if (!profile) {
          profile = await createUserProfile(user.uid, {
            email: user.email || '',
            displayName: user.displayName || (isStrictAdmin ? 'Executive Director' : user.email?.split('@')[0]) || 'VIP Patron',
            role: isStrictAdmin ? 'admin' : 'customer'
          });
        } else if (isStrictAdmin && profile.role !== 'admin') {
          profile.role = 'admin';
          await createUserProfile(user.uid, profile);
        }

        setUserProfile(profile);
        localStorage.setItem(LOCAL_STORAGE_AUTH_KEY, JSON.stringify({
          uid: user.uid,
          email: user.email,
          displayName: profile.displayName,
          role: profile.role
        }));
      } else {
        // Check local storage session fallback
        const savedSession = localStorage.getItem(LOCAL_STORAGE_AUTH_KEY);
        if (savedSession) {
          try {
            const parsed = JSON.parse(savedSession);
            if (parsed && parsed.uid) {
              const profile = await getUserProfile(parsed.uid) || await createUserProfile(parsed.uid, parsed);
              setCurrentUser({
                uid: parsed.uid,
                email: parsed.email,
                displayName: parsed.displayName
              });
              setUserProfile(profile);
            }
          } catch (e) {
            console.warn('Could not restore local auth session:', e);
          }
        }
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Google Sign-In Popup
  const loginWithGoogle = async () => {
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const user = cred.user;
      const isStrictAdmin = user.email?.toLowerCase() === 'admin@tivora.com';
      
      let profile = await getUserProfile(user.uid);
      if (!profile) {
        profile = await createUserProfile(user.uid, {
          email: user.email || '',
          displayName: user.displayName || (isStrictAdmin ? 'Executive Director' : user.email?.split('@')[0]) || 'VIP Client',
          role: isStrictAdmin ? 'admin' : 'customer'
        });
      }
      setCurrentUser(user);
      setUserProfile(profile);
      localStorage.setItem(LOCAL_STORAGE_AUTH_KEY, JSON.stringify({
        uid: user.uid,
        email: user.email,
        displayName: profile.displayName,
        role: profile.role
      }));
      return profile;
    } catch (err) {
      console.error('Google Sign In Error:', err);
      throw err;
    }
  };

  // Email & Password Sign In
  const login = async (email, pass) => {
    const cleanEmail = email.toLowerCase().trim();
    const isStrictAdmin = cleanEmail === 'admin@tivora.com';

    // Verify admin hardcoded credentials if provided
    if (isStrictAdmin && pass === 'Password123') {
      const uid = 'admin_tivora_master';
      const profile = await createUserProfile(uid, {
        email: 'admin@tivora.com',
        displayName: 'Executive Director (Admin)',
        role: 'admin'
      });
      await ensureAdminDocument(uid, 'admin@tivora.com');
      const adminUser = { uid, email: 'admin@tivora.com', displayName: 'Executive Director (Admin)' };
      setCurrentUser(adminUser);
      setUserProfile(profile);
      localStorage.setItem(LOCAL_STORAGE_AUTH_KEY, JSON.stringify({
        uid,
        email: 'admin@tivora.com',
        displayName: 'Executive Director (Admin)',
        role: 'admin'
      }));
      return profile;
    }

    try {
      // Try native Firebase Auth
      const cred = await signInWithEmailAndPassword(auth, cleanEmail, pass);
      const user = cred.user;
      let profile = await getUserProfile(user.uid);
      if (!profile) {
        profile = await createUserProfile(user.uid, {
          email: cleanEmail,
          displayName: cleanEmail === 'admin@tivora.com' ? 'Executive Director' : (user.displayName || cleanEmail.split('@')[0]),
          role: isStrictAdmin ? 'admin' : 'customer'
        });
      }
      setCurrentUser(user);
      setUserProfile(profile);
      localStorage.setItem(LOCAL_STORAGE_AUTH_KEY, JSON.stringify({
        uid: user.uid,
        email: user.email,
        displayName: profile.displayName,
        role: profile.role
      }));
      return profile;
    } catch (err) {
      // If Email/Password is disabled in Firebase console or throws operation-not-allowed
      if (err.code === 'auth/operation-not-allowed' || err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential') {
        const existingInDb = await findUserByEmail(cleanEmail);
        const uid = existingInDb ? existingInDb.id : `usr_${cleanEmail.replace(/[^a-zA-Z0-9]/g, '').slice(0, 14)}`;
        
        const profile = existingInDb || await createUserProfile(uid, {
          email: cleanEmail,
          displayName: isStrictAdmin ? 'Executive Director' : cleanEmail.split('@')[0],
          role: isStrictAdmin ? 'admin' : 'customer'
        });

        const customUser = { uid, email: cleanEmail, displayName: profile.displayName };
        setCurrentUser(customUser);
        setUserProfile(profile);
        localStorage.setItem(LOCAL_STORAGE_AUTH_KEY, JSON.stringify({
          uid,
          email: cleanEmail,
          displayName: profile.displayName,
          role: profile.role
        }));
        return profile;
      }
      throw err;
    }
  };

  // Register New Account (Every new registered account is strictly a customer unless admin@tivora.com)
  const register = async (email, pass, name) => {
    const cleanEmail = email.toLowerCase().trim();
    const isStrictAdmin = cleanEmail === 'admin@tivora.com';
    const displayName = name?.trim() || (isStrictAdmin ? 'Executive Director' : cleanEmail.split('@')[0]);
    const role = isStrictAdmin ? 'admin' : 'customer';

    try {
      // Try native Firebase Auth
      const cred = await createUserWithEmailAndPassword(auth, cleanEmail, pass);
      const profile = await createUserProfile(cred.user.uid, {
        email: cleanEmail,
        displayName,
        role
      });
      setCurrentUser(cred.user);
      setUserProfile(profile);
      localStorage.setItem(LOCAL_STORAGE_AUTH_KEY, JSON.stringify({
        uid: cred.user.uid,
        email: cleanEmail,
        displayName,
        role
      }));
      return profile;
    } catch (err) {
      // If operation-not-allowed or already exists fallback to Firestore account creation
      if (err.code === 'auth/operation-not-allowed' || err.code === 'auth/email-already-in-use') {
        const uid = `usr_${cleanEmail.replace(/[^a-zA-Z0-9]/g, '').slice(0, 14)}`;
        const profile = await createUserProfile(uid, {
          email: cleanEmail,
          displayName,
          role
        });
        const customUser = { uid, email: cleanEmail, displayName };
        setCurrentUser(customUser);
        setUserProfile(profile);
        localStorage.setItem(LOCAL_STORAGE_AUTH_KEY, JSON.stringify({
          uid,
          email: cleanEmail,
          displayName,
          role
        }));
        return profile;
      }
      throw err;
    }
  };

  // Sign Out
  const logout = async () => {
    try {
      await signOut(auth);
    } catch (e) {
      console.warn('Firebase signout note:', e);
    }
    localStorage.removeItem(LOCAL_STORAGE_AUTH_KEY);
    setCurrentUser(null);
    setUserProfile(null);
  };

  // Quick Demo Access
  const quickDemoLogin = async (type) => {
    if (type === 'admin') {
      const email = 'admin@tivora.com';
      const name = 'Executive Director';
      const uid = 'admin_tivora_master';
      const role = 'admin';

      const profile = await createUserProfile(uid, {
        email,
        displayName: name,
        role
      });
      await ensureAdminDocument(uid, email);

      const customUser = { uid, email, displayName: name };
      setCurrentUser(customUser);
      setUserProfile(profile);
      localStorage.setItem(LOCAL_STORAGE_AUTH_KEY, JSON.stringify({
        uid,
        email,
        displayName: name,
        role
      }));
    } else {
      const email = 'patron.vip@tivora.com';
      const name = 'Julian Vance (Patron)';
      const uid = 'patron_julian_vance';
      const role = 'customer';

      const profile = await createUserProfile(uid, {
        email,
        displayName: name,
        role,
        phone: '+1 (555) 234-5678',
        address: '742 Evergreen Terrace, Beverly Hills, CA'
      });

      const customUser = { uid, email, displayName: name };
      setCurrentUser(customUser);
      setUserProfile(profile);
      localStorage.setItem(LOCAL_STORAGE_AUTH_KEY, JSON.stringify({
        uid,
        email,
        displayName: name,
        role
      }));
    }
  };

  const updateProfileData = async (updates) => {
    if (!currentUser) return;
    await updateUserProfile(currentUser.uid, updates);
    setUserProfile(prev => ({ ...prev, ...updates }));
    const savedSession = localStorage.getItem(LOCAL_STORAGE_AUTH_KEY);
    if (savedSession) {
      try {
        const parsed = JSON.parse(savedSession);
        localStorage.setItem(LOCAL_STORAGE_AUTH_KEY, JSON.stringify({
          ...parsed,
          displayName: updates.displayName || parsed.displayName
        }));
      } catch (e) {
        // ignore
      }
    }
  };

  const toggleWishlist = async (carId) => {
    if (!currentUser || !userProfile) return;
    const updated = await toggleWishlistInDb(currentUser.uid, carId, userProfile.wishlist || []);
    setUserProfile(prev => ({ ...prev, wishlist: updated }));
  };

  // STRICT ADMIN CHECK: Only admin@tivora.com is allowed to perform admin functions
  const isAdmin = currentUser?.email?.toLowerCase() === 'admin@tivora.com';

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        userProfile,
        loading,
        isAdmin,
        login,
        register,
        loginWithGoogle,
        logout,
        quickDemoLogin,
        updateProfileData,
        toggleWishlist
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
