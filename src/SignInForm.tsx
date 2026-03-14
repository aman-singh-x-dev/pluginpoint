"use client";
import { useAuthActions } from "@convex-dev/auth/react";
import { useState } from "react";
import { toast } from "sonner";

export function SignInForm() {
  const { signIn } = useAuthActions();
  const [flow, setFlow]         = useState<"signIn" | "signUp">("signUp");
  const [submitting, setSubmitting] = useState(false);
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);

  const handleSubmit = () => {
    if (!email || !password) { toast.error("Please fill in all fields"); return; }
    if (password.length < 8) { toast.error("Password must be at least 8 characters"); return; }
    setSubmitting(true);
    const fd = new FormData();
    fd.set("email", email); fd.set("password", password); fd.set("flow", flow);
    void signIn("password", fd).catch((err) => {
      let msg = "";
      if (err.message.includes("Invalid password"))                                                       msg = "Incorrect password. Please try again.";
      else if (err.message.includes("already exists") || err.message.includes("already registered"))     { msg = "Account exists — please sign in."; setFlow("signIn"); }
      else if (err.message.includes("not found") || err.message.includes("does not exist"))              { msg = "No account found — please sign up."; setFlow("signUp"); }
      else msg = flow === "signIn" ? "Sign in failed. Try signing up." : "Sign up failed. Try signing in.";
      toast.error(msg);
      setSubmitting(false);
    });
  };

  return (
    <div className="w-full">
      {/* Tab switcher */}
      <div
        className="flex rounded-2xl p-1 mb-6"
        style={{ background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.10)" }}
      >
        {(["signUp", "signIn"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFlow(f)}
            className="flex-1 py-2.5 rounded-xl text-sm font-bold transition-all"
            style={{
              fontFamily: "Sora, sans-serif",
              background: flow === f ? "linear-gradient(135deg, #1d6af5, #05c46b)" : "transparent",
              color: flow === f ? "white" : "rgba(255,255,255,0.40)",
              boxShadow: flow === f ? "0 2px 12px rgba(29,106,245,0.30)" : "none",
            }}
          >
            {f === "signUp" ? "Create Account" : "Sign In"}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {/* Email */}
        <div>
          <label
            className="block text-xs font-semibold mb-1.5 uppercase tracking-wider"
            style={{ color: "rgba(255,255,255,0.40)", fontFamily: "DM Sans, sans-serif" }}
          >
            Email Address
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="auth-input-field"
            onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
          />
        </div>

        {/* Password */}
        <div>
          <label
            className="block text-xs font-semibold mb-1.5 uppercase tracking-wider"
            style={{ color: "rgba(255,255,255,0.40)", fontFamily: "DM Sans, sans-serif" }}
          >
            Password
            {flow === "signUp" && (
              <span className="ml-2 normal-case" style={{ color: "rgba(255,255,255,0.25)" }}>
                (min 8 characters)
              </span>
            )}
          </label>
          <div className="relative">
            <input
              type={showPass ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={flow === "signUp" ? "Create a strong password" : "Enter your password"}
              className="auth-input-field pr-12"
              onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
            />
            <button
              type="button"
              onClick={() => setShowPass(!showPass)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-base"
              style={{ color: "rgba(255,255,255,0.30)", transition: "color 0.15s" }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.70)"; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.30)"; }}
            >
              {showPass ? "🙈" : "👁️"}
            </button>
          </div>
        </div>

        {/* Submit */}
        <button
          onClick={handleSubmit}
          disabled={submitting}
          className="auth-button mt-1 btn-ripple"
        >
          {submitting ? (
            <span className="flex items-center justify-center gap-2">
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              {flow === "signUp" ? "Creating Account..." : "Signing In..."}
            </span>
          ) : (
            flow === "signUp" ? "⚡ Create Account — It's Free" : "⚡ Sign In"
          )}
        </button>
      </div>

      {/* Trust row */}
      <div className="flex flex-wrap justify-center gap-4 mt-5">
        {["🔒 SSL Secured", "🇮🇳 Made for India", "⚡ Instant Access"].map((b) => (
          <span
            key={b}
            className="text-xs"
            style={{ color: "rgba(255,255,255,0.25)", fontFamily: "DM Sans, sans-serif" }}
          >
            {b}
          </span>
        ))}
      </div>
    </div>
  );
}
