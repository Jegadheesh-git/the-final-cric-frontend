import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import useSubscriptionStore from "../../store/subscription.store";
import { Link } from "react-router-dom";


export default function Dashboard() {
  const navigate = useNavigate();
  const { mySubscription, fetchMySubscription, loading } =
    useSubscriptionStore();

  useEffect(() => {
    fetchMySubscription();
  }, [fetchMySubscription]);

  if (loading) return null;

  const isActive = mySubscription?.status === "active";
  const planName = mySubscription?.plan?.name ?? "Free";

  return (
    <div className="min-h-screen bg-bg-main py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header Section */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-text-primary mb-2">
            Welcome Back!
          </h1>
          <p className="text-text-secondary">
            Manage your subscription and account settings
          </p>
        </div>

        {/* Subscription Card */}
        <div className="bg-bg-primary rounded-2xl shadow-2xl overflow-hidden mb-6 border border-bg-secondary">
          <div
            className={`h-2 ${isActive ? "bg-linear-to-r from-emerald-500 to-teal-500" : "bg-gradient-to-r from-gray-600 to-gray-700"}`}
          ></div>

          <div className="p-8">
            <div className="flex items-start justify-between mb-6">
              <div>
                <h2 className="text-2xl font-semibold text-text-primary mb-1">
                  Current Plan
                </h2>
                <p className="text-text-secondary text-sm">
                  Your subscription details
                </p>
              </div>
              <div
                className={`px-4 py-2 rounded-full text-sm font-medium ${
                  isActive
                    ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                    : "bg-bg-secondary text-text-secondary border border-bg-secondary"
                }`}
              >
                {mySubscription?.status ?? "Inactive"}
              </div>
            </div>

            {mySubscription ? (
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-text-secondary mb-1">
                      Plan Name
                    </p>
                    <p className="text-lg font-semibold text-text-primary">
                      {planName}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-text-secondary mb-1">
                      Billing Cycle
                    </p>
                    <p className="text-lg font-medium text-text-primary">
                      {mySubscription.plan?.billing_cycle ?? "-"}
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-text-secondary mb-1">
                      Valid Until
                    </p>
                    <p className="text-lg font-medium text-text-primary">
                      {mySubscription.current_period_end ?? "-"}
                    </p>
                  </div>

                  {mySubscription.pending_plan && (
                    <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-4">
                      <p className="text-xs text-amber-400 font-medium mb-1">
                        PENDING CHANGE
                      </p>
                      <p className="text-sm text-text-primary">
                        Switching to{" "}
                        <span className="font-semibold">
                          {mySubscription.pending_plan.name}
                        </span>
                      </p>
                    </div>
                  )}
                </div>
                <div className="flex justify-start w-full">
                  
                  <Link
                    to="/cricket/matches"
                    className="text-text-primary bg-button-primary px-4 py-2 rounded"
                  >
                    Launch Tool
                  </Link>
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-bg-secondary rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg
                    className="w-8 h-8 text-text-secondary"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                    />
                  </svg>
                </div>
                <p className="text-text-primary font-medium mb-2">
                  No Active Subscription
                </p>
                <p className="text-text-secondary text-sm">
                  Choose a plan to get started
                </p>
              </div>
            )}

            <div className="mt-8 pt-6 border-t border-bg-secondary flex justify-end">
              <button
                onClick={() => navigate("/subscriptions")}
                className="w-full md:w-auto px-6 py-3 bg-button-primary/30 text-text-primary font-medium rounded-lg hover:bg-opacity-90 transition-all duration-200 shadow-lg hover:shadow-xl"
              >
                {mySubscription
                  ? "Manage Subscription"
                  : "View Available Plans"}
              </button>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid md:grid-cols-3 gap-4">
          <div className="bg-bg-primary rounded-xl p-6 shadow-lg border border-bg-secondary">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-text-secondary mb-1">
                  Account Status
                </p>
                <p className="text-xl font-semibold text-text-primary">
                  Active
                </p>
              </div>
              <div className="w-12 h-12 bg-emerald-500/20 rounded-lg flex items-center justify-center border border-emerald-500/30">
                <svg
                  className="w-6 h-6 text-emerald-400"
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
            </div>
          </div>

          <div className="bg-bg-primary rounded-xl p-6 shadow-lg border border-bg-secondary">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-text-secondary mb-1">Current Plan</p>
                <p className="text-xl font-semibold text-text-primary">
                  {planName}
                </p>
              </div>
              <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center border border-purple-500/30">
                <svg
                  className="w-6 h-6 text-purple-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"
                  />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-bg-primary rounded-xl p-6 shadow-lg border border-bg-secondary">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-text-secondary mb-1">Subscription</p>
                <p className="text-xl font-semibold text-text-primary">
                  {isActive ? "Active" : "Inactive"}
                </p>
              </div>
              <div
                className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                  isActive
                    ? "bg-purple-500/20 border border-purple-500/30"
                    : "bg-bg-secondary border border-bg-secondary"
                }`}
              >
                <svg
                  className={`w-6 h-6 ${isActive ? "text-purple-400" : "text-text-secondary"}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
