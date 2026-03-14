import React, { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";

const darkCard = {
  background: "rgba(13,27,51,0.85)",
  backdropFilter: "blur(16px)",
  border: "1px solid rgba(29,106,245,0.12)",
  borderRadius: 20,
};
const inputStyle = (disabled: boolean) => ({
  width: "100%", padding: "12px 16px", borderRadius: 12,
  background: disabled ? "rgba(255,255,255,0.03)" : "rgba(255,255,255,0.06)",
  border: "1px solid rgba(255,255,255,0.10)",
  color: disabled ? "rgba(255,255,255,0.35)" : "white",
  outline: "none", fontFamily: "DM Sans, sans-serif", fontSize: 14,
  transition: "border-color 0.2s, box-shadow 0.2s",
});

export function ProfilePage() {
  const userProfile   = useQuery(api.users.getUserProfile);
  const updateProfile = useMutation(api.users.updateUserProfile);
  const createProfile = useMutation(api.users.createUserProfile);

  const [isEditing,    setIsEditing]    = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData,     setFormData]     = useState({ firstName: "", lastName: "", phone: "", role: "user" as "user" | "owner" | "admin" });

  React.useEffect(() => {
    if (userProfile) {
      setFormData({ firstName: userProfile.firstName || "", lastName: userProfile.lastName || "", phone: userProfile.phone || "", role: userProfile.role || "user" });
    }
  }, [userProfile]);

  if (userProfile === undefined) {
    return (
      <div className="flex items-center justify-center min-h-screen" style={{ background: "linear-gradient(160deg,#040810,#060e1c,#04100c)" }}>
        <div className="w-10 h-10 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: "#1d6af5", borderTopColor: "transparent" }} />
      </div>
    );
  }

  const hasProfile = userProfile && userProfile.role;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      if (hasProfile) {
        await updateProfile({ firstName: formData.firstName || undefined, lastName: formData.lastName || undefined, phone: formData.phone || undefined });
        toast.success("Profile updated!");
      } else {
        await createProfile({ role: formData.role, firstName: formData.firstName || undefined, lastName: formData.lastName || undefined, phone: formData.phone || undefined });
        toast.success("Profile created!");
      }
      setIsEditing(false);
    } catch { toast.error("Failed to save profile"); }
    finally { setIsSubmitting(false); }
  };

  const roleConfig: Record<string, { label: string; bg: string; color: string; dot: string }> = {
    user:  { label: "EV Driver",     bg: "rgba(5,196,107,0.12)",  color: "#05c46b", dot: "#05c46b" },
    owner: { label: "Station Owner", bg: "rgba(29,106,245,0.12)", color: "#4d8ef9", dot: "#1d6af5" },
    admin: { label: "Administrator", bg: "rgba(239,68,68,0.12)",  color: "#ef4444", dot: "#ef4444" },
  };

  const avatarLetter = (formData.firstName || userProfile?.user?.name || userProfile?.user?.email || "U")[0].toUpperCase();
  const canEdit = isEditing || !hasProfile;

  return (
    <div className="min-h-screen py-10" style={{ background: "linear-gradient(160deg,#040810 0%,#060e1c 50%,#04100c 100%)" }}>
      <div className="max-w-3xl mx-auto px-4 sm:px-6">

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-black text-white mb-1" style={{ fontFamily: "Sora, sans-serif" }}>My Profile</h1>
          <p className="text-sm" style={{ color: "rgba(255,255,255,0.40)", fontFamily: "DM Sans, sans-serif" }}>Manage your account information and preferences</p>
        </div>

        {/* Profile card */}
        <div className="rounded-2xl overflow-hidden animate-fade-in" style={darkCard}>

          {/* Avatar header */}
          <div className="p-8 flex items-center gap-5" style={{ borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
            <div
              className="w-20 h-20 rounded-2xl flex items-center justify-center text-3xl font-black text-white flex-shrink-0"
              style={{ background: "linear-gradient(135deg,#1d6af5,#05c46b)", boxShadow: "0 8px 24px rgba(29,106,245,0.30)", fontFamily: "Sora, sans-serif" }}
            >
              {avatarLetter}
            </div>
            <div className="flex-1">
              <h2 className="text-xl font-black text-white mb-1" style={{ fontFamily: "Sora, sans-serif" }}>
                {formData.firstName
                  ? `${formData.firstName} ${formData.lastName || ""}`.trim()
                  : userProfile?.user?.email?.split("@")[0] || "Your Name"}
              </h2>
              <p className="text-sm mb-2" style={{ color: "rgba(255,255,255,0.40)", fontFamily: "DM Sans, sans-serif" }}>{userProfile?.user?.email || ""}</p>
              {hasProfile && roleConfig[userProfile!.role] && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold" style={{ background: roleConfig[userProfile!.role].bg, color: roleConfig[userProfile!.role].color, border: `1px solid ${roleConfig[userProfile!.role].color}30` }}>
                  <span className="w-1.5 h-1.5 rounded-full pulse-dot" style={{ background: roleConfig[userProfile!.role].dot }} />
                  {roleConfig[userProfile!.role].label}
                </span>
              )}
            </div>
            {hasProfile && !isEditing && (
              <button
                onClick={() => setIsEditing(true)}
                className="px-4 py-2 rounded-xl text-sm font-bold text-white transition-all"
                style={{ background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.12)", fontFamily: "Sora, sans-serif" }}
              >
                ✏️ Edit
              </button>
            )}
          </div>

          {!hasProfile && (
            <div className="text-center py-8 px-6" style={{ borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
              <div className="text-4xl mb-3">👤</div>
              <h2 className="text-lg font-bold text-white mb-1" style={{ fontFamily: "Sora, sans-serif" }}>Complete Your Profile</h2>
              <p className="text-sm" style={{ color: "rgba(255,255,255,0.40)", fontFamily: "DM Sans, sans-serif" }}>Set up your profile to get started</p>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6 space-y-6">

            {/* Account info */}
            <div style={{ paddingBottom: 24, borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
              <h3 className="text-sm font-bold text-white mb-4 uppercase tracking-wider" style={{ fontFamily: "DM Sans, sans-serif", color: "rgba(255,255,255,0.40)", letterSpacing: "0.08em" }}>
                Account Information
              </h3>
              <div className="grid md:grid-cols-2 gap-4">
                {[
                  { label: "Email Address", value: userProfile?.user?.email || "", type: "email" },
                  { label: "Member Since",  value: userProfile?._creationTime ? new Date(userProfile._creationTime).toLocaleDateString("en-IN") : "", type: "text" },
                ].map((f) => (
                  <div key={f.label}>
                    <label className="block text-xs font-semibold mb-1.5 uppercase tracking-wider" style={{ color: "rgba(255,255,255,0.35)", fontFamily: "DM Sans, sans-serif" }}>{f.label}</label>
                    <input type={f.type} value={f.value} disabled style={inputStyle(true)} />
                  </div>
                ))}
              </div>
            </div>

            {/* Personal info */}
            <div style={{ paddingBottom: 24, borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
              <h3 className="text-xs font-bold uppercase tracking-wider mb-4" style={{ color: "rgba(255,255,255,0.35)", fontFamily: "DM Sans, sans-serif", letterSpacing: "0.08em" }}>
                Personal Information
              </h3>
              <div className="grid md:grid-cols-2 gap-4 mb-4">
                {[
                  { label: "First Name", key: "firstName", placeholder: "Enter your first name" },
                  { label: "Last Name",  key: "lastName",  placeholder: "Enter your last name" },
                ].map((f) => (
                  <div key={f.key}>
                    <label className="block text-xs font-semibold mb-1.5 uppercase tracking-wider" style={{ color: "rgba(255,255,255,0.35)", fontFamily: "DM Sans, sans-serif" }}>{f.label}</label>
                    <input
                      type="text"
                      value={formData[f.key as "firstName" | "lastName"]}
                      onChange={(e) => setFormData(prev => ({ ...prev, [f.key]: e.target.value }))}
                      disabled={!canEdit}
                      placeholder={f.placeholder}
                      style={inputStyle(!canEdit)}
                      onFocus={e => { if (canEdit) { (e.target as HTMLInputElement).style.borderColor = "#1d6af5"; (e.target as HTMLInputElement).style.boxShadow = "0 0 0 3px rgba(29,106,245,0.20)"; } }}
                      onBlur={e => { (e.target as HTMLInputElement).style.borderColor = "rgba(255,255,255,0.10)"; (e.target as HTMLInputElement).style.boxShadow = "none"; }}
                    />
                  </div>
                ))}
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5 uppercase tracking-wider" style={{ color: "rgba(255,255,255,0.35)", fontFamily: "DM Sans, sans-serif" }}>Phone Number</label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                  disabled={!canEdit}
                  placeholder="Enter your phone number"
                  style={inputStyle(!canEdit)}
                  onFocus={e => { if (canEdit) { (e.target as HTMLInputElement).style.borderColor = "#1d6af5"; (e.target as HTMLInputElement).style.boxShadow = "0 0 0 3px rgba(29,106,245,0.20)"; } }}
                  onBlur={e => { (e.target as HTMLInputElement).style.borderColor = "rgba(255,255,255,0.10)"; (e.target as HTMLInputElement).style.boxShadow = "none"; }}
                />
              </div>
            </div>

            {/* Role — new user only */}
            {!hasProfile && (
              <div style={{ paddingBottom: 24, borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
                <h3 className="text-xs font-bold uppercase tracking-wider mb-4" style={{ color: "rgba(255,255,255,0.35)", fontFamily: "DM Sans, sans-serif", letterSpacing: "0.08em" }}>Account Type</h3>
                <div className="space-y-3">
                  {[
                    { value: "user",  label: "EV Driver",      desc: "Find and book charging stations", icon: "🚗" },
                    { value: "owner", label: "Station Owner",  desc: "Manage and list charging stations", icon: "🏢" },
                  ].map((opt) => (
                    <label
                      key={opt.value}
                      className="flex items-center gap-4 p-4 rounded-xl cursor-pointer transition-all"
                      style={{
                        background: formData.role === opt.value ? "rgba(29,106,245,0.10)" : "rgba(255,255,255,0.03)",
                        border: formData.role === opt.value ? "1px solid rgba(29,106,245,0.30)" : "1px solid rgba(255,255,255,0.08)",
                      }}
                    >
                      <input
                        type="radio" name="role" value={opt.value}
                        checked={formData.role === opt.value}
                        onChange={(e) => setFormData(prev => ({ ...prev, role: e.target.value as any }))}
                        className="accent-blue-500"
                      />
                      <span className="text-2xl">{opt.icon}</span>
                      <div>
                        <div className="font-semibold text-white text-sm" style={{ fontFamily: "Sora, sans-serif" }}>{opt.label}</div>
                        <div className="text-xs" style={{ color: "rgba(255,255,255,0.40)", fontFamily: "DM Sans, sans-serif" }}>{opt.desc}</div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* Role display — existing user */}
            {hasProfile && (
              <div style={{ paddingBottom: 24, borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
                <h3 className="text-xs font-bold uppercase tracking-wider mb-4" style={{ color: "rgba(255,255,255,0.35)", fontFamily: "DM Sans, sans-serif", letterSpacing: "0.08em" }}>Account Type</h3>
                {roleConfig[userProfile!.role] && (
                  <div className="flex items-center gap-3">
                    <span className="px-4 py-2 rounded-xl text-sm font-bold" style={{ background: roleConfig[userProfile!.role].bg, color: roleConfig[userProfile!.role].color, border: `1px solid ${roleConfig[userProfile!.role].color}30`, fontFamily: "DM Sans, sans-serif" }}>
                      {roleConfig[userProfile!.role].label}
                    </span>
                    <span className="text-xs" style={{ color: "rgba(255,255,255,0.30)", fontFamily: "DM Sans, sans-serif" }}>
                      Contact support to change your account type
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* Actions */}
            {canEdit && (
              <div className="flex gap-3 pt-2">
                {isEditing && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditing(false);
                      if (userProfile) setFormData({ firstName: userProfile.firstName || "", lastName: userProfile.lastName || "", phone: userProfile.phone || "", role: userProfile.role || "user" });
                    }}
                    className="flex-1 py-3 rounded-xl font-bold text-sm transition-all"
                    style={{ background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.12)", color: "rgba(255,255,255,0.65)", fontFamily: "Sora, sans-serif" }}
                  >
                    Cancel
                  </button>
                )}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 py-3 rounded-xl font-bold text-sm text-white transition-all disabled:opacity-50 btn-ripple"
                  style={{ background: "linear-gradient(135deg,#1d6af5,#05c46b)", boxShadow: "0 4px 16px rgba(29,106,245,0.30)", fontFamily: "Sora, sans-serif" }}
                >
                  {isSubmitting ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Saving...
                    </span>
                  ) : hasProfile ? "Save Changes" : "Create Profile"}
                </button>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
