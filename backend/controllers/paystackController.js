// Paystack Payment Controller
// Handles transaction initialization, verification, webhook notifications, and configuration

const PAYSTACK_SECRET_KEY = process.env.PAYSTACK_SECRET_KEY || 'sk_test_8a2df69d3fc7a8b4cbf1056ffd5ea90ba2a86eb6';
const PAYSTACK_PUBLIC_KEY = process.env.PAYSTACK_PUBLIC_KEY || 'pk_test_4656f5bb12edc4edc137ecf18598255af375ada9';

// Currency exchange estimation rates relative to USD for multi-currency luxury checkout
const CURRENCY_RATES = {
  USD: 1,
  NGN: 1550,
  GBP: 0.79,
  EUR: 0.92,
  GHS: 15.2,
  KES: 130,
  ZAR: 18.5
};

/**
 * Get Public Configuration for Paystack
 */
export const getPaystackConfig = async (req, res) => {
  try {
    return res.status(200).json({
      status: true,
      data: {
        publicKey: PAYSTACK_PUBLIC_KEY,
        isTestMode: PAYSTACK_PUBLIC_KEY.startsWith('pk_test_'),
        currencies: Object.keys(CURRENCY_RATES),
        rates: CURRENCY_RATES,
        defaultCurrency: 'USD'
      }
    });
  } catch (err) {
    return res.status(500).json({
      status: false,
      message: 'Failed to retrieve Paystack configuration',
      error: err.message
    });
  }
};

/**
 * Initialize a Paystack Transaction
 * POST /api/paystack/initialize
 */
export const initializeTransaction = async (req, res) => {
  try {
    const {
      email,
      amount, // In base currency unit, e.g., 2500 for $2,500
      currency = 'USD',
      metadata = {},
      callbackUrl
    } = req.body;

    if (!email || !amount) {
      return res.status(400).json({
        status: false,
        message: 'Email and amount are required to initialize Paystack payment.'
      });
    }

    // Paystack expects amount in subunit (kobo/cents), e.g. amount * 100
    const subunitAmount = Math.round(Number(amount) * 100);
    const reference = `TIV-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const payload = {
      email,
      amount: subunitAmount,
      currency: (currency || 'USD').toUpperCase(),
      reference,
      callback_url: callbackUrl || undefined,
      metadata: {
        ...metadata,
        platform: 'TÎVØRĄ Atelier Luxury Autos',
        initiatedAt: new Date().toISOString()
      },
      channels: ['card', 'bank', 'ussd', 'qr', 'mobile_money', 'bank_transfer', 'eft']
    };

    const response = await fetch('https://api.paystack.co/transaction/initialize', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${PAYSTACK_SECRET_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    const data = await response.json();

    if (!response.ok || !data.status) {
      // If the merchant account currency setting rejects USD (e.g. test account only accepting NGN),
      // attempt fallback with converted NGN amount for seamless test compatibility
      if (currency.toUpperCase() === 'USD' && data.message && data.message.toLowerCase().includes('currency')) {
        const ngnAmount = Math.round(Number(amount) * (CURRENCY_RATES.NGN || 1550) * 100);
        const retryPayload = {
          ...payload,
          amount: ngnAmount,
          currency: 'NGN'
        };

        const retryRes = await fetch('https://api.paystack.co/transaction/initialize', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${PAYSTACK_SECRET_KEY}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(retryPayload)
        });

        const retryData = await retryRes.json();
        if (retryRes.ok && retryData.status) {
          return res.status(200).json({
            status: true,
            message: 'Transaction initialized successfully (converted to NGN for test gateway compatibility)',
            data: {
              ...retryData.data,
              originalAmount: amount,
              originalCurrency: 'USD',
              chargeAmount: Math.round(Number(amount) * (CURRENCY_RATES.NGN || 1550)),
              chargeCurrency: 'NGN',
              reference
            }
          });
        }
      }

      return res.status(400).json({
        status: false,
        message: data.message || 'Paystack initialization failed',
        errors: data.errors
      });
    }

    return res.status(200).json({
      status: true,
      message: 'Transaction initialized successfully',
      data: {
        ...data.data,
        reference
      }
    });

  } catch (err) {
    console.error('Paystack initialization error:', err);
    return res.status(500).json({
      status: false,
      message: 'Server error initializing Paystack transaction',
      error: err.message
    });
  }
};

/**
 * Verify a Paystack Transaction
 * GET /api/paystack/verify/:reference
 */
export const verifyTransaction = async (req, res) => {
  try {
    const { reference } = req.params;

    if (!reference) {
      return res.status(400).json({
        status: false,
        message: 'Transaction reference is required for verification.'
      });
    }

    const response = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${PAYSTACK_SECRET_KEY}`,
        'Content-Type': 'application/json'
      }
    });

    const data = await response.json();

    if (!response.ok || !data.status) {
      return res.status(400).json({
        status: false,
        message: data.message || 'Transaction verification failed',
        data: data.data || null
      });
    }

    const tx = data.data;
    const isSuccess = tx.status === 'success';

    return res.status(200).json({
      status: true,
      isVerified: isSuccess,
      data: {
        reference: tx.reference,
        status: tx.status,
        gateway_response: tx.gateway_response,
        paid_at: tx.paid_at,
        created_at: tx.created_at,
        channel: tx.channel,
        currency: tx.currency,
        amount: tx.amount / 100, // Return standard unit
        fees: (tx.fees || 0) / 100,
        customer: {
          email: tx.customer?.email,
          customer_code: tx.customer?.customer_code,
          first_name: tx.customer?.first_name,
          last_name: tx.customer?.last_name,
          phone: tx.customer?.phone
        },
        authorization: {
          authorization_code: tx.authorization?.authorization_code,
          card_type: tx.authorization?.card_type,
          last4: tx.authorization?.last4,
          exp_month: tx.authorization?.exp_month,
          exp_year: tx.authorization?.exp_year,
          bank: tx.authorization?.bank,
          brand: tx.authorization?.brand
        },
        metadata: tx.metadata || {}
      }
    });

  } catch (err) {
    console.error('Paystack verification error:', err);
    return res.status(500).json({
      status: false,
      message: 'Server error during Paystack transaction verification',
      error: err.message
    });
  }
};

/**
 * Handle Paystack Webhook
 * POST /api/paystack/webhook
 */
export const handleWebhook = async (req, res) => {
  try {
    const event = req.body;
    console.log('Received Paystack Webhook Event:', event?.event);

    if (event?.event === 'charge.success') {
      const data = event.data;
      console.log(`Payment confirmed for reference ${data.reference} (${data.currency} ${data.amount / 100})`);
      // Here custom server actions can be executed if needed
    }

    return res.status(200).json({ status: 'success' });
  } catch (err) {
    console.error('Paystack webhook error:', err);
    return res.status(500).json({ status: 'error', message: err.message });
  }
};
