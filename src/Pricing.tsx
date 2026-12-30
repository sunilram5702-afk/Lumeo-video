import { useState } from 'react';
import { Check, ShieldCheck, Sparkles, BadgeCheck } from 'lucide-react';
import { PRICING_PLANS } from '@/lib/types';
import type { PricingPlan } from '@/lib/types';
import { Modal } from './Modal';
import { InfoBanner } from './ErrorBanner';
import type { AuthApi } from '@/lib/auth';
import type { Settings } from '@/lib/settings';

interface PricingProps {
  auth: AuthApi;
  settings: Settings;
  onOpenAuth: () => void;
}

interface RazorpayCheckout {
  open: () => void;
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: 'INR';
  name: string;
  description: string;
  prefill: { email: string };
  theme: { color: string };
  handler: (response: { razorpay_payment_id: string }) => void;
  modal?: { ondismiss?: () => void };
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => RazorpayCheckout;
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function Pricing({ auth, settings, onOpenAuth }: PricingProps) {
  const [confirmPlan, setConfirmPlan] = useState<PricingPlan | null>(null);

  const grantCredits = (plan: PricingPlan) => {
    auth.addCredits(plan.credits);
    setConfirmPlan(null);
  };

  const handleBuy = async (plan: PricingPlan) => {
    if (!auth.user) {
      onOpenAuth();
      return;
    }
    if (settings.razorpayKeyId.trim()) {
      const loaded = await loadRazorpayScript();
      if (loaded && window.Razorpay) {
        const rzp = new window.Razorpay({
          key: settings.razorpayKeyId.trim(),
          amount: plan.priceInr * 100,
          currency: 'INR',
          name: 'Lumeo',
          description: `${plan.name} — ${plan.credits} credits`,
          prefill: { email: auth.user.email },
          theme: { color: '#6366f1' },
          handler: (response) => {
            if (response.razorpay_payment_id) grantCredits(plan);
          },
          modal: { ondismiss: () => undefined },
        });
        rzp.open();
        return;
      }
    }
    setConfirmPlan(plan);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-10 animate-fade-up">
      <div className="text-center mb-8">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-glow-400/30 bg-glow-500/10 text-xs font-semibold text-glow-300 mb-3">
          <Sparkles size={12} />
          Simple credit packs
        </span>
        <h1 className="font-display font-bold text-2xl sm:text-3xl">
          Bring your <span className="text-glow-gradient">cinematic vision</span> to life
        </h1>
        <p className="text-sm text-ink-dim mt-2 max-w-md mx-auto leading-relaxed">
          Credits never expire. 3s videos cost 2 credits, 5s videos cost 4 credits.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {PRICING_PLANS.map((plan) => (
          <div
            key={plan.id}
            className={`relative rounded-2xl p-6 flex flex-col transition-all duration-300 hover:-translate-y-1 ${
              plan.popular
                ? 'border-2 border-glow-400/60 bg-gradient-to-b from-glow-500/15 to-obsidian-850 shadow-glow'
                : 'glass hover:border-white/20'
            }`}
          >
            {plan.popular && (
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-gradient-to-r from-glow-500 to-violet-glow text-[10px] font-bold tracking-wide text-white shadow-glow-sm">
                POPULAR
              </span>
            )}
            <h3 className="font-display font-semibold text-lg">{plan.name}</h3>
            <p className="text-xs text-ink-faint mt-0.5">{plan.blurb}</p>
            <div className="mt-4 flex items-baseline gap-1.5">
              <span className="font-display font-bold text-3xl">₹{plan.priceInr}</span>
              <span className="text-xs text-ink-faint">one-time</span>
            </div>
            <p className="mt-1 text-sm font-semibold text-glow-300">
              {plan.credits} credits <span className="text-ink-faint font-normal">({plan.videos})</span>
            </p>
            <ul className="mt-5 space-y-2.5 flex-1">
              {plan.features.map((f) => (
                <li key={f} className="flex items-start gap-2 text-xs text-ink-dim">
                  <Check size={13} className="text-success shrink-0 mt-0.5" />
                  {f}
                </li>
              ))}
            </ul>
            <button
              onClick={() => handleBuy(plan)}
              className={`mt-6 w-full py-2.5 text-sm ${plan.popular ? 'btn-primary' : 'btn-ghost'}`}
            >
              Buy Credits
            </button>
          </div>
        ))}
      </div>

      <div className="mt-8 max-w-lg mx-auto space-y-3">
        <InfoBanner>
          Demo mode: without a live Razorpay key, purchases are confirmed locally for testing and credits are added
          instantly on this device. Add your Razorpay Key ID in Settings to enable real checkout.
        </InfoBanner>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-5 text-[11px] text-ink-faint">
          <span className="flex items-center gap-1.5">
            <ShieldCheck size={13} className="text-success" />
            Secure payments via UPI, Cards &amp; NetBanking (Razorpay)
          </span>
          <span className="flex items-center gap-1.5">
            <BadgeCheck size={13} className="text-glow-300" />
            GST invoice ready for business accounts
          </span>
        </div>
      </div>

      <Modal open={confirmPlan !== null} onClose={() => setConfirmPlan(null)} title="Confirm demo top-up">
        {confirmPlan && (
          <div className="space-y-4">
            <div className="rounded-xl bg-obsidian-900/70 border border-white/10 p-4 text-center">
              <p className="text-sm text-ink-dim">You are adding</p>
              <p className="font-display font-bold text-2xl text-glow-300 mt-1">{confirmPlan.credits} credits</p>
              <p className="text-xs text-ink-faint mt-1">
                {confirmPlan.name} pack · ₹{confirmPlan.priceInr} (test mode — no real charge)
              </p>
            </div>
            <InfoBanner>
              No live Razorpay key is configured, so this is a local test top-up. Credits are added to your account on
              this device only.
            </InfoBanner>
            <button onClick={() => grantCredits(confirmPlan)} className="btn-primary w-full py-2.5 text-sm">
              Confirm &amp; add {confirmPlan.credits} credits
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
}
