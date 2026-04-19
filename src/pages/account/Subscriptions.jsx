import { useEffect } from "react";
import useSubscriptionStore from "../../store/subscription.store";
import PlanCard from "../../components/subscriptions/PlanCard";
import { Link } from "react-router-dom";
import { ChevronLeft } from "lucide-react";

export default function Subscriptions() {
  const { plans, fetchPlans, loading, mySubscription } = useSubscriptionStore();

  useEffect(() => {
    fetchPlans();
  }, [fetchPlans]);

  if (loading)
    return (
      <div className="min-h-screen bg-bg-main flex items-center justify-center">
        <div className="text-text-secondary">Loading plans...</div>
      </div>
    );

  return (
    <div className="min-h-screen bg-bg-main py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-start">
          <Link
            to="/dashboard"
            className="flex gap-2  text-text-primary bg-button-secondary hover:bg-button-primary transition-all duration-150 ease-in-out px-4 py-2 rounded"
          >
            <ChevronLeft className="w-5" />
            Go Back to Dashboard
          </Link>
        </div>
        {/* Header Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-text-primary mb-4">
            Choose Your Plan
          </h1>
          <p className="text-text-secondary text-lg max-w-2xl mx-auto">
            Select the perfect plan for your needs. Upgrade or downgrade at any
            time.
          </p>

          {mySubscription && (
            <div className="mt-6 inline-flex items-center gap-2 px-4 py-2 bg-bg-primary rounded-full border border-bg-secondary">
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
              <span className="text-sm text-text-secondary">
                Current Plan:{" "}
                <span className="text-text-primary font-medium">
                  {mySubscription.plan?.name || "Free"}
                </span>
              </span>
            </div>
          )}
        </div>

        {/* Plans Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {plans.map((plan) => (
            <PlanCard
              key={plan.code}
              plan={plan}
              currentPlan={mySubscription?.plan}
            />
          ))}
        </div>

        {/* Features Comparison */}
        <div className="mt-16 bg-bg-primary rounded-2xl p-8 border border-bg-secondary">
          <h2 className="text-2xl font-semibold text-text-primary mb-6 text-center">
            All Plans Include
          </h2>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 bg-emerald-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                <svg
                  className="w-5 h-5 text-emerald-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
              <div>
                <h3 className="text-text-primary font-medium mb-1">
                  24/7 Support
                </h3>
                <p className="text-text-secondary text-sm">
                  Get help whenever you need it
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                <svg
                  className="w-5 h-5 text-blue-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                  />
                </svg>
              </div>
              <div>
                <h3 className="text-text-primary font-medium mb-1">
                  Secure & Reliable
                </h3>
                <p className="text-text-secondary text-sm">
                  Bank-level security for your data
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                <svg
                  className="w-5 h-5 text-purple-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 10V3L4 14h7v7l9-11h-7z"
                  />
                </svg>
              </div>
              <div>
                <h3 className="text-text-primary font-medium mb-1">
                  Regular Updates
                </h3>
                <p className="text-text-secondary text-sm">
                  New features added monthly
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="mt-12 text-center">
          <p className="text-text-secondary">
            Have questions?{" "}
            <a
              href="/support"
              className="text-purple-400 hover:text-purple-300 transition-colors"
            >
              Contact our support team
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
