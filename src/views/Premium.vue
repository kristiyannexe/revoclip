<template>
  <div class="premium-page">
    <!-- Header -->
    <div class="premium-header">
      <div class="premium-badge">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
        </svg>
        PREMIUM
      </div>
      <h1>Upgrade to Premium</h1>
      <p>Unlock all features and take your clips to the next level</p>
    </div>

    <!-- Pricing Toggle -->
    <div class="billing-toggle">
      <span :class="{ active: !isYearly }">Monthly</span>
      <div class="toggle-switch" :class="{ active: isYearly }" @click="isYearly = !isYearly">
        <div class="toggle-knob"></div>
      </div>
      <span :class="{ active: isYearly }">
        Yearly
        <span class="save-badge">Save 20%</span>
      </span>
    </div>

    <!-- Pricing Cards -->
    <div class="pricing-cards">
      <!-- Free Plan -->
      <div class="pricing-card">
        <div class="plan-header">
          <h3>Free</h3>
          <div class="plan-price">
            <span class="currency">$</span>
            <span class="amount">0</span>
            <span class="period">/month</span>
          </div>
        </div>
        <ul class="plan-features">
          <li><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg> 720p Recording</li>
          <li><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg> 30 Second Clips</li>
          <li><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg> Basic Editor</li>
          <li><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg> 5GB Cloud Storage</li>
          <li class="disabled"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg> No Watermark</li>
          <li class="disabled"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg> 4K Recording</li>
        </ul>
        <button class="btn btn-outline" disabled>Current Plan</button>
      </div>

      <!-- Pro Plan -->
      <div class="pricing-card featured" :class="{ 'plan-activated': activatedPlan === 'pro' }">
        <div class="featured-badge" v-if="activatedPlan !== 'pro'">FREE Forever</div>
        <div class="featured-badge activated-badge" v-else>✓ ACTIVATED</div>
        <div class="plan-header">
          <h3>Pro</h3>
          <div class="plan-price">
            <span class="currency">€</span>
            <span class="amount">0.00</span>
            <span class="period">FREE</span>
          </div>
          <p class="billed-text free-text">✨ Lifetime Access!</p>
        </div>
        <ul class="plan-features">
          <li><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg> 1080p 60fps Recording</li>
          <li><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg> 5 Minute Clips</li>
          <li><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg> Advanced Editor</li>
          <li><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg> 50GB Cloud Storage</li>
          <li><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg> No Watermark</li>
          <li><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg> Priority Support</li>
        </ul>
        <button class="btn btn-primary" @click="activatePlan('pro')" :disabled="activatedPlan === 'pro'">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
          {{ activatedPlan === 'pro' ? 'Current Plan' : 'Activate Free' }}
        </button>
      </div>

      <!-- Ultimate Plan -->
      <div class="pricing-card" :class="{ 'plan-activated': activatedPlan === 'ultimate' }">
        <div class="featured-badge activated-badge" v-if="activatedPlan === 'ultimate'">✓ ACTIVATED</div>
        <div class="plan-header">
          <h3>Ultimate</h3>
          <div class="plan-price">
            <span class="currency">€</span>
            <span class="amount">0.00</span>
            <span class="period">FREE</span>
          </div>
          <p class="billed-text free-text">✨ Lifetime Access!</p>
        </div>
        <ul class="plan-features">
          <li><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg> 4K 120fps Recording</li>
          <li><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg> Unlimited Clips</li>
          <li><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg> Pro Editor + AI Tools</li>
          <li><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg> Unlimited Cloud Storage</li>
          <li><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg> Custom Overlays</li>
          <li><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg> 24/7 Priority Support</li>
        </ul>
        <button class="btn btn-secondary" @click="activatePlan('ultimate')" :disabled="activatedPlan === 'ultimate'">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
          </svg>
          {{ activatedPlan === 'ultimate' ? 'Current Plan' : 'Activate Free' }}
        </button>
      </div>
    </div>

    <!-- Features Section -->
    <div class="features-section">
      <h2>Premium Features</h2>
      <div class="features-grid">
        <div class="feature-card">
          <div class="feature-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="2" y="3" width="20" height="14" rx="2"/>
              <line x1="8" y1="21" x2="16" y2="21"/>
              <line x1="12" y1="17" x2="12" y2="21"/>
            </svg>
          </div>
          <h4>4K Recording</h4>
          <p>Crystal clear recordings at up to 4K 120fps</p>
        </div>
        <div class="feature-card">
          <div class="feature-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
              <polyline points="17 8 12 3 7 8"/>
              <line x1="12" y1="3" x2="12" y2="15"/>
            </svg>
          </div>
          <h4>Cloud Storage</h4>
          <p>Access your clips from anywhere</p>
        </div>
        <div class="feature-card">
          <div class="feature-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 3l1.912 5.813a2 2 0 0 0 1.275 1.275L21 12l-5.813 1.912a2 2 0 0 0-1.275 1.275L12 21l-1.912-5.813a2 2 0 0 0-1.275-1.275L3 12l5.813-1.912a2 2 0 0 0 1.275-1.275L12 3z"/>
            </svg>
          </div>
          <h4>AI Tools</h4>
          <p>Auto-highlight, smart trimming & more</p>
        </div>
        <div class="feature-card">
          <div class="feature-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"/>
              <path d="M8 14s1.5 2 4 2 4-2 4-2"/>
              <line x1="9" y1="9" x2="9.01" y2="9"/>
              <line x1="15" y1="9" x2="15.01" y2="9"/>
            </svg>
          </div>
          <h4>No Watermark</h4>
          <p>Clean exports without branding</p>
        </div>
      </div>
    </div>

    <!-- Payment Methods -->
    <div class="payment-methods">
      <p>Secure payment powered by</p>
      <div class="stripe-badge">
        <svg width="60" height="25" viewBox="0 0 60 25" fill="currentColor">
          <path d="M59.64 14.28h-8.06c.19 1.93 1.6 2.55 3.2 2.55 1.64 0 2.96-.27 4.06-.68v2.95c-1.12.57-2.73.89-4.53.89-4.22 0-6.59-2.79-6.59-6.63 0-3.62 2.24-6.68 5.99-6.68 3.51 0 5.93 2.56 5.93 6.23v1.37zm-4.08-4.35c-.95 0-1.97.71-1.97 2.04h3.82c0-1.28-.79-2.04-1.85-2.04zM42.94 6.8c-2.01 0-3.49.94-4.11 1.9l-.1-1.51h-3.5v16.63l3.97-.85.01-4.04c.63.46 1.57 1.1 3.12 1.1 3.15 0 6.02-2.53 6.02-8.1-.01-5.11-2.93-7.72-5.41-7.13zm-.94 10.48c-1.04 0-1.65-.37-2.08-.83l-.02-6.57c.46-.52 1.08-.9 2.1-.9 1.61 0 2.73 1.8 2.73 4.16 0 2.39-1.12 4.14-2.73 4.14zM31.16 6.8h3.98v12.9h-3.98V6.8zm0-4.28l3.98-.85v3.13h-3.98V2.52zM23.51 7.72l-.24-1.02h-3.42v12.9h3.97v-8.75c.94-1.23 2.52-1 3.02-.83V6.96c-.52-.19-2.42-.53-3.33 1.76zM15.42 3.24l-3.89.83-.01 11.83c0 2.19 1.65 3.8 3.83 3.8 1.21 0 2.1-.22 2.59-.48v-3.22c-.48.19-2.83.87-2.83-1.31V10.1h2.83V6.8h-2.83l.31-3.56zM6.37 11.13c0-.65.53-1.01 1.41-1.01 1.26 0 2.85.38 4.11 1.07V7.6c-1.38-.55-2.74-.77-4.11-.77-3.36 0-5.6 1.76-5.6 4.69 0 4.57 6.3 3.84 6.3 5.81 0 .77-.67 1.02-1.6 1.02-1.39 0-3.16-.57-4.56-1.34v3.55c1.55.67 3.12.96 4.56.96 3.45 0 5.82-1.71 5.82-4.68 0-4.93-6.33-4.06-6.33-5.91z"/>
        </svg>
      </div>
      <div class="payment-icons">
        <span class="payment-icon">💳 Visa</span>
        <span class="payment-icon">💳 Mastercard</span>
        <span class="payment-icon">💳 Amex</span>
      </div>
    </div>

    <!-- Loading Overlay -->
    <div class="loading-overlay" v-if="isLoading">
      <div class="loading-spinner"></div>
      <p>Redirecting to checkout...</p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const isYearly = ref(false)
const isLoading = ref(false)
const activatedPlan = ref(null)

// Load current plan on mount
onMounted(async () => {
  if (window.electronAPI) {
    const plan = await window.electronAPI.getSetting('premiumPlan')
    if (plan) {
      activatedPlan.value = plan
    }
  }
})

// Activate Premium plan
const activatePlan = async (plan) => {
  isLoading.value = true
  
  try {
    if (window.electronAPI) {
      // Save premium status
      await window.electronAPI.setSetting('isPremium', true)
      await window.electronAPI.setSetting('premiumPlan', plan)
      await window.electronAPI.setSetting('premiumActivatedAt', new Date().toISOString())
      
      // Update UI immediately
      activatedPlan.value = plan
      
      // Open Stripe payment link
      await window.electronAPI.createStripeCheckout({ plan })
      
    } else {
      activatedPlan.value = plan
      alert(`${plan.charAt(0).toUpperCase() + plan.slice(1)} Premium activated!`)
    }
  } catch (error) {
    console.error('Activation error:', error)
  } finally {
    isLoading.value = false
  }
}
</script>

<style scoped>
.premium-page {
  max-width: 1100px;
  margin: 0 auto;
  padding: 20px;
}

/* Header */
.premium-header {
  text-align: center;
  margin-bottom: 40px;
}

.premium-badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: linear-gradient(135deg, rgba(168, 85, 247, 0.2), rgba(99, 102, 241, 0.2));
  border: 1px solid rgba(168, 85, 247, 0.3);
  border-radius: 20px;
  color: #a855f7;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 1px;
  margin-bottom: 16px;
}

.premium-header h1 {
  font-size: 36px;
  font-weight: 700;
  margin-bottom: 12px;
  background: linear-gradient(135deg, #fff, rgba(255,255,255,0.7));
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
}

.premium-header p {
  color: rgba(255, 255, 255, 0.5);
  font-size: 16px;
}

/* Billing Toggle */
.billing-toggle {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  margin-bottom: 40px;
}

.billing-toggle span {
  color: rgba(255, 255, 255, 0.5);
  font-size: 14px;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 8px;
}

.billing-toggle span.active {
  color: white;
}

.save-badge {
  padding: 3px 8px;
  background: rgba(34, 197, 94, 0.2);
  border-radius: 10px;
  color: #22c55e;
  font-size: 11px;
  font-weight: 600;
}

.toggle-switch {
  width: 50px;
  height: 26px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 13px;
  cursor: pointer;
  position: relative;
  transition: all 0.3s;
}

.toggle-switch.active {
  background: #a855f7;
}

.toggle-knob {
  position: absolute;
  top: 3px;
  left: 3px;
  width: 20px;
  height: 20px;
  background: white;
  border-radius: 50%;
  transition: all 0.3s;
}

.toggle-switch.active .toggle-knob {
  left: 27px;
}

/* Pricing Cards */
.pricing-cards {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
  margin-bottom: 60px;
}

.pricing-card {
  background: rgba(255, 255, 255, 0.02);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 20px;
  padding: 32px;
  position: relative;
  transition: all 0.3s;
}

.pricing-card:hover {
  border-color: rgba(255, 255, 255, 0.1);
  transform: translateY(-4px);
}

.pricing-card.featured {
  background: linear-gradient(135deg, rgba(168, 85, 247, 0.1), rgba(99, 102, 241, 0.05));
  border-color: rgba(168, 85, 247, 0.3);
  transform: scale(1.05);
}

.pricing-card.featured:hover {
  transform: scale(1.05) translateY(-4px);
}

.featured-badge {
  position: absolute;
  top: -12px;
  left: 50%;
  transform: translateX(-50%);
  padding: 6px 16px;
  background: linear-gradient(135deg, #a855f7, #6366f1);
  border-radius: 20px;
  color: white;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.plan-header {
  text-align: center;
  margin-bottom: 24px;
}

.plan-header h3 {
  font-size: 20px;
  font-weight: 600;
  margin-bottom: 16px;
  color: rgba(255, 255, 255, 0.9);
}

.plan-price {
  display: flex;
  align-items: baseline;
  justify-content: center;
  gap: 2px;
}

.plan-price .currency {
  font-size: 20px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.5);
}

.plan-price .amount {
  font-size: 42px;
  font-weight: 700;
  color: white;
  line-height: 1;
}

.plan-price .period {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.4);
}

.billed-text {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.4);
  margin-top: 8px;
}

.plan-features {
  list-style: none;
  padding: 0;
  margin: 0 0 28px;
}

.plan-features li {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 0;
  color: rgba(255, 255, 255, 0.75);
  font-size: 14px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.04);
}

.plan-features li:last-child {
  border-bottom: none;
}

.plan-features li svg {
  color: #22c55e;
  flex-shrink: 0;
}

.plan-features li.disabled {
  color: rgba(255, 255, 255, 0.3);
}

.plan-features li.disabled svg {
  color: rgba(255, 255, 255, 0.2);
}

.free-text {
  color: #22c55e !important;
  font-weight: 600;
}

/* Activated Plan */
.plan-activated {
  border-color: #22c55e !important;
  background: linear-gradient(135deg, rgba(34, 197, 94, 0.1), rgba(34, 197, 94, 0.05)) !important;
}

.activated-badge {
  background: linear-gradient(135deg, #22c55e, #16a34a) !important;
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  background: rgba(255, 255, 255, 0.1) !important;
}

/* Buttons */
.btn {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 14px 24px;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-outline {
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.15);
  color: rgba(255, 255, 255, 0.5);
}

.btn-outline:disabled {
  cursor: not-allowed;
}

.btn-primary {
  background: linear-gradient(135deg, #a855f7, #6366f1);
  border: none;
  color: white;
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(168, 85, 247, 0.4);
}

.btn-secondary {
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.15);
  color: white;
}

.btn-secondary:hover {
  background: rgba(255, 255, 255, 0.12);
  transform: translateY(-2px);
}

/* Features Section */
.features-section {
  text-align: center;
  margin-bottom: 60px;
}

.features-section h2 {
  font-size: 24px;
  font-weight: 700;
  margin-bottom: 32px;
}

.features-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
}

.feature-card {
  background: rgba(255, 255, 255, 0.02);
  border: 1px solid rgba(255, 255, 255, 0.04);
  border-radius: 16px;
  padding: 24px;
  text-align: center;
  transition: all 0.2s;
}

.feature-card:hover {
  border-color: rgba(168, 85, 247, 0.3);
  transform: translateY(-2px);
}

.feature-icon {
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, rgba(168, 85, 247, 0.15), rgba(99, 102, 241, 0.1));
  border-radius: 12px;
  margin: 0 auto 16px;
  color: #a855f7;
}

.feature-card h4 {
  font-size: 15px;
  font-weight: 600;
  margin-bottom: 8px;
  color: rgba(255, 255, 255, 0.9);
}

.feature-card p {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.45);
  line-height: 1.5;
}

/* Payment Methods */
.payment-methods {
  text-align: center;
  padding: 24px 0;
  border-top: 1px solid rgba(255, 255, 255, 0.04);
}

.payment-methods p {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.4);
  margin-bottom: 12px;
}

.stripe-badge {
  color: rgba(255, 255, 255, 0.6);
  margin-bottom: 12px;
}

.payment-icons {
  display: flex;
  justify-content: center;
  gap: 16px;
}

.payment-icon {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.5);
}

/* Loading Overlay */
.loading-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.8);
  backdrop-filter: blur(10px);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 20px;
  z-index: 1000;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 3px solid rgba(255, 255, 255, 0.1);
  border-top-color: #a855f7;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.loading-overlay p {
  color: rgba(255, 255, 255, 0.7);
  font-size: 14px;
}

/* Responsive */
@media (max-width: 900px) {
  .pricing-cards {
    grid-template-columns: 1fr;
  }
  .pricing-card.featured {
    transform: none;
  }
  .features-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
