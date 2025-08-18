const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const paymentService = require('../services/paymentService');

/**
 * @route   POST /api/payments/create-payment-intent
 * @desc    Create a payment intent for one-time payments
 * @access  Private
 */
router.post('/create-payment-intent', authenticateToken, async (req, res) => {
  try {
    const { amount, currency = 'usd', metadata = {} } = req.body;
    
    if (!amount || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Valid amount is required'
      });
    }

    const result = await paymentService.createPaymentIntent(amount, currency, {
      ...metadata,
      userId: req.user.id,
      userEmail: req.user.email
    });

    if (result.success) {
      res.json({
        success: true,
        data: result
      });
    } else {
      res.status(400).json({
        success: false,
        message: result.error
      });
    }
  } catch (error) {
    console.error('Payment intent creation error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});


/**
 * @route   POST /api/payments/create-customer
 * @desc    Create a Stripe customer
 * @access  Private
 */
router.post('/create-customer', authenticateToken, async (req, res) => {
  try {
    const { metadata = {} } = req.body;

    const result = await paymentService.createCustomer(
      req.user.email,
      `${req.user.firstName} ${req.user.lastName}`,
      {
        ...metadata,
        userId: req.user.id
      }
    );

    if (result.success) {
      res.json({
        success: true,
        data: {
          customerId: result.customerId
        }
      });
    } else {
      res.status(400).json({
        success: false,
        message: result.error
      });
    }
  } catch (error) {
    console.error('Customer creation error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * @route   GET /api/payments/payment-methods/:customerId
 * @desc    Get payment methods for a customer
 * @access  Private
 */
router.get('/payment-methods/:customerId', authenticateToken, async (req, res) => {
  try {
    const { customerId } = req.params;

    const result = await paymentService.getPaymentMethods(customerId);

    if (result.success) {
      res.json({
        success: true,
        data: result.paymentMethods
      });
    } else {
      res.status(400).json({
        success: false,
        message: result.error
      });
    }
  } catch (error) {
    console.error('Get payment methods error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * @route   POST /api/payments/refund
 * @desc    Process a refund
 * @access  Private
 */
router.post('/refund', authenticateToken, async (req, res) => {
  try {
    const { paymentIntentId, amount, reason = 'requested_by_customer' } = req.body;
    
    if (!paymentIntentId || !amount) {
      return res.status(400).json({
        success: false,
        message: 'Payment intent ID and amount are required'
      });
    }

    const result = await paymentService.processRefund(paymentIntentId, amount, reason);

    if (result.success) {
      res.json({
        success: true,
        data: result
      });
    } else {
      res.status(400).json({
        success: false,
        message: result.error
      });
    }
  } catch (error) {
    console.error('Refund processing error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * @route   GET /api/payments/history/:customerId
 * @desc    Get payment history for a customer
 * @access  Private
 */
router.get('/history/:customerId', authenticateToken, async (req, res) => {
  try {
    const { customerId } = req.params;
    const { limit = 10 } = req.query;

    const result = await paymentService.getPaymentHistory(customerId, parseInt(limit));

    if (result.success) {
      res.json({
        success: true,
        data: result.charges
      });
    } else {
      res.status(400).json({
        success: false,
        message: result.error
      });
    }
  } catch (error) {
    console.error('Get payment history error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});


/**
 * @route   POST /api/payments/checkout-session
 * @desc    Create a checkout session for one-time payments
 * @access  Private
 */
router.post('/checkout-session', authenticateToken, async (req, res) => {
  try {
    const { priceId, successUrl, cancelUrl, metadata = {} } = req.body;
    
    if (!priceId || !successUrl || !cancelUrl) {
      return res.status(400).json({
        success: false,
        message: 'Price ID, success URL, and cancel URL are required'
      });
    }

    // Create or get customer
    let customerResult = await paymentService.createCustomer(
      req.user.email,
      `${req.user.firstName} ${req.user.lastName}`,
      { userId: req.user.id }
    );

    if (!customerResult.success) {
      return res.status(400).json({
        success: false,
        message: 'Failed to create customer'
      });
    }

    const result = await paymentService.createCheckoutSession(
      priceId,
      customerResult.customerId,
      successUrl,
      cancelUrl,
      {
        ...metadata,
        userId: req.user.id,
        userEmail: req.user.email
      }
    );

    if (result.success) {
      res.json({
        success: true,
        data: result
      });
    } else {
      res.status(400).json({
        success: false,
        message: result.error
      });
    }
  } catch (error) {
    console.error('Checkout session creation error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * @route   GET /api/payments/webhook
 * @desc    Stripe webhook endpoint for payment events
 * @access  Public
 */
router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;

  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret);
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Handle the event
  switch (event.type) {
    case 'payment_intent.succeeded':
      const paymentIntent = event.data.object;
      console.log('Payment succeeded:', paymentIntent.id);
      // Handle successful payment
      break;
    case 'payment_intent.payment_failed':
      const failedPayment = event.data.object;
      console.log('Payment failed:', failedPayment.id);
      // Handle failed payment
      break;
    case 'customer.subscription.created':
      const subscription = event.data.object;
      console.log('Subscription created:', subscription.id);
      // Handle subscription creation
      break;
    case 'customer.subscription.updated':
      const updatedSubscription = event.data.object;
      console.log('Subscription updated:', updatedSubscription.id);
      // Handle subscription update
      break;
    default:
      console.log(`Unhandled event type: ${event.type}`);
  }

  res.json({ received: true });
});

module.exports = router;
