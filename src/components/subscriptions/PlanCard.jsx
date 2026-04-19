import { useState } from "react";
import { createSubscription } from "../../api/subscriptions.api";
import useSubscriptionStore from "../../store/subscription.store";

export default function PlanCard({ plan, currentPlan }) {
  const fetchMySubscription = useSubscriptionStore(
    (s) => s.fetchMySubscription,
  );

  const [loading, setLoading] = useState(false);

  const isCurrentPlan = currentPlan?.code === plan.code;
  const isPopular =
    plan.name?.toLowerCase().includes("pro") ||
    plan.name?.toLowerCase().includes("premium");

  const loadRazorpay = () => {
    return new Promise((resolve) => {
      if (window.Razorpay) return resolve(true);

      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handleSubscribe = async () => {
    if (loading) return;
    setLoading(true);

    const loaded = await loadRazorpay();
    if (!loaded) {
      setLoading(false);
      return;
    }

    const res = await createSubscription(plan.code);

    const options = {
      subscription_id: res.data.razorpay_subscription_id,
      name: "Cricket SaaS",
      handler: async () => {
        await fetchMySubscription();
        setLoading(false);
      },
      modal: {
        ondismiss: () => {
          setLoading(false);
        },
      },
    };

    const rzp = new window.Razorpay(options);
    rzp.open();
  };

  // Extract price from plan (adjust based on your data structure)
  const getPrice = () => {
    if (plan.price !== undefined) return plan.price;
    if (plan.amount !== undefined) return plan.amount / 100; // Convert paise to rupees
    return null;
  };

  const price = getPrice();

  return (
    <div
      className={`relative bg-bg-primary rounded-2xl p-8 border-2 transition-all duration-300 hover:scale-105 ${
        isCurrentPlan
          ? "border-emerald-500 shadow-lg shadow-emerald-500/20"
          : isPopular
            ? "border-purple-500 shadow-lg shadow-purple-500/20"
            : "border-bg-secondary hover:border-bg-secondary/50"
      }`}
    >
      {/* Popular Badge */}
      {isPopular && !isCurrentPlan && (
        <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
          <span className="bg-gradient-to-r from-purple-600 to-purple-700 text-white text-xs font-bold px-4 py-1 rounded-full shadow-lg">
            MOST POPULAR
          </span>
        </div>
      )}

      {/* Current Plan Badge */}
      {isCurrentPlan && (
        <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
          <span className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-xs font-bold px-4 py-1 rounded-full shadow-lg flex items-center gap-2">
            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                clipRule="evenodd"
              />
            </svg>
            CURRENT PLAN
          </span>
        </div>
      )}

      {/* Plan Header */}
      <div className="text-center mb-6">
        <h3 className="text-2xl font-bold text-text-primary mb-2">
          {plan.name}
        </h3>
        <div className="flex items-baseline justify-center gap-1">
          {price !== null ? (
            <>
              <span className="text-4xl font-bold text-text-primary">
                ₹{price}
              </span>
              <span className="text-text-secondary">
                /{plan.billing_cycle || "month"}
              </span>
            </>
          ) : (
            <span className="text-2xl font-bold text-text-primary">
              Contact Sales
            </span>
          )}
        </div>
      </div>

      {/* Plan Description */}
      {plan.description && (
        <p className="text-text-secondary text-center mb-6 text-sm">
          {plan.description}
        </p>
      )}

      {/* Features List */}
      <div className="space-y-3 mb-8">
        {plan.features?.map((feature, index) => (
          <div key={index} className="flex items-start gap-3">
            <div className="w-5 h-5 bg-emerald-500/20 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
              <svg
                className="w-3 h-3 text-emerald-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={3}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
            <span className="text-text-secondary text-sm">{feature}</span>
          </div>
        )) || (
          // Default features if none provided
          <>
            <div className="flex items-start gap-3">
              <div className="w-5 h-5 bg-emerald-500/20 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <svg
                  className="w-3 h-3 text-emerald-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={3}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
              <span className="text-text-secondary text-sm">
                Full access to platform
              </span>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-5 h-5 bg-emerald-500/20 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <svg
                  className="w-3 h-3 text-emerald-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={3}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
              <span className="text-text-secondary text-sm">
                Priority support
              </span>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-5 h-5 bg-emerald-500/20 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <svg
                  className="w-3 h-3 text-emerald-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={3}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
              <span className="text-text-secondary text-sm">
                Regular updates
              </span>
            </div>
          </>
        )}
      </div>

      {/* Subscribe Button */}
      <button
        onClick={handleSubscribe}
        disabled={loading || isCurrentPlan}
        className={`w-full py-3 px-6 rounded-lg font-medium transition-all duration-200 ${
          isCurrentPlan
            ? "bg-bg-secondary text-text-secondary cursor-not-allowed"
            : loading
              ? "bg-button-primary/50 text-text-primary cursor-wait"
              : "bg-button-primary text-text-primary hover:opacity-90 shadow-lg hover:shadow-xl"
        }`}
        style={!isCurrentPlan && !loading ? { backgroundColor: "#6B1991" } : {}}
      >
        {loading ? (
          <span className="flex items-center justify-center gap-2">
            <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
                fill="none"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            Processing...
          </span>
        ) : isCurrentPlan ? (
          "Current Plan"
        ) : (
          "Subscribe Now"
        )}
      </button>

      {/* Billing Info */}
      <p className="text-center text-text-secondary text-xs mt-4">
        Billed {plan.billing_cycle || "monthly"}. Cancel anytime.
      </p>
    </div>
  );
}
