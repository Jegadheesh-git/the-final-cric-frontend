import { useState } from "react";
import { signup } from "../../api/auth.api";
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";

export default function Signup() {
  const navigate = useNavigate();
  const [accountType, setAccountType] = useState("solo"); // "solo" or "organization"

  // Common fields
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [agreeToTerms, setAgreeToTerms] = useState(false);

  // Organization fields
  const [orgName, setOrgName] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [pincode, setPincode] = useState("");
  const [country, setCountry] = useState("");
  const [contactNumber, setContactNumber] = useState("");

  const [error, setError] = useState(null);

  const handleAccountTypeChange = (type) => {
    setAccountType(type);
    // Reset organization fields when switching to solo
    if (type === "solo") {
      setOrgName("");
      setAddress("");
      setCity("");
      setState("");
      setPincode("");
      setCountry("");
      setContactNumber("");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    // Validation
    if (!firstName || !lastName || !email || !password || !confirmPassword) {
      setError("Please fill in all required fields");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (!agreeToTerms) {
      setError("Please agree to the terms and conditions");
      return;
    }

    if (accountType === "organization") {
      if (
        !orgName ||
        !address ||
        !city ||
        !state ||
        !pincode ||
        !country ||
        !contactNumber
      ) {
        setError("Please fill in all organization fields");
        return;
      }
    }

    try {
      const signupData = {
        username: email, // Using email as username
        password,
        firstName,
        lastName,
        email,
        accountType,
        ...(accountType === "organization" && {
          organization: {
            name: orgName,
            address,
            city,
            state,
            pincode,
            country,
            contactNumber,
          },
        }),
      };

      await signup(signupData);
      navigate("/login");
    } catch (err) {
      setError("Signup failed. Please try again.");
    }
  };

  return (
    <div className="bg-bg-primary min-h-screen text-text-primary flex justify-center items-center py-8 px-4">
      <form
        onSubmit={handleSubmit}
        className="p-8 md:p-12 rounded-2xl w-full max-w-2xl bg-bg-secondary border border-bg-main shadow-2xl"
      >
        <h1 className="mb-8 text-2xl text-center font-semibold">
          Start with your account today
        </h1>

        {/* Account Type Toggle */}
        <div className="mb-8 flex gap-2 p-1 bg-bg-main rounded-lg">
          <button
            type="button"
            onClick={() => handleAccountTypeChange("solo")}
            className={`flex-1 py-3 px-4 rounded-md font-medium transition-all duration-200 ${
              accountType === "solo"
                ? "bg-linear-to-t from-button-primary/60 to-button-primary/10 text-text-primary shadow-lg"
                : "text-text-secondary hover:text-text-primary"
            }`}
          >
            Solo Account
          </button>
          <button
            type="button"
            onClick={() => handleAccountTypeChange("organization")}
            className={`flex-1 py-3 px-4 rounded-md font-medium transition-all duration-200 ${
              accountType === "organization"
                ? "bg-linear-to-t from-button-primary/60 to-button-primary/10 text-text-primary shadow-lg"
                : "text-text-secondary hover:text-text-primary"
            }`}
          >
            Organization Account
          </button>
        </div>

        {/* Common Fields */}
        <div className="space-y-4 mb-6">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-text-secondary mb-2">
                First Name <span className="text-red-400">*</span>
              </label>
              <input
                className="w-full p-3 px-4 rounded-lg bg-bg-main text-text-primary border border-bg-secondary focus:border-button-primary outline-none transition-colors"
                placeholder="John"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="block text-sm text-text-secondary mb-2">
                Last Name <span className="text-red-400">*</span>
              </label>
              <input
                className="w-full p-3 px-4 rounded-lg bg-bg-main text-text-primary border border-bg-secondary focus:border-button-primary outline-none transition-colors"
                placeholder="Doe"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-text-secondary mb-2">
              Email Address <span className="text-red-400">*</span>
            </label>
            <input
              type="email"
              className="w-full p-3 px-4 rounded-lg bg-bg-main text-text-primary border border-bg-secondary focus:border-button-primary outline-none transition-colors"
              placeholder="john.doe@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-text-secondary mb-2">
                Password <span className="text-red-400">*</span>
              </label>
              <input
                type="password"
                className="w-full p-3 px-4 rounded-lg bg-bg-main text-text-primary border border-bg-secondary focus:border-button-primary outline-none transition-colors"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="block text-sm text-text-secondary mb-2">
                Confirm Password <span className="text-red-400">*</span>
              </label>
              <input
                type="password"
                className="w-full p-3 px-4 rounded-lg bg-bg-main text-text-primary border border-bg-secondary focus:border-button-primary outline-none transition-colors"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>
          </div>
        </div>

        {/* Organization Fields - Conditionally Rendered */}
        {accountType === "organization" && (
          <div className="space-y-4 mb-6 p-6 bg-bg-main rounded-lg border border-bg-secondary">
            <h2 className="text-lg font-medium text-text-primary mb-4">
              Organization Details
            </h2>

            <div>
              <label className="block text-sm text-text-secondary mb-2">
                Organization Name <span className="text-red-400">*</span>
              </label>
              <input
                className="w-full p-3 px-4 rounded-lg bg-bg-secondary text-text-primary border border-bg-main focus:border-button-primary outline-none transition-colors"
                placeholder="Acme Corporation"
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
                required={accountType === "organization"}
              />
            </div>

            <div>
              <label className="block text-sm text-text-secondary mb-2">
                Address <span className="text-red-400">*</span>
              </label>
              <input
                className="w-full p-3 px-4 rounded-lg bg-bg-secondary text-text-primary border border-bg-main focus:border-button-primary outline-none transition-colors"
                placeholder="123 Business Street"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                required={accountType === "organization"}
              />
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-text-secondary mb-2">
                  City <span className="text-red-400">*</span>
                </label>
                <input
                  className="w-full p-3 px-4 rounded-lg bg-bg-secondary text-text-primary border border-bg-main focus:border-button-primary outline-none transition-colors"
                  placeholder="New York"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  required={accountType === "organization"}
                />
              </div>
              <div>
                <label className="block text-sm text-text-secondary mb-2">
                  State <span className="text-red-400">*</span>
                </label>
                <input
                  className="w-full p-3 px-4 rounded-lg bg-bg-secondary text-text-primary border border-bg-main focus:border-button-primary outline-none transition-colors"
                  placeholder="NY"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  required={accountType === "organization"}
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-text-secondary mb-2">
                  Pincode <span className="text-red-400">*</span>
                </label>
                <input
                  className="w-full p-3 px-4 rounded-lg bg-bg-secondary text-text-primary border border-bg-main focus:border-button-primary outline-none transition-colors"
                  placeholder="10001"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  required={accountType === "organization"}
                />
              </div>
              <div>
                <label className="block text-sm text-text-secondary mb-2">
                  Country <span className="text-red-400">*</span>
                </label>
                <input
                  className="w-full p-3 px-4 rounded-lg bg-bg-secondary text-text-primary border border-bg-main focus:border-button-primary outline-none transition-colors"
                  placeholder="United States"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  required={accountType === "organization"}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm text-text-secondary mb-2">
                Contact Number <span className="text-red-400">*</span>
              </label>
              <input
                type="tel"
                className="w-full p-3 px-4 rounded-lg bg-bg-secondary text-text-primary border border-bg-main focus:border-button-primary outline-none transition-colors"
                placeholder="+1 (555) 123-4567"
                value={contactNumber}
                onChange={(e) => setContactNumber(e.target.value)}
                required={accountType === "organization"}
              />
            </div>
          </div>
        )}

        {/* Terms and Conditions */}
        <div className="mb-6">
          <label className="flex items-start gap-3 cursor-pointer group">
            <input
              type="checkbox"
              checked={agreeToTerms}
              onChange={(e) => setAgreeToTerms(e.target.checked)}
              className="mt-1 w-4 h-4 accent-button-primary cursor-pointer"
              required
            />
            <span className="text-sm text-text-secondary group-hover:text-text-primary transition-colors">
              I agree to the{" "}
              <a href="/terms" className="text-button-primary hover:underline">
                Terms and Conditions
              </a>{" "}
              and{" "}
              <a
                href="/privacy"
                className="text-button-primary hover:underline"
              >
                Privacy Policy
              </a>
              <span className="text-red-400"> *</span>
            </span>
          </label>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
            <p className="text-red-400 text-sm">{error}</p>
          </div>
        )}

        <button
          type="submit"
          className="w-full p-3 rounded-full bg-button-primary text-text-primary font-medium hover:opacity-90 transition-opacity shadow-lg"
          style={{ backgroundColor: "#6B1991" }}
        >
          Create Account
        </button>

        <Link
          to="/login"
          className="block py-4 text-center text-text-secondary hover:text-text-primary transition-colors"
        >
          Already have an account? Click to Login
        </Link>
      </form>
    </div>
  );
}
