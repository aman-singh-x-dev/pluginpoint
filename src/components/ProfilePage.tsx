import React, { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";
import { BuildingIcon, EditIcon, UserIcon } from "./Icons";

export function ProfilePage() {
  const userProfile = useQuery(api.users.getUserProfile);
  const updateProfile = useMutation(api.users.updateUserProfile);
  const createProfile = useMutation(api.users.createUserProfile);

  const [isEditing, setIsEditing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({ firstName: "", lastName: "", phone: "", role: "user" as "user" | "owner" | "admin" });

  React.useEffect(() => {
    if (userProfile) {
      setFormData({ firstName: userProfile.firstName || "", lastName: userProfile.lastName || "", phone: userProfile.phone || "", role: userProfile.role || "user" });
    }
  }, [userProfile]);

  if (userProfile === undefined) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-950">
        <div className="w-9 h-9 rounded-full border-2 border-emerald-500 border-t-transparent animate-spin" />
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

  const roleConfig: Record<string, { label: string; cls: string }> = {
    user:  { label: "EV Driver",     cls: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" },
    owner: { label: "Station Owner", cls: "bg-sky-500/10 text-sky-400 border-sky-500/20" },
    admin: { label: "Admin",         cls: "bg-rose-500/10 text-rose-400 border-rose-500/20" },
  };

  const avatarLetter = (formData.firstName || userProfile?.user?.name || userProfile?.user?.email || "U")[0].toUpperCase();
  const canEdit = isEditing || !hasProfile;

  const inputCls = (disabled: boolean) =>
    `w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none transition-colors ${
      disabled
        ? "bg-white/[0.02] border-white/5 text-slate-500 cursor-not-allowed"
        : "bg-white/5 border-white/10 text-white focus:border-emerald-500"
    }`;

  return (
    <div className="min-h-screen py-10 bg-slate-950">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-white mb-1">My Profile</h1>
          <p className="text-sm text-slate-400">Manage your account information and role settings</p>
        </div>

        <div className="rounded-2xl overflow-hidden bg-slate-900 border border-white/10">
          <div className="p-6 sm:p-8 flex items-center gap-5 border-b border-white/10 flex-wrap">
            <div className="w-16 h-16 rounded-2xl bg-emerald-600 flex items-center justify-center text-2xl font-bold text-white flex-shrink-0">
              {avatarLetter}
            </div>
            <div className="flex-1 min-w-[180px]">
              <h2 className="text-xl font-bold text-white mb-0.5">
                {formData.firstName
                  ? `${formData.firstName} ${formData.lastName || ""}`.trim()
                  : userProfile?.user?.email?.split("@")[0] || "Your Name"}
              </h2>
              <p className="text-sm text-slate-400 mb-2">{userProfile?.user?.email || ""}</p>
              {hasProfile && roleConfig[userProfile!.role] && (
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${roleConfig[userProfile!.role].cls}`}>
                  {roleConfig[userProfile!.role].label}
                </span>
              )}
            </div>
            {hasProfile && !isEditing && (
              <button
                onClick={() => setIsEditing(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-white bg-white/5 hover:bg-white/10 border border-white/10 transition-colors"
              >
                <EditIcon className="w-3.5 h-3.5" />
                <span>Edit</span>
              </button>
            )}
          </div>

          {!hasProfile && (
            <div className="text-center py-6 px-6 border-b border-white/10">
              <UserIcon className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
              <h2 className="text-base font-bold text-white mb-1">Complete Your Profile</h2>
              <p className="text-xs text-slate-400">Set up your profile details to continue</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            <div className="pb-6 border-b border-white/10">
              <h3 className="text-xs font-semibold uppercase tracking-wider mb-4 text-slate-400">
                Account Information
              </h3>
              <div className="grid md:grid-cols-2 gap-4">
                {[
                  { label: "Email Address", value: userProfile?.user?.email || "", type: "email" },
                  { label: "Member Since",  value: userProfile?._creationTime ? new Date(userProfile._creationTime).toLocaleDateString("en-IN") : "", type: "text" },
                ].map((f) => (
                  <div key={f.label}>
                    <label className="block text-xs font-medium mb-1.5 text-slate-400">{f.label}</label>
                    <input type={f.type} value={f.value} disabled className={inputCls(true)} />
                  </div>
                ))}
              </div>
            </div>

            <div className="pb-6 border-b border-white/10">
              <h3 className="text-xs font-semibold uppercase tracking-wider mb-4 text-slate-400">
                Personal Information
              </h3>
              <div className="grid md:grid-cols-2 gap-4 mb-4">
                {[
                  { label: "First Name", key: "firstName", placeholder: "Enter your first name" },
                  { label: "Last Name",  key: "lastName",  placeholder: "Enter your last name" },
                ].map((f) => (
                  <div key={f.key}>
                    <label className="block text-xs font-medium mb-1.5 text-slate-400">{f.label}</label>
                    <input
                      type="text"
                      value={formData[f.key as "firstName" | "lastName"]}
                      onChange={(e) => setFormData(prev => ({ ...prev, [f.key]: e.target.value }))}
                      disabled={!canEdit}
                      placeholder={f.placeholder}
                      className={inputCls(!canEdit)}
                    />
                  </div>
                ))}
              </div>
              <div>
                <label className="block text-xs font-medium mb-1.5 text-slate-400">Phone Number</label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                  disabled={!canEdit}
                  placeholder="Enter your phone number"
                  className={inputCls(!canEdit)}
                />
              </div>
            </div>

            {!hasProfile && (
              <div className="pb-6 border-b border-white/10">
                <h3 className="text-xs font-semibold uppercase tracking-wider mb-4 text-slate-400">Account Type</h3>
                <div className="space-y-3">
                  {[
                    { value: "user",  label: "EV Driver",     desc: "Find and book charging stations",   Icon: UserIcon },
                    { value: "owner", label: "Station Owner", desc: "Manage and list charging stations", Icon: BuildingIcon },
                  ].map(({ value, label, desc, Icon }) => (
                    <label
                      key={value}
                      className={`flex items-center gap-4 p-4 rounded-xl cursor-pointer border transition-colors ${
                        formData.role === value
                          ? "bg-emerald-500/10 border-emerald-500/40"
                          : "bg-white/[0.02] border-white/10 hover:bg-white/5"
                      }`}
                    >
                      <input
                        type="radio"
                        name="role"
                        value={value}
                        checked={formData.role === value}
                        onChange={(e) => setFormData(prev => ({ ...prev, role: e.target.value as any }))}
                        className="accent-emerald-500"
                      />
                      <Icon className="w-5 h-5 text-emerald-400" />
                      <div>
                        <div className="font-semibold text-white text-sm">{label}</div>
                        <div className="text-xs text-slate-400">{desc}</div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {hasProfile && (
              <div className="pb-6 border-b border-white/10">
                <h3 className="text-xs font-semibold uppercase tracking-wider mb-3 text-slate-400">Account Type</h3>
                {roleConfig[userProfile!.role] && (
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className={`px-3 py-1.5 rounded-xl text-xs font-semibold border ${roleConfig[userProfile!.role].cls}`}>
                      {roleConfig[userProfile!.role].label}
                    </span>
                    <span className="text-xs text-slate-500">
                      Contact support to change your account type
                    </span>
                  </div>
                )}
              </div>
            )}

            {canEdit && (
              <div className="flex gap-3 pt-1">
                {isEditing && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditing(false);
                      if (userProfile) setFormData({ firstName: userProfile.firstName || "", lastName: userProfile.lastName || "", phone: userProfile.phone || "", role: userProfile.role || "user" });
                    }}
                    className="flex-1 py-2.5 rounded-xl font-semibold text-sm bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 transition-colors"
                  >
                    Cancel
                  </button>
                )}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 py-2.5 rounded-xl font-semibold text-sm text-white bg-emerald-600 hover:bg-emerald-500 transition-colors disabled:opacity-50"
                >
                  {isSubmitting ? "Saving..." : hasProfile ? "Save Changes" : "Create Profile"}
                </button>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
