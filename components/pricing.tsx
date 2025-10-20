"use client";
import { User } from '@/lib/types';
import { ArrowRight, Check, Gem, X } from 'lucide-react';
import { Fragment, useEffect, useState } from 'react';
import AuthModal from './auth-modal';
import { Switch } from './ui/switch';
import { calculatePrice } from '@/lib/plans';
import axios from 'axios';
import { useRouter } from 'next/navigation';

interface Subscription {
  status: "active" | "expired";
  plan: "FREE" | "PRO" | "MAX";
}

export default function PricingPage({ user }: { user: User | null }) {
    const [loading, setLoading] = useState(false);
    const [selectedPlan, setSelectedPlan] = useState<"PRO" | "MAX">("PRO");
    const [authModal, setAuthModal] = useState(false);
    const [isMonthly, setIsMonthly] = useState(false);
    const [billingInterval, setBillingInterval] = useState<"MONTHLY" | "YEARLY">("YEARLY");
    const [subscription, setSubscription] = useState<Subscription | null>(null);
    const router = useRouter();

    useEffect(() => {
      if (user) {
        fetch("/api/payment/get-subscription", {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        }).then((res) => res.json()).then((data) => {
          setSubscription(data.subscription);
        }).catch((error) => {
          setSubscription(null);
        });
      }
    }, [user]);

    const userId = user?.userId;

    const price = calculatePrice(selectedPlan, billingInterval);

    const handlePayment = async (plan: "PRO" | "MAX") => {
    setLoading(true);
    try {
      const { data } = await axios.post("/api/payment/create-order", {
        userId,
        plan,
        billingInterval,
      });

      const options = {
        key: data.razorpayKeyId,
        amount: data.amount,
        currency: data.currency,
        order_id: data.orderId,
        name: "Framora",
        description: `${selectedPlan} Plan - ${billingInterval === "YEARLY" ? "Yearly" : "Monthly"}`,
        prefill: {
          name: user?.firstName + " " + user?.lastName,
          email: user?.email,
        },
        theme: {
          color: "#3399cc",
        },
        handler: async function (response: any) {
          try {
            await axios.post("/api/payment/verify", {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              userId,
              plan,
              billingInterval,
            });
            alert("Payment successful! Your plan is now active.");
            window.location.reload();
          } catch (error) {
            alert("Payment verification failed. Please contact support.");
            console.error(error);
          }
        },
      };

      const razorpay = new (window as any).Razorpay(options);
      razorpay.on("payment.failed", function (response: any) {
        alert("Payment failed: " + response.error.description);
      });
      razorpay.open();
      } catch (error) {
        alert("Failed to initiate payment");
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    const handleAuthModal = (value: boolean) => {
        setAuthModal(value)
    }

    const handleUpgrade = (plan: "FREE" | "PRO" | "MAX") => {
        if (user) {
            if (plan === "FREE") {
                router.push("/playground");
            } else {
                setSelectedPlan(plan);
                handlePayment(plan);
            }
        } else {
            handleAuthModal(true)
        }
    }

  const getPlanPrice = (planName: string) => {
    if (planName === 'FREE') return { price: '₹0', unit: 'Lifetime' };
    if (planName === 'PRO') {
      return isMonthly 
        ? { price: '₹499', unit: '/ month' }
        : { price: '₹399', unit: '/ month' };
    }
    if (planName === 'MAX') {
      return isMonthly 
        ? { price: '₹999', unit: '/ month' }
        : { price: '₹899', unit: '/ month' };
    }
    return { price: '₹0', unit: '' };
  };

  const plans = [
    {
      id: 'free',
      name: 'FREE',
      button: 'Start today',
      highlight: false
    },
    {
      id: 'pro',
      name: 'PRO',
      button: 'Upgrade',
      highlight: true
    },
    {
      id: 'max',
      name: 'MAX',
      button: 'Upgrade',
      highlight: false
    }
  ];

  const features = [
    { label: 'Requests per month', values: ['50', '100', '300'], hasTooltip: false },
    { label: 'Model Access', values: ['Lite', 'Pro', 'Pro']},
    { label: 'Watermark', values: [true, false, false] },
    { label: 'Commercial use', values: [false, true, true] },
    { label: 'Unlimited Exports', values: [true, true, true] },
    { label: 'Export Format', values: ['WEBM', 'WEBM', 'WEBM'] },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Grid background pattern */}
      <div className="absolute inset-0 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-950"></div>
      <div className="absolute inset-0" style={{
        backgroundImage: `linear-gradient(rgba(71, 85, 105, 0.05) 1px, transparent 1px),
                         linear-gradient(90deg, rgba(71, 85, 105, 0.05) 1px, transparent 1px)`,
        backgroundSize: '50px 50px'
      }}></div>
      
      <div className="relative max-w-7xl mx-auto px-4 py-8 mt-16 md:mt-8 md:py-16">
        {/* Header */}
        <div className="text-center mb-8 md:mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-800/50 border border-sky-900/30 text-sky-200/70 text-sm mb-6 md:mb-8">
            <span className="text-sm"><Gem size={11} /></span>
            <span>Pricing</span>
          </div>
          <div className='max-w-7xl sm:max-w-xl md:max-w-2xl lg:max-w-3xl mx-auto text-balance'>
            <h1 className="text-2xl md:text-4xl lg:text-5xl font-bold mb-2 text-white text-center">
                Simple <span className="italic text-blue-400">Pricing</span> for Powerful <span className="italic text-blue-400">Animations</span>
            </h1>
            <h3 className="text-md md:text-lg lg:text-xl font-medium text-slate-400 pt-2 text-center">
                No hidden fees. No credit card required to start. Upgrade anytime to unlock premium features and unlimited animations.
            </h3>
          </div>
        </div>

        {/* Mobile/Tablet View - Stacked Cards */}
        <div className="md:hidden space-y-6">
          {plans.map((plan, idx) => (
            <div
              key={idx}
              className={`rounded-lg border overflow-hidden ${
                plan.highlight
                  ? 'bg-slate-800/20 border-sky-900/30'
                  : 'bg-slate-900/20 border-slate-800/30'
              }`}
            >
              {/* Plan Header */}
              <div className="p-6 border-b border-slate-800/30">
                <h3 className={`text-xl font-semibold mb-4 text-center ${
                  plan.highlight ? 'text-sky-100/90' : 'text-sky-400/80'
                }`}>
                  {plan.name}
                </h3>
                <div className="text-center mb-4">
                  <span className="text-4xl md:text-5xl font-bold">{getPlanPrice(plan.name).price}</span>
                  {getPlanPrice(plan.name).unit && (
                    <span className="text-sm md:text-base text-slate-400 ml-1">{getPlanPrice(plan.name).unit}</span>
                  )}
                </div>
                <div className="text-slate-400 text-sm text-center mb-6 flex items-center justify-center gap-2">
                  {plan.name !== "FREE" && (
                    <>
                      <span>Monthly</span>
                      <Switch 
                        checked={!isMonthly} 
                        onCheckedChange={(v) => {
                          setIsMonthly(!v); 
                          setBillingInterval(!v ? "MONTHLY" : "YEARLY")
                        }} 
                        className="w-8 h-4 cursor-pointer" 
                      />
                      <span>Yearly</span>
                    </>
                  )}
                  {plan.name === "FREE" && <span>Forever free</span>}
                </div>
                <button
                  className={`w-full px-6 py-2.5 rounded transition-all duration-300 text-sm hover:scale-105 flex items-center gap-2 justify-center ${
                    plan.highlight
                      ? 'bg-slate-100 text-slate-900 hover:bg-white hover:shadow-lg hover:shadow-sky-500/10 font-medium'
                      : 'bg-transparent border border-sky-900/40 text-sky-200/70 hover:bg-sky-950/30 hover:border-sky-800/50'
                  }`}
                  disabled={loading}
                  onClick={() => {
                    if (subscription?.status === 'active' && subscription.plan === "MAX") {
                      router.push('/playground');
                      return;
                    }else{
                      if (subscription?.status === 'active' && subscription.plan === plan.name) {
                        router.push('/playground');
                        return;
                      }
                    }
                    handleUpgrade(plan.name as "FREE" | "PRO" | "MAX")
                  }}
                >
                  {subscription?.status === 'active' && subscription.plan === plan.name ? "Playground" : plan.button} {subscription?.status === 'active' && subscription.plan === plan.name && <ArrowRight size={16} />}
                </button>
              </div>

              {/* Features */}
              <div className="p-6 space-y-4">
                {features.map((feature, featureIdx) => (
                  <div key={featureIdx} className="flex items-center justify-between">
                    <span className="text-slate-400 text-sm">
                      {feature.label}
                      {feature.hasTooltip && (
                        <span className="ml-2 inline-flex items-center justify-center w-4 h-4 rounded-full bg-slate-700/50 text-slate-500 text-xs">?</span>
                      )}
                    </span>
                    <div className="text-slate-300">
                      {typeof feature.values[idx] === 'boolean' ? (
                        feature.values[idx] ? (
                          <div className="w-7 h-7 rounded-full bg-sky-500/15 flex items-center justify-center">
                            <Check className="w-4 h-4 text-sky-400/80" />
                          </div>
                        ) : (
                          <div className="w-7 h-7 rounded-full bg-red-500/15 flex items-center justify-center">
                            <X className="w-4 h-4 text-red-400/80" />
                          </div>
                        )
                      ) : (
                        <span className="text-sm">{feature.values[idx]}</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Desktop View - Table Layout */}
        <div className={`hidden md:grid gap-0 border border-slate-800/30 rounded-lg overflow-hidden`} style={{ gridTemplateColumns: `1fr repeat(${plans.length}, 1fr)` }}>
          {/* Header Row with Plan Names and Pricing */}
          <div className="col-span-1 bg-slate-900/30 h-60 border-b border-slate-800/30 flex items-end p-6">
            <div className="text-xl font-semibold">Features</div>
          </div>
          
          {plans.map((plan, idx) => (
            <div
              key={idx}
              className={`h-60 p-6 flex flex-col items-center justify-center border-b ${
                plan.highlight 
                  ? 'bg-slate-800/20 border-sky-900/30' 
                  : 'bg-slate-900/20 border-slate-800/30'
              } ${idx > 0 ? 'border-l' : ''} ${plan.highlight ? 'border-l-sky-900/30' : 'border-l-slate-800/30'}`}
            >
              <h3 className={`text-xl font-semibold mb-4 ${
                plan.highlight ? 'text-sky-100/90' : 'text-sky-400/80'
              }`}>
                {plan.name}
              </h3>
              <div className="text-5xl font-bold mb-2">{getPlanPrice(plan.name).price}</div>
              {getPlanPrice(plan.name).unit && (
                <span className={`text-sm mb-1 ${plan.highlight ? 'text-slate-300' : 'text-slate-400'}`}>
                  {getPlanPrice(plan.name).unit}
                </span>
              )}
              <div className={`text-sm mb-6 flex items-center justify-center gap-2 ${plan.highlight ? 'text-slate-300' : 'text-slate-400'}`}>
                {plan.name !== "FREE" && (
                  <>
                    <span>Monthly</span>
                    <Switch 
                      checked={!isMonthly} 
                      onCheckedChange={(v) => {
                        setIsMonthly(!v); 
                        setBillingInterval(!v ? "MONTHLY" : "YEARLY")
                      }} 
                      className='w-8 h-4 cursor-pointer' 
                    />
                    <span>Yearly</span>
                  </>
                )}
                {plan.name === "FREE" && <span>Forever free</span>}
              </div>
              <button
                disabled={loading}
                onClick={() => {
                  if (subscription?.status === 'active' && subscription.plan === "MAX") {
                    router.push('/playground');
                    return;
                  }else{
                    if (subscription?.status === 'active' && subscription.plan === plan.name) {
                      router.push('/playground');
                      return;
                    }
                  }
                  handleUpgrade(plan.name as "FREE" | "PRO" | "MAX")
                }}
                className={`w-full px-6 py-2.5 rounded transition-all duration-300 text-sm hover:scale-105 flex items-center gap-2 justify-center ${
                  plan.highlight
                    ? 'bg-slate-100 text-slate-900 hover:bg-white hover:shadow-lg hover:shadow-sky-500/10 font-medium'
                    : 'bg-transparent border border-sky-900/40 text-sky-200/70 hover:bg-sky-950/30 hover:border-sky-800/50'
                }`}
              >
                {subscription?.status === 'active' && subscription.plan === plan.name ? "Playground" : plan.button} {subscription?.status === 'active' && subscription.plan === plan.name && <ArrowRight size={16} />}
              </button>
            </div>
          ))}

          {/* Feature Rows */}
          {features.map((feature, featureIdx) => (
            <Fragment key={featureIdx}>
              {/* Feature Label */}
              <div className={`p-6 h-20 flex items-center bg-slate-900/30 ${
                featureIdx < features.length - 1 ? 'border-b border-slate-800/30' : ''
              }`}>
                <span className="text-slate-400">
                  {feature.label}
                  {feature.hasTooltip && (
                    <span className="ml-2 inline-flex items-center justify-center w-4 h-4 rounded-full bg-slate-700/50 text-slate-500 text-xs">?</span>
                  )}
                </span>
              </div>
              
              {/* Feature Values for Each Plan */}
              {plans.map((plan, planIdx) => (
                <div
                  key={planIdx}
                  className={`h-20 flex items-center justify-center ${
                    plan.highlight 
                      ? 'bg-slate-800/20' 
                      : 'bg-slate-900/20'
                  } ${planIdx > 0 ? 'border-l' : ''} ${
                    plan.highlight ? 'border-l-sky-900/30' : 'border-l-slate-800/30'
                  } ${featureIdx < features.length - 1 ? 'border-b' : ''} ${
                    plan.highlight && featureIdx < features.length - 1 ? 'border-b-sky-900/30' : 'border-b-slate-800/30'
                  }`}
                >
                  {typeof feature.values[planIdx] === 'boolean' ? (
                    feature.values[planIdx] ? (
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        plan.highlight ? 'bg-sky-500/20' : 'bg-sky-500/15'
                      }`}>
                        <Check className={`w-5 h-5 ${
                          plan.highlight ? 'text-sky-300/90' : 'text-sky-400/80'
                        }`} />
                      </div>
                    ) : (
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        plan.highlight ? 'bg-red-500/20' : 'bg-red-500/15'
                      }`}>
                        <X className={`w-5 h-5 ${
                          plan.highlight ? 'text-red-300/90' : 'text-red-400/80'
                        }`} />
                      </div>
                    )
                  ) : (
                    <span className={plan.highlight ? 'text-slate-300' : 'text-slate-400'}>
                      {feature.values[planIdx]}
                    </span>
                  )}
                </div>
              ))}
            </Fragment>
          ))}
        </div>
      </div>
      <AuthModal authModal={authModal} handleAuthModal={handleAuthModal} />
    </div>
  );
}