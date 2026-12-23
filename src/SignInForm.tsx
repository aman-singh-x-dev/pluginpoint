"use client";
import { useAuthActions } from "@convex-dev/auth/react";
import { useState } from "react";
import { toast } from "sonner";
import { EyeIcon, EyeOffIcon, ShieldIcon } from "./components/Icons";

export function SignInForm() {
  const { signIn } = useAuthActions();
  const [flow, setFlow] = useState<"signIn" | "signUp">("signUp");
  const [submitting, setSubmitting] = useState(false);
  const [email, setEmail] = useState("");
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
      if (err.message.includes("Invalid password")) msg = "Incorrect password. Please try again.";
      else if (err.message.includes("already exists") || err.message.includes("already registered")) { msg = "Account exists — please sign in."; setFlow("signIn"); }
      else if (err.message.includes("not found") || err.message.includes("does not exist")) { msg = "No account found — please sign up."; setFlow("signUp"); }
      else msg = flow === "signIn" ? "Sign in failed. Try signing up." : "Sign up failed. Try signing in.";
      toast.error(msg);
      setSubmitting(false);
    });
  };

  return (
    <div className="w-full">
      <div className="flex rounded-xl p-1 mb-5 bg-white/5 border border-white/10">
        {(["signUp", "signIn"] as const).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFlow(f)}
            className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-colors ${
              flow === f
                ? "bg-emerald-600 text-white"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            {f === "signUp" ? "Create Account" : "Sign In"}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-xs font-medium mb-1.5 text-slate-400">
            Email address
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

        <div>
          <label className="block text-xs font-medium mb-1.5 text-slate-400">
            Password
            {flow === "signUp" && (
              <span className="ml-1.5 text-slate-500 font-normal">(min 8 characters)</span>
            )}
          </label>
          <div className="relative">
            <input
              type={showPass ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={flow === "signUp" ? "Create a password" : "Enter your password"}
              className="auth-input-field pr-10"
              onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
            />
            <button
              type="button"
              onClick={() => setShowPass(!showPass)}
              aria-label={showPass ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 transition-colors"
            >
              {showPass ? <EyeOffIcon className="w-4 h-4" /> : <EyeIcon className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <button
          onClick={handleSubmit}
          disabled={submitting}
          className="auth-button mt-1"
        >
          {submitting ? (
            <span className="flex items-center justify-center gap-2">
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              {flow === "signUp" ? "Creating account..." : "Signing in..."}
            </span>
          ) : (
            flow === "signUp" ? "Create Account" : "Sign In"
          )}
        </button>
      </div>

      <div className="flex items-center justify-center gap-2 mt-5 text-xs text-slate-500">
        <ShieldIcon className="w-3.5 h-3.5 text-emerald-500" />
        <span>Encrypted session • Razorpay UPI & card checkout</span>
      </div>
    </div>
  );
}
