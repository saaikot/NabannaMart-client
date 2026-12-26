"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";

const districts = [
  "Bagerhat", "Bandarban", "Barguna", "Barishal", "Bhola", "Bogura",
  "Brahmanbaria", "Chandpur", "Chapainawabganj", "Chattogram", "Chuadanga",
  "Cox's Bazar", "Cumilla", "Dhaka", "Dinajpur", "Faridpur", "Feni",
  "Gaibandha", "Gazipur", "Gopalganj", "Habiganj", "Jamalpur", "Jashore",
  "Jhalokathi", "Jhenaidah", "Joypurhat", "Khagrachhari", "Khulna",
  "Kishoreganj", "Kurigram", "Kushtia", "Lakshmipur", "Lalmonirhat",
  "Madaripur", "Magura", "Manikganj", "Meherpur", "Moulvibazar",
  "Munshiganj", "Mymensingh", "Naogaon", "Narail", "Narayanganj",
  "Narsingdi", "Natore", "Netrokona", "Nilphamari", "Noakhali", "Pabna",
  "Panchagarh", "Patuakhali", "Pirojpur", "Rajbari", "Rajshahi",
  "Rangamati", "Rangpur", "Satkhira", "Shariatpur", "Sherpur", "Sirajganj",
  "Sunamganj", "Sylhet", "Tangail", "Thakurgaon",
];

export default function AuthPanel({ mode = "login" }) {
  const isRegister = mode === "register";
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    phone: "",
    district: "",
    role: "user",
    farmName: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const update = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const signInWithGoogle = async () => {
    setError("");
    setLoading(true);

    try {
      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL: `${window.location.origin}/dashboard`,
        errorCallbackURL: `${window.location.origin}${isRegister ? "/register" : "/login"}`,
      });

      if (result?.error) {
        setError(result.error.message || "Google sign-in failed. Please try again.");
      }
    } catch (requestError) {
      setError(requestError.message || "Unable to start Google sign-in.");
    } finally {
      setLoading(false);
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    setError("");

    if (isRegister) {
      if (form.password.length < 6 ||
          !/[A-Z]/.test(form.password) ||
          !/[a-z]/.test(form.password)) {
        setError("Password must contain at least 6 characters, one uppercase and one lowercase letter.");
        return;
      }

      if (form.password !== form.confirmPassword) {
        setError("Passwords do not match.");
        return;
      }

      if (form.role === "operator" && !form.farmName.trim()) {
        setError("Farm or Group Name is required for a Farmer Group account.");
        return;
      }
    }

    setLoading(true);

    try {
      const result = isRegister
        ? await authClient.signUp.email({
            name: form.name.trim(),
            email: form.email.trim().toLowerCase(),
            password: form.password,
            phone: form.phone.trim(),
            district: form.district,
            role: form.role,
            farmName: form.role === "operator" ? form.farmName.trim() : "",
            callbackURL: `${window.location.origin}/dashboard`,
          })
        : await authClient.signIn.email({
            email: form.email.trim().toLowerCase(),
            password: form.password,
            callbackURL: "/dashboard",
          });

      if (result.error) {
        setError(result.error.message || "Authentication failed. Please try again.");
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch (requestError) {
      setError(requestError.message || "Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-card">
        <Link href="/" className="auth-brand">
          <span className="brand-mark">N</span>
          <span>Nabanna<span className="brand-highlight">Mart</span></span>
        </Link>

        <div className="auth-heading">
          <span className="section-kicker">{isRegister ? "JOIN THE COMMUNITY" : "WELCOME BACK"}</span>
          <h1>{isRegister ? "Create your account." : "Good to see you again."}</h1>
          <p>
            {isRegister
              ? "Join Bangladesh's connected agricultural marketplace."
              : "Sign in to continue to your NabannaMart account."}
          </p>
        </div>

        <form className="auth-form" onSubmit={submit}>
          {isRegister && (
            <>
              <label>
                Full name
                <input name="name" value={form.name} onChange={update} autoComplete="name" required maxLength={100} placeholder="Your full name" />
              </label>
              <label>
                Phone number
                <input name="phone" value={form.phone} onChange={update} autoComplete="tel" required placeholder="01XXXXXXXXX" />
              </label>
              <label>
                District
                <select name="district" value={form.district} onChange={update} required>
                  <option value="">Select your district</option>
                  {districts.map((district) => <option value={district} key={district}>{district}</option>)}
                </select>
              </label>
              <label>
                Account type
                <select name="role" value={form.role} onChange={update}>
                  <option value="user">Buyer</option>
                  <option value="operator">Farmer Group</option>
                </select>
              </label>
              {form.role === "operator" && (
                <label>
                  Farm or group name
                  <input name="farmName" value={form.farmName} onChange={update} required maxLength={120} placeholder="Enter your farm or group name" />
                </label>
              )}
            </>
          )}

          <label>
            Email address
            <input name="email" type="email" value={form.email} onChange={update} autoComplete="email" required placeholder="you@example.com" />
          </label>
          <label>
            Password
            <input name="password" type="password" value={form.password} onChange={update} autoComplete={isRegister ? "new-password" : "current-password"} required minLength={6} placeholder="Enter your password" />
          </label>
          {isRegister && (
            <label>
              Confirm password
              <input name="confirmPassword" type="password" value={form.confirmPassword} onChange={update} autoComplete="new-password" required placeholder="Confirm your password" />
            </label>
          )}

          {error && <p className="auth-error" role="alert">{error}</p>}

          <button className="auth-submit" type="submit" disabled={loading}>
            {loading ? "Please wait..." : isRegister ? "Create account" : "Sign in"}
            <span>↗</span>
          </button>
        </form>

        <div className="auth-divider"><span>OR CONTINUE WITH</span></div>
        <button
          className="auth-google-submit"
          type="button"
          onClick={signInWithGoogle}
          disabled={loading}
        >
          <span className="auth-google-mark">G</span>
          {loading ? "Connecting..." : "Continue with Google"}
          <span aria-hidden="true">↗</span>
        </button>

        <p className="auth-switch">
          {isRegister ? "Already have an account?" : "New to NabannaMart?"}{" "}
          <Link href={isRegister ? "/login" : "/register"}>
            {isRegister ? "Sign in" : "Create an account"}
          </Link>
        </p>
        <Link href="/" className="auth-back">← Back to homepage</Link>
      </section>
      <aside className="auth-aside">
        <div>
          <span className="section-kicker">FRESH FROM THE ROOTS</span>
          <h2>Growing a fairer future, together.</h2>
          <p>One trusted marketplace connecting local harvests with the people who value them.</p>
        </div>
        <span className="auth-aside-foot">NABANNAMART · BANGLADESH</span>
      </aside>
    </main>
  );
}
