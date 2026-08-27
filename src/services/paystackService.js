// Paystack Client Integration Service
// Communicates with backend endpoints (/api/paystack/*) and initializes Paystack Inline Popups

export const PAYSTACK_PUBLIC_KEY = 
  import.meta.env.VITE_PAYSTACK_PUBLIC_KEY || 'pk_test_4656f5bb12edc4edc137ecf18598255af375ada9';

// Currency formatting helpers
export const CURRENCIES = {
  USD: { symbol: '$', name: 'US Dollar', rate: 1 },
  NGN: { symbol: '₦', name: 'Nigerian Naira', rate: 1550 },
  GBP: { symbol: '£', name: 'British Pound', rate: 0.79 },
  EUR: { symbol: '€', name: 'Euro', rate: 0.92 },
  GHS: { symbol: '₵', name: 'Ghanaian Cedi', rate: 15.2 },
  KES: { symbol: 'KSh', name: 'Kenyan Shilling', rate: 130 },
  ZAR: { symbol: 'R', name: 'South African Rand', rate: 18.5 }
};

/**
 * Load Paystack Inline script dynamically if not present
 */
export const loadPaystackScript = () => {
  return new Promise((resolve) => {
    if (window.PaystackPop) {
      resolve(true);
      return;
    }
    const existing = document.getElementById('paystack-inline-script');
    if (existing) {
      existing.addEventListener('load', () => resolve(true));
      return;
    }
    const script = document.createElement('script');
    script.id = 'paystack-inline-script';
    script.src = 'https://js.paystack.co/v1/inline.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => {
      console.warn('Could not load Paystack inline JS, will fallback to server checkout');
      resolve(false);
    };
    document.body.appendChild(script);
  });
};

/**
 * Fetch Paystack server configuration
 */
export const fetchPaystackConfig = async () => {
  try {
    const res = await fetch('/api/paystack/config');
    const json = await res.json();
    if (json.status && json.data) {
      return json.data;
    }
  } catch (err) {
    console.warn('Paystack config fetch fallback to client key:', err);
  }
  return {
    publicKey: PAYSTACK_PUBLIC_KEY,
    isTestMode: true,
    currencies: Object.keys(CURRENCIES)
  };
};

/**
 * Initialize transaction on the backend
 */
export const initializePaystackTransaction = async ({
  email,
  amount,
  currency = 'USD',
  metadata = {},
  callbackUrl
}) => {
  const res = await fetch('/api/paystack/initialize', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email,
      amount,
      currency,
      metadata,
      callbackUrl
    })
  });

  const data = await res.json();
  if (!res.ok || !data.status) {
    throw new Error(data.message || 'Failed to initialize Paystack payment');
  }
  return data.data;
};

/**
 * Verify transaction via server backend
 */
export const verifyPaystackTransaction = async (reference) => {
  const res = await fetch(`/api/paystack/verify/${encodeURIComponent(reference)}`);
  const data = await res.json();
  if (!res.ok || !data.status) {
    throw new Error(data.message || 'Failed to verify Paystack payment');
  }
  return data.data;
};
