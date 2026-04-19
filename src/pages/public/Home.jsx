import React, { useState } from "react";
import { Link } from "react-router-dom";


export default function CricketSaaSLanding() {
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [email, setEmail] = useState("");

  const plans = [
    {
      name: "Starter",
      price: "$49",
      period: "/month",
      description: "Perfect for cricket enthusiasts",
      features: [
        "Ball-by-ball data collection",
        "Basic match analytics",
        "Up to 50 matches/month",
        "Email support",
        "Export to CSV",
        "Mobile app access",
      ],
      notIncluded: [
        "Advanced AI predictions",
        "API access",
        "Custom integrations",
      ],
    },
    {
      name: "Professional",
      price: "$149",
      period: "/month",
      description: "For teams and analysts",
      features: [
        "Unlimited ball-by-ball data",
        "Advanced analytics & insights",
        "Unlimited matches",
        "Priority support",
        "Export to multiple formats",
        "Mobile & desktop apps",
        "AI-powered predictions",
        "Real-time data streaming",
      ],
      notIncluded: ["API access", "Custom integrations"],
      popular: true,
    },
    {
      name: "Enterprise",
      price: "$499",
      period: "/month",
      description: "Complete solution",
      features: [
        "Everything in Professional",
        "Full API access",
        "Custom integrations",
        "Dedicated account manager",
        "White-label options",
        "Advanced security",
        "Custom data pipelines",
        "SLA guarantee",
      ],
      notIncluded: [],
    },
  ];

  const features = [
    {
      icon: "📊",
      title: "Ball-by-Ball Data Collection",
      description:
        "Capture every moment with our high-quality data collection tool. Track deliveries, runs, wickets, and player performance in real-time with precision accuracy.",
    },
    {
      icon: "📈",
      title: "Advanced Analytics Engine",
      description:
        "Transform raw cricket data into actionable insights. Analyze patterns, trends, and performance metrics with our powerful analyzer designed for professionals.",
    },
    {
      icon: "🎯",
      title: "Predictive Intelligence",
      description:
        "Leverage AI-powered predictions to forecast match outcomes, player performance, and strategic opportunities based on historical data patterns.",
    },
    {
      icon: "⚡",
      title: "Real-Time Updates",
      description:
        "Get instant data updates as matches unfold. Never miss a critical moment with our lightning-fast data processing and live streaming capabilities.",
    },
  ];

  const stats = [
    { value: "10M+", label: "Balls Tracked" },
    { value: "5,000+", label: "Matches Analyzed" },
    { value: "500+", label: "Teams Trust Us" },
    { value: "99.9%", label: "Uptime" },
  ];

  return (
    <div
      style={{
        background: "",
        minHeight: "100vh",
        fontFamily: "system-ui, -apple-system, sans-serif",
        color: "#1E1E1E",
      }}
    >
      {/* Header */}
      <header
        style={{
          background: "#41264E",
          padding: "1.25rem 0",
          position: "sticky",
          top: 0,
          zIndex: 100,
          boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
        }}
      >
        <div
          style={{
            maxWidth: "1200px",
            margin: "0 auto",
            padding: "0 1.25rem",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
          }}
        >
          <div
            style={{
              fontSize: "1.75rem",
              fontWeight: "bold",
              color: "white",
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
            }}
          >
            <span style={{ fontSize: "1rem" }}>🏏</span>
            Zenminds sporting technologies
          </div>
          <nav  className="flex items-center gap-4">
            <Link to="/login" className="text-white">
              Login
            </Link>
            <Link to="/signup" className="text-white bg-purple-500 px-4 py-2 rounded-full">Signup</Link>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section style={{ padding: "6rem 1.25rem 4rem", textAlign: "center" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
          <h1
            style={{
              fontSize: "clamp(2.5rem, 5vw, 3.5rem)",
              color: "#41264E",
              marginBottom: "1.5rem",
              fontWeight: "bold",
              textShadow: "2px 2px 4px rgba(255,255,255,0.5)",
              lineHeight: "1.2",
            }}
          >
            Subscribe to High-Quality
            <br />
            Ball-by-Ball Data Collection Tool
          </h1>
          <p
            style={{
              fontSize: "clamp(1.125rem, 2vw, 1.5rem)",
              color: "#4A4A4A",
              marginBottom: "2.5rem",
              maxWidth: "800px",
              margin: "0 auto 2.5rem",
              lineHeight: "1.6",
            }}
          >
            Professional cricket data collection and analyzer for teams,
            analysts, and enthusiasts. Get real-time insights that transform how
            you understand the game.
          </p>
          <button
            style={{
              background: "#6B1991",
              color: "white",
              padding: "1.125rem 2.5rem",
              fontSize: "1.125rem",
              border: "none",
              borderRadius: "50px",
              cursor: "pointer",
              boxShadow: "0 6px 20px rgba(107, 25, 145, 0.4)",
              fontWeight: "600",
              transition: "all 0.3s",
            }}
            onMouseEnter={(e) => {
              e.target.style.background = "#198919";
              e.target.style.transform = "translateY(-3px)";
              e.target.style.boxShadow = "0 8px 25px rgba(25, 137, 25, 0.5)";
            }}
            onMouseLeave={(e) => {
              e.target.style.background = "#6B1991";
              e.target.style.transform = "translateY(0)";
              e.target.style.boxShadow = "0 6px 20px rgba(107, 25, 145, 0.4)";
            }}
            onClick={() =>
              document
                .getElementById("pricing")
                .scrollIntoView({ behavior: "smooth" })
            }
          >
            Get Started Today
          </button>

          {/* Stats */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
              gap: "2rem",
              marginTop: "4rem",
              background: "rgba(255,255,255,0.3)",
              backdropFilter: "blur(10px)",
              padding: "2rem",
              borderRadius: "20px",
            }}
          >
            {stats.map((stat, i) => (
              <div key={i} style={{ textAlign: "center" }}>
                <div
                  style={{
                    fontSize: "2.5rem",
                    fontWeight: "bold",
                    color: "#41264E",
                  }}
                >
                  {stat.value}
                </div>
                <div
                  style={{
                    fontSize: "1rem",
                    color: "#4A4A4A",
                    marginTop: "0.5rem",
                  }}
                >
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section
        id="features"
        style={{
          padding: "5rem 1.25rem",
          background: "rgba(255, 255, 255, 0.7)",
          backdropFilter: "blur(10px)",
        }}
      >
        <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
          <h2
            style={{
              textAlign: "center",
              fontSize: "clamp(2rem, 4vw, 2.625rem)",
              marginBottom: "3.75rem",
              color: "#41264E",
              fontWeight: "bold",
            }}
          >
            Powerful Features for Cricket Analytics
          </h2>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
              gap: "2.5rem",
            }}
          >
            {features.map((feature, index) => (
              <div
                key={index}
                style={{
                  background: "white",
                  padding: "2.5rem",
                  borderRadius: "15px",
                  boxShadow: "0 10px 30px rgba(0,0,0,0.1)",
                  border: "2px solid #CFCFD1",
                  transition: "transform 0.3s, boxShadow 0.3s",
                  cursor: "pointer",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-10px)";
                  e.currentTarget.style.boxShadow =
                    "0 15px 40px rgba(107, 25, 145, 0.2)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow =
                    "0 10px 30px rgba(0,0,0,0.1)";
                }}
              >
                <div
                  style={{
                    fontSize: "3rem",
                    marginBottom: "1.25rem",
                    background: "linear-gradient(135deg, #6B1991, #41264E)",
                    width: "80px",
                    height: "80px",
                    borderRadius: "15px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {feature.icon}
                </div>
                <h3
                  style={{
                    fontSize: "1.5rem",
                    marginBottom: "1rem",
                    color: "#41264E",
                    fontWeight: "600",
                  }}
                >
                  {feature.title}
                </h3>
                <p
                  style={{
                    color: "#4A4A4A",
                    lineHeight: "1.7",
                    fontSize: "1rem",
                  }}
                >
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" style={{ padding: "5rem 1.25rem" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
          <h2
            style={{
              textAlign: "center",
              fontSize: "clamp(2rem, 4vw, 2.625rem)",
              marginBottom: "1rem",
              color: "#41264E",
              fontWeight: "bold",
            }}
          >
            Compare Plans
          </h2>
          <p
            style={{
              textAlign: "center",
              fontSize: "1.25rem",
              color: "#4A4A4A",
              marginBottom: "3.75rem",
              maxWidth: "600px",
              margin: "0 auto 3.75rem",
            }}
          >
            Choose the perfect plan for your cricket analytics needs
          </p>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
              gap: "2rem",
            }}
          >
            {plans.map((plan, index) => (
              <div
                key={index}
                style={{
                  background: "white",
                  padding: "2.5rem",
                  borderRadius: "20px",
                  boxShadow: plan.popular
                    ? "0 20px 60px rgba(107, 25, 145, 0.3)"
                    : "0 10px 30px rgba(0,0,0,0.1)",
                  border: plan.popular
                    ? "3px solid #6B1991"
                    : "2px solid #CFCFD1",
                  position: "relative",
                  transition: "transform 0.3s",
                  transform: plan.popular ? "scale(1.05)" : "scale(1)",
                }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.transform = plan.popular
                    ? "scale(1.08)"
                    : "scale(1.03)")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.transform = plan.popular
                    ? "scale(1.05)"
                    : "scale(1)")
                }
              >
                {plan.popular && (
                  <div
                    style={{
                      position: "absolute",
                      top: "-15px",
                      left: "50%",
                      transform: "translateX(-50%)",
                      background: "#198919",
                      color: "white",
                      padding: "0.5rem 1.5rem",
                      borderRadius: "50px",
                      fontSize: "0.875rem",
                      fontWeight: "bold",
                      boxShadow: "0 4px 10px rgba(25, 137, 25, 0.4)",
                    }}
                  >
                    MOST POPULAR
                  </div>
                )}
                <h3
                  style={{
                    fontSize: "1.75rem",
                    marginBottom: "0.5rem",
                    color: "#41264E",
                    fontWeight: "bold",
                  }}
                >
                  {plan.name}
                </h3>
                <p style={{ color: "#4A4A4A", marginBottom: "1.5rem" }}>
                  {plan.description}
                </p>
                <div style={{ marginBottom: "2rem" }}>
                  <span
                    style={{
                      fontSize: "3rem",
                      fontWeight: "bold",
                      color: "#6B1991",
                    }}
                  >
                    {plan.price}
                  </span>
                  <span style={{ color: "#4A4A4A", fontSize: "1.125rem" }}>
                    {plan.period}
                  </span>
                </div>
                <button
                  style={{
                    width: "100%",
                    background: plan.popular ? "#6B1991" : "#41264E",
                    color: "white",
                    padding: "1rem",
                    fontSize: "1rem",
                    border: "none",
                    borderRadius: "10px",
                    cursor: "pointer",
                    fontWeight: "600",
                    marginBottom: "2rem",
                    transition: "all 0.3s",
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.background = "#198919";
                    e.target.style.transform = "translateY(-2px)";
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.background = plan.popular
                      ? "#6B1991"
                      : "#41264E";
                    e.target.style.transform = "translateY(0)";
                  }}
                  onClick={() => setSelectedPlan(plan.name)}
                >
                  {selectedPlan === plan.name ? "Selected ✓" : "Choose Plan"}
                </button>
                <div
                  style={{
                    borderTop: "2px solid #CFCFD1",
                    paddingTop: "1.5rem",
                  }}
                >
                  {plan.features.map((feature, i) => (
                    <div
                      key={i}
                      style={{
                        display: "flex",
                        alignItems: "flex-start",
                        marginBottom: "0.875rem",
                        gap: "0.75rem",
                      }}
                    >
                      <span
                        style={{
                          color: "#198919",
                          fontSize: "1.25rem",
                          flexShrink: 0,
                        }}
                      >
                        ✓
                      </span>
                      <span style={{ color: "#1E1E1E", fontSize: "0.9375rem" }}>
                        {feature}
                      </span>
                    </div>
                  ))}
                  {plan.notIncluded.map((feature, i) => (
                    <div
                      key={i}
                      style={{
                        display: "flex",
                        alignItems: "flex-start",
                        marginBottom: "0.875rem",
                        gap: "0.75rem",
                        opacity: 0.4,
                      }}
                    >
                      <span
                        style={{
                          color: "#858087",
                          fontSize: "1.25rem",
                          flexShrink: 0,
                        }}
                      >
                        ✗
                      </span>
                      <span style={{ color: "#4A4A4A", fontSize: "0.9375rem" }}>
                        {feature}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section
        id="contact"
        style={{
          padding: "5rem 1.25rem",
          background: "rgba(255,255,255,0.5)",
          backdropFilter: "blur(10px)",
        }}
      >
        <div
          style={{ maxWidth: "800px", margin: "0 auto", textAlign: "center" }}
        >
          <h2
            style={{
              fontSize: "clamp(2rem, 4vw, 2.625rem)",
              marginBottom: "1.5rem",
              color: "#41264E",
              fontWeight: "bold",
            }}
          >
            Ready to Elevate Your Cricket Analysis?
          </h2>
          <p
            style={{
              fontSize: "1.25rem",
              color: "#4A4A4A",
              marginBottom: "2.5rem",
              lineHeight: "1.6",
            }}
          >
            Join thousands of teams and analysts using our platform. Start your
            free 14-day trial today.
          </p>
          <div
            style={{
              display: "flex",
              gap: "1rem",
              maxWidth: "500px",
              margin: "0 auto",
              flexWrap: "wrap",
            }}
          >
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{
                flex: 1,
                minWidth: "250px",
                padding: "1rem 1.5rem",
                fontSize: "1rem",
                border: "2px solid #CFCFD1",
                borderRadius: "50px",
                outline: "none",
              }}
              onFocus={(e) => (e.target.style.borderColor = "#6B1991")}
              onBlur={(e) => (e.target.style.borderColor = "#CFCFD1")}
            />
            <button
              style={{
                background: "#6B1991",
                color: "white",
                padding: "1rem 2rem",
                fontSize: "1rem",
                border: "none",
                borderRadius: "50px",
                cursor: "pointer",
                fontWeight: "600",
                transition: "all 0.3s",
                whiteSpace: "nowrap",
              }}
              onMouseEnter={(e) => {
                e.target.style.background = "#198919";
                e.target.style.transform = "translateY(-2px)";
              }}
              onMouseLeave={(e) => {
                e.target.style.background = "#6B1991";
                e.target.style.transform = "translateY(0)";
              }}
              onClick={() => {
                if (email) {
                  alert(`Thank you! We'll contact you at ${email}`);
                  setEmail("");
                }
              }}
            >
              Start Free Trial
            </button>
          </div>
          <p
            style={{
              marginTop: "1.5rem",
              color: "#4A4A4A",
              fontSize: "0.875rem",
            }}
          >
            No credit card required • Cancel anytime • 14-day money-back
            guarantee
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer
        style={{
          background: "#41264E",
          color: "white",
          padding: "3rem 1.25rem 2rem",
          textAlign: "center",
        }}
      >
        <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
          <div
            style={{
              fontSize: "1.5rem",
              fontWeight: "bold",
              marginBottom: "1rem",
            }}
          >
            🏏 CricketStats Pro
          </div>
          <p style={{ marginBottom: "2rem", opacity: 0.8 }}>
            Professional ball-by-ball cricket data collection and analysis
            platform
          </p>
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              gap: "2rem",
              marginBottom: "2rem",
              flexWrap: "wrap",
            }}
          >
            {[
              "Privacy Policy",
              "Terms of Service",
              "Documentation",
              "Support",
            ].map((link) => (
              <a
                key={link}
                href="#"
                style={{
                  color: "white",
                  textDecoration: "none",
                  opacity: 0.8,
                  transition: "opacity 0.3s",
                }}
                onMouseEnter={(e) => (e.target.style.opacity = 1)}
                onMouseLeave={(e) => (e.target.style.opacity = 0.8)}
              >
                {link}
              </a>
            ))}
          </div>
          <div
            style={{
              borderTop: "1px solid rgba(255,255,255,0.2)",
              paddingTop: "1.5rem",
              opacity: 0.7,
              fontSize: "0.875rem",
            }}
          >
            © 2024 CricketStats Pro. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
