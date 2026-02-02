import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useContext } from "react";
import { UserContext } from "../../App";
import { getProfile, updateProfile, uploadImage } from "../../utils/api";
import {
  UserCircleIcon,
  KeyIcon,
  CreditCardIcon,
  TrashIcon,
  PhotoIcon,
  CheckCircleIcon,
} from "@heroicons/react/24/outline";

const Settings = () => {
  const { user, setUser } = useContext(UserContext);
  const [activeTab, setActiveTab] = useState("account");
  const [accountData, setAccountData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    image: null,
  });
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [accountError, setAccountError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const navigate = useNavigate();

  const tabs = [
    { id: "account", label: "Account", icon: UserCircleIcon },
    { id: "billing", label: "Billing", icon: CreditCardIcon },
  ];

  const plans = [
    {
      name: "Basic",
      price: "$10",
      description: "For small projects and startups.",
      features: ["Up to 3 projects", "Basic analytics", "Email support"],
      color: "from-blue-500/20 to-blue-600/20",
      borderColor: "border-blue-500/30",
      recommended: false,
    },
    {
      name: "Pro",
      price: "$30",
      description: "For growing businesses.",
      features: ["Up to 10 projects", "Advanced analytics", "Priority support"],
      color: "from-builderSync-accent/20 to-builderSync-hover/20",
      borderColor: "border-builderSync-accent",
      recommended: true,
    },
    {
      name: "Enterprise",
      price: "$100",
      description: "For large teams and enterprises.",
      features: ["Unlimited projects", "Full analytics", "24/7 support"],
      color: "from-purple-500/20 to-purple-600/20",
      borderColor: "border-purple-500/30",
      recommended: false,
    },
  ];

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const profile = await getProfile();
        setAccountData({
          first_name: profile.first_name || "",
          last_name: profile.last_name || "",
          email: profile.email || "",
          image: profile.image || null,
        });
        setUser(profile);
      } catch (err) {
        setAccountError("Failed to fetch profile: " + err.message);
        toast.error("Failed to fetch profile");
      } finally {
        setIsLoading(false);
      }
    };
    fetchProfile();
  }, [setUser]);

  const getUserInitials = () => {
    const first = accountData.first_name[0] || "";
    const last = accountData.last_name[0] || "";
    return `${first}${last}`.toUpperCase() || "U";
  };

  const handleAccountSubmit = async (e) => {
    e.preventDefault();
    if (
      !accountData.first_name ||
      !accountData.last_name ||
      !accountData.email
    ) {
      setAccountError("First name, last name, and email are required.");
      toast.error("Please fill in all required fields");
      return;
    }

    setIsSaving(true);
    try {
      let imageUrl = accountData.image;
      if (accountData.image instanceof File) {
        console.log("Uploading profile image:", {
          fileName: accountData.image.name,
          fileType: accountData.image.type,
        });
        imageUrl = await uploadImage(accountData.image);
        console.log("Profile image uploaded:", imageUrl);
      }

      const updatedProfile = await updateProfile({
        first_name: accountData.first_name,
        last_name: accountData.last_name,
        email: accountData.email,
        image: imageUrl,
      });

      setUser(updatedProfile);
      setAccountData({ ...accountData, image: imageUrl });
      setAccountError("");
      toast.success("Account updated successfully! ✨");
    } catch (err) {
      console.error("Account update error:", err);
      setAccountError("Failed to update account: " + err.message);
      toast.error("Failed to update account");
    } finally {
      setIsSaving(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordError("Passwords don't match.");
      toast.error("Passwords don't match");
      return;
    }
    if (passwordData.newPassword.length < 6) {
      setPasswordError("New password must be at least 6 characters.");
      toast.error("New password too short");
      return;
    }

    setIsSaving(true);
    try {
      // TODO: Implement password update with Supabase auth
      setPasswordError("");
      toast.success("Password updated successfully! 🔒");
      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (err) {
      setPasswordError("Failed to update password: " + err.message);
      toast.error("Failed to update password");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteAccount = () => {
    if (
      window.confirm(
        "Are you sure you want to delete your account? This action cannot be undone."
      )
    ) {
      // TODO: Implement account deletion
      toast.success("Account deleted!");
      navigate("/signin");
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setAccountError("Profile image file size must be less than 5MB.");
        toast.error("Profile image file too large");
        return;
      }
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        setAccountError("Profile image must be JPEG, PNG, or WebP.");
        toast.error("Invalid profile image type");
        return;
      }
      setAccountData({ ...accountData, image: file });
      toast.success("Image selected! Click 'Save Changes' to upload.");
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-builderSync-dark flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-builderSync-accent/30 border-t-builderSync-accent rounded-full animate-spin" />
          <p className="text-builderSync-text/70">Loading settings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-builderSync-dark text-builderSync-text font-inter">
      {/* Background grid pattern */}
      <div className="fixed inset-0 opacity-5 pointer-events-none">
        <svg className="w-full h-full">
          <defs>
            <pattern
              id="grid"
              width="40"
              height="40"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 40 0 L 0 0 0 40"
                fill="none"
                stroke="#444444"
                strokeWidth="1"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>

      <main className="relative p-6 md:p-8 md:ml-72 max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8 animate-slide-in">
          <h1 className="text-3xl md:text-4xl font-bold text-builderSync-text mb-2">
            Settings
          </h1>
          <p className="text-builderSync-text/60">
            Manage your account preferences and billing
          </p>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-8 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-builderSync-accent/50 scrollbar-track-transparent">
          {tabs.map((tab, index) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all duration-200 whitespace-nowrap animate-slide-in ${
                  isActive
                    ? "bg-gradient-to-r from-builderSync-accent to-builderSync-hover text-builderSync-dark shadow-lg shadow-builderSync-accent/30"
                    : "bg-builderSync-card border border-builderSync-border text-builderSync-text/70 hover:text-builderSync-text hover:border-builderSync-accent/50"
                }`}
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <Icon className="w-5 h-5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Account Tab */}
        {activeTab === "account" && (
          <div className="space-y-6">
            {/* Profile Section */}
            <div className="bg-builderSync-card border border-builderSync-border rounded-xl p-6 md:p-8 animate-slide-in">
              <div className="flex items-center gap-3 mb-6">
                <UserCircleIcon className="w-6 h-6 text-builderSync-accent" />
                <h2 className="text-xl font-bold text-builderSync-text">
                  Account Details
                </h2>
              </div>

              <form onSubmit={handleAccountSubmit}>
                {/* Profile Image */}
                <div className="flex flex-col sm:flex-row items-center gap-6 mb-8">
                  <div className="relative group">
                    {accountData.image ? (
                      <img
                        src={
                          accountData.image instanceof File
                            ? URL.createObjectURL(accountData.image)
                            : accountData.image
                        }
                        alt="Profile"
                        className="w-24 h-24 rounded-xl object-cover ring-4 ring-builderSync-border group-hover:ring-builderSync-accent transition-all duration-300"
                      />
                    ) : (
                      <div className="w-24 h-24 rounded-xl bg-gradient-to-br from-builderSync-accent/30 to-builderSync-hover/30 border-2 border-builderSync-accent/30 flex items-center justify-center text-2xl font-bold text-builderSync-accent group-hover:scale-105 transition-transform duration-300">
                        {getUserInitials()}
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-br from-builderSync-accent/0 to-builderSync-accent/20 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  </div>

                  <div className="flex-1 text-center sm:text-left">
                    <h3 className="text-lg font-semibold text-builderSync-text mb-2">
                      Profile Picture
                    </h3>
                    <p className="text-sm text-builderSync-text/60 mb-4">
                      JPG, PNG or WebP. Max 5MB.
                    </p>
                    <label className="inline-flex items-center gap-2 px-4 py-2 bg-builderSync-border hover:bg-builderSync-accent hover:text-builderSync-dark text-builderSync-text rounded-lg font-semibold cursor-pointer transition-all duration-200 group">
                      <PhotoIcon className="w-5 h-5 group-hover:scale-110 transition-transform duration-200" />
                      Upload Image
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleImageChange}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                {/* Name Fields */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  <div>
                    <label className="block text-sm font-semibold text-builderSync-accent mb-2">
                      First Name
                    </label>
                    <input
                      type="text"
                      value={accountData.first_name}
                      onChange={(e) =>
                        setAccountData({
                          ...accountData,
                          first_name: e.target.value,
                        })
                      }
                      className="w-full p-3 bg-builderSync-dark border border-builderSync-border rounded-lg text-builderSync-text placeholder:text-builderSync-text/40 focus:outline-none focus:border-builderSync-accent focus:ring-2 focus:ring-builderSync-accent/20 transition-all duration-200"
                      placeholder="Enter your first name"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-builderSync-accent mb-2">
                      Last Name
                    </label>
                    <input
                      type="text"
                      value={accountData.last_name}
                      onChange={(e) =>
                        setAccountData({
                          ...accountData,
                          last_name: e.target.value,
                        })
                      }
                      className="w-full p-3 bg-builderSync-dark border border-builderSync-border rounded-lg text-builderSync-text placeholder:text-builderSync-text/40 focus:outline-none focus:border-builderSync-accent focus:ring-2 focus:ring-builderSync-accent/20 transition-all duration-200"
                      placeholder="Enter your last name"
                      required
                    />
                  </div>
                </div>

                {/* Email Field */}
                <div className="mb-6">
                  <label className="block text-sm font-semibold text-builderSync-accent mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={accountData.email}
                    onChange={(e) =>
                      setAccountData({ ...accountData, email: e.target.value })
                    }
                    className="w-full p-3 bg-builderSync-dark border border-builderSync-border rounded-lg text-builderSync-text placeholder:text-builderSync-text/40 focus:outline-none focus:border-builderSync-accent focus:ring-2 focus:ring-builderSync-accent/20 transition-all duration-200"
                    placeholder="Enter your email"
                    required
                  />
                </div>

                {accountError && (
                  <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-lg animate-fade-in">
                    <p className="text-red-400 text-sm">{accountError}</p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-6 py-3 bg-gradient-to-r from-builderSync-accent to-builderSync-hover text-builderSync-dark rounded-lg font-semibold hover:shadow-lg hover:shadow-builderSync-accent/30 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {isSaving ? (
                    <>
                      <div className="w-5 h-5 border-2 border-builderSync-dark/30 border-t-builderSync-dark rounded-full animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <CheckCircleIcon className="w-5 h-5" />
                      Save Changes
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Password Section */}
            <div className="bg-builderSync-card border border-builderSync-border rounded-xl p-6 md:p-8 animate-slide-in animation-delay-100">
              <div className="flex items-center gap-3 mb-6">
                <KeyIcon className="w-6 h-6 text-builderSync-accent" />
                <h2 className="text-xl font-bold text-builderSync-text">
                  Change Password
                </h2>
              </div>

              <form onSubmit={handlePasswordSubmit}>
                <div className="space-y-6 mb-6">
                  <div>
                    <label className="block text-sm font-semibold text-builderSync-accent mb-2">
                      Current Password
                    </label>
                    <input
                      type="password"
                      value={passwordData.currentPassword}
                      onChange={(e) =>
                        setPasswordData({
                          ...passwordData,
                          currentPassword: e.target.value,
                        })
                      }
                      className="w-full p-3 bg-builderSync-dark border border-builderSync-border rounded-lg text-builderSync-text placeholder:text-builderSync-text/40 focus:outline-none focus:border-builderSync-accent focus:ring-2 focus:ring-builderSync-accent/20 transition-all duration-200"
                      placeholder="Enter current password"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-builderSync-accent mb-2">
                      New Password
                    </label>
                    <input
                      type="password"
                      value={passwordData.newPassword}
                      onChange={(e) =>
                        setPasswordData({
                          ...passwordData,
                          newPassword: e.target.value,
                        })
                      }
                      className="w-full p-3 bg-builderSync-dark border border-builderSync-border rounded-lg text-builderSync-text placeholder:text-builderSync-text/40 focus:outline-none focus:border-builderSync-accent focus:ring-2 focus:ring-builderSync-accent/20 transition-all duration-200"
                      placeholder="Enter new password"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-builderSync-accent mb-2">
                      Confirm New Password
                    </label>
                    <input
                      type="password"
                      value={passwordData.confirmPassword}
                      onChange={(e) =>
                        setPasswordData({
                          ...passwordData,
                          confirmPassword: e.target.value,
                        })
                      }
                      className="w-full p-3 bg-builderSync-dark border border-builderSync-border rounded-lg text-builderSync-text placeholder:text-builderSync-text/40 focus:outline-none focus:border-builderSync-accent focus:ring-2 focus:ring-builderSync-accent/20 transition-all duration-200"
                      placeholder="Confirm new password"
                      required
                    />
                  </div>
                </div>

                {passwordError && (
                  <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-lg animate-fade-in">
                    <p className="text-red-400 text-sm">{passwordError}</p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-6 py-3 bg-gradient-to-r from-builderSync-accent to-builderSync-hover text-builderSync-dark rounded-lg font-semibold hover:shadow-lg hover:shadow-builderSync-accent/30 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {isSaving ? (
                    <>
                      <div className="w-5 h-5 border-2 border-builderSync-dark/30 border-t-builderSync-dark rounded-full animate-spin" />
                      Updating...
                    </>
                  ) : (
                    <>
                      <KeyIcon className="w-5 h-5" />
                      Update Password
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Danger Zone */}
            <div className="bg-builderSync-card border border-red-500/30 rounded-xl p-6 md:p-8 animate-slide-in animation-delay-200">
              <div className="flex items-center gap-3 mb-6">
                <TrashIcon className="w-6 h-6 text-red-400" />
                <h2 className="text-xl font-bold text-builderSync-text">
                  Danger Zone
                </h2>
              </div>

              <div className="bg-red-500/5 border border-red-500/20 rounded-lg p-4 mb-6">
                <p className="text-builderSync-text/80 text-sm">
                  Permanently delete your account and all associated data. This
                  action cannot be undone and you will lose access to all your
                  projects and files.
                </p>
              </div>

              <button
                onClick={handleDeleteAccount}
                className="px-6 py-3 bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg font-semibold hover:bg-red-500/20 hover:border-red-500/50 transition-all duration-200 flex items-center gap-2"
              >
                <TrashIcon className="w-5 h-5" />
                Delete Account
              </button>
            </div>
          </div>
        )}

        {/* Billing Tab */}
        {activeTab === "billing" && (
          <div className="animate-slide-in">
            <div className="bg-builderSync-card border border-builderSync-border rounded-xl p-6 md:p-8">
              <div className="flex items-center gap-3 mb-8">
                <CreditCardIcon className="w-6 h-6 text-builderSync-accent" />
                <h2 className="text-xl font-bold text-builderSync-text">
                  Billing Plans
                </h2>
              </div>

              <div className="grid gap-6 md:grid-cols-3">
                {plans.map((plan, index) => (
                  <div
                    key={plan.name}
                    className={`relative bg-gradient-to-br ${plan.color} border ${plan.borderColor} rounded-xl p-6 animate-slide-in group hover:scale-105 transition-transform duration-300`}
                    style={{ animationDelay: `${index * 100}ms` }}
                  >
                    {plan.recommended && (
                      <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                        <span className="px-3 py-1 bg-gradient-to-r from-builderSync-accent to-builderSync-hover text-builderSync-dark text-xs font-bold rounded-full shadow-lg">
                          RECOMMENDED
                        </span>
                      </div>
                    )}

                    <div className="text-center mb-6">
                      <h3 className="text-2xl font-bold text-builderSync-text mb-2">
                        {plan.name}
                      </h3>
                      <p className="text-builderSync-text/60 text-sm mb-4">
                        {plan.description}
                      </p>
                      <div className="flex items-baseline justify-center gap-1">
                        <span className="text-4xl font-bold text-builderSync-accent">
                          {plan.price}
                        </span>
                        <span className="text-builderSync-text/60">/month</span>
                      </div>
                    </div>

                    <ul className="space-y-3 mb-6">
                      {plan.features.map((feature, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-3 text-builderSync-text/80 text-sm"
                        >
                          <CheckCircleIcon className="w-5 h-5 text-builderSync-accent flex-shrink-0 mt-0.5" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>

                    <button
                      onClick={() =>
                        toast.success(`Selected ${plan.name} Plan! 🎉`)
                      }
                      className={`w-full px-6 py-3 rounded-lg font-semibold transition-all duration-200 ${
                        plan.recommended
                          ? "bg-gradient-to-r from-builderSync-accent to-builderSync-hover text-builderSync-dark hover:shadow-lg hover:shadow-builderSync-accent/30"
                          : "bg-builderSync-border text-builderSync-text hover:bg-builderSync-accent hover:text-builderSync-dark"
                      }`}
                    >
                      Choose {plan.name}
                    </button>
                  </div>
                ))}
              </div>

              {/* Payment History Section */}
              <div className="mt-8 pt-8 border-t border-builderSync-border">
                <h3 className="text-lg font-bold text-builderSync-text mb-4">
                  Payment History
                </h3>
                <div className="bg-builderSync-dark rounded-lg border border-builderSync-border overflow-hidden">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-builderSync-border/30">
                        <th className="text-left p-4 text-sm font-semibold text-builderSync-accent">
                          Date
                        </th>
                        <th className="text-left p-4 text-sm font-semibold text-builderSync-accent">
                          Plan
                        </th>
                        <th className="text-left p-4 text-sm font-semibold text-builderSync-accent">
                          Amount
                        </th>
                        <th className="text-left p-4 text-sm font-semibold text-builderSync-accent">
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-t border-builderSync-border">
                        <td className="p-4 text-sm text-builderSync-text/70">
                          Dec 1, 2024
                        </td>
                        <td className="p-4 text-sm text-builderSync-text">
                          Pro
                        </td>
                        <td className="p-4 text-sm text-builderSync-text">
                          $30.00
                        </td>
                        <td className="p-4">
                          <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-500/20 text-green-400 text-xs font-semibold rounded-full">
                            <CheckCircleIcon className="w-3 h-3" />
                            Paid
                          </span>
                        </td>
                      </tr>
                      <tr className="border-t border-builderSync-border">
                        <td className="p-4 text-sm text-builderSync-text/70">
                          Nov 1, 2024
                        </td>
                        <td className="p-4 text-sm text-builderSync-text">
                          Pro
                        </td>
                        <td className="p-4 text-sm text-builderSync-text">
                          $30.00
                        </td>
                        <td className="p-4">
                          <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-500/20 text-green-400 text-xs font-semibold rounded-full">
                            <CheckCircleIcon className="w-3 h-3" />
                            Paid
                          </span>
                        </td>
                      </tr>
                      <tr className="border-t border-builderSync-border">
                        <td className="p-4 text-sm text-builderSync-text/70">
                          Oct 1, 2024
                        </td>
                        <td className="p-4 text-sm text-builderSync-text">
                          Basic
                        </td>
                        <td className="p-4 text-sm text-builderSync-text">
                          $10.00
                        </td>
                        <td className="p-4">
                          <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-500/20 text-green-400 text-xs font-semibold rounded-full">
                            <CheckCircleIcon className="w-3 h-3" />
                            Paid
                          </span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Settings;
