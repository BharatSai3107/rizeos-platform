// Legacy Stripe-based service disabled. Keeping a minimal placeholder to avoid runtime errors.
class PaymentService {
  constructor() {}

  /**
   * Create a payment intent for one-time payments
   */
  async createPaymentIntent() {
    return { success: false, error: 'Disabled: Legacy payment flow removed' };
  }

  /**
   * Create a job posting payment
   */
  async createJobPostingPayment() {
    return { success: false, error: 'Disabled: Legacy payment flow removed' };
  }

  /**
   * Create a customer in Stripe
   */
  async createCustomer() {
    return { success: false, error: 'Disabled: Legacy payment flow removed' };
  }

  /**
   * Get payment methods for a customer
   */
  async getPaymentMethods() {
    return { success: false, error: 'Disabled: Legacy payment flow removed' };
  }

  /**
   * Process a refund
   */
  async processRefund() {
    return { success: false, error: 'Disabled: Legacy payment flow removed' };
  }

  /**
   * Get payment history for a customer
   */
  async getPaymentHistory() {
    return { success: false, error: 'Disabled: Legacy payment flow removed' };
  }

  /**
   * Create a checkout session for job posting payments
   */
  async createJobPostingCheckout() {
    return { success: false, error: 'Disabled: Legacy payment flow removed' };
  }

  /**
   * Create a checkout session for one-time payments
   */
  async createCheckoutSession() {
    return { success: false, error: 'Disabled: Legacy payment flow removed' };
  }

  // Method to handle successful job posting payment
  async handleJobPostingSuccess() {
    return { success: false, error: 'Disabled: Legacy payment flow removed' };
  }
}

module.exports = new PaymentService();
