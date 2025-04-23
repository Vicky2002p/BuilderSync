import { useState, useEffect, useRef, useContext } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { UserContext } from "../../App";
import { getProfile, updateProfile, uploadImage } from "../../utils/api";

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
  const navigate = useNavigate();

  // Fetch profile data on mount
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
        setUser(profile); // Update UserContext
        setIsLoading(false);
      } catch (err) {
        setAccountError("Failed to fetch profile: " + err.message);
        toast.error("Failed to fetch profile");
        setIsLoading(false);
      }
    };
    fetchProfile();
  }, [setUser]);

  // Dark shades for initials background
  const colors = ["#3A3A3A", "#2A2A2A", "#444444", "#1E1E1E", "#333333"];
  const randomColor = colors[Math.floor(Math.random() * colors.length)];
  const initials = `${accountData.first_name[0] || ""}${
    accountData.last_name[0] || ""
  }`.toUpperCase();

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
    try {
      let imageUrl = accountData.image;
      if (accountData.image instanceof File) {
        console.log("Uploading profile image:", {
          fileName: accountData.image.name,
          fileType: accountData.image.type,
        });
        imageUrl = await uploadImage(accountData.image);
        console.log("Profile image uploaded, public URL:", imageUrl);
      }
      const updatedProfile = await updateProfile({
        first_name: accountData.first_name,
        last_name: accountData.last_name,
        email: accountData.email,
        image: imageUrl,
      });
      setUser(updatedProfile);
      setAccountData({
        ...accountData,
        image: imageUrl,
      });
      setAccountError("");
      toast.success("Account updated successfully!");
    } catch (err) {
      console.error("Account update error:", err);
      setAccountError("Failed to update account: " + err.message);
      toast.error("Failed to update account");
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
    try {
      // TODO: Implement password update with Supabase auth
      setPasswordError("");
      toast.success("Password updated successfully! (Mock)");
      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (err) {
      setPasswordError("Failed to update password: " + err.message);
      toast.error("Failed to update password");
    }
  };

  const handleDeleteAccount = () => {
    if (window.confirm("Are you sure you want to delete your account?")) {
      // TODO: Implement account deletion
      toast.success("Account deleted! (Mock)");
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
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-builderSync-dark text-builderSync-text font-inter flex items-center justify-center">
        Loading...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-builderSync-dark text-builderSync-text font-inter flex relative">
      <main className="flex-1 p-8 md:ml-64 relative bg-builderSync-dark">
        <div className="absolute inset-0 opacity-10 pointer-events-none z-0">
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

        <section className="py-12 relative z-10 w-full">
          <h1 className="text-2xl font-semibold text-builderSync-text mb-6 animate-slide-in">
            Settings
          </h1>
          <div className="flex justify-start mb-8">
            <button
              onClick={() => setActiveTab("account")}
              className={`px-6 py-2 text-sm font-semibold rounded-md transition mr-2 ${
                activeTab === "account"
                  ? "bg-builderSync-accent text-[#121212]"
                  : "text-builderSync-accent hover:text-builderSync-text hover:bg-[#2A2A2A]"
              } animate-slide-in`}
              aria-selected={activeTab === "account"}
            >
              Account
            </button>
            <button
              onClick={() => setActiveTab("billing")}
              className={`px-6 py-2 text-sm font-semibold rounded-md transition ${
                activeTab === "billing"
                  ? "bg-builderSync-accent text-[#121212]"
                  : "text-builderSync-accent hover:text-builderSync-text hover:bg-[#2A2A2A]"
              } animate-slide-in animation-delay-100`}
              aria-selected={activeTab === "billing"}
            >
              Billing
            </button>
          </div>
          {activeTab === "account" && (
            <div className="space-y-6">
              {/* Account Details Box */}
              <div className="bg-builderSync-card p-6 rounded-lg border border-builderSync-border animate-slide-in w-full">
                <h3 className="text-xl font-semibold text-builderSync-text mb-4">
                  Account Details
                </h3>
                <form
                  onSubmit={handleAccountSubmit}
                  aria-label="Update Account"
                >
                  <div className="flex flex-col items-start gap-4 mb-4">
                    <div className="flex flex-col items-center">
                      {accountData.image ? (
                        <img
                          src={
                            accountData.image instanceof File
                              ? URL.createObjectURL(accountData.image)
                              : accountData.image
                          }
                          alt="Profile image"
                          className="w-24 h-24 rounded-lg object-cover"
                        />
                      ) : (
                        <div
                          className="w-24 h-24 rounded-lg flex items-center justify-center text-2xl font-semibold text-builderSync-text"
                          style={{ backgroundColor: randomColor }}
                        >
                          {initials}
                        </div>
                      )}
                      <label className="cursor-pointer mt-2">
                        <span className="px-4 py-2 bg-builderSync-accent text-[#121212] rounded-md font-semibold hover:bg-builderSync-hover transition">
                          Upload Profile Image
                        </span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={handleImageChange}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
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
                        className="w-full p-3 bg-[#252525] border border-builderSync-border text-builderSync-text focus:outline-none focus:border-builderSync-accent transition duration-200 animate-slide-in"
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
                        className="w-full p-3 bg-[#252525] border border-builderSync-border text-builderSync-text focus:outline-none focus:border-builderSync-accent transition duration-200 animate-slide-in animation-delay-100"
                        placeholder="Enter your last name"
                        required
                      />
                    </div>
                  </div>
                  <div className="mb-4">
                    <label className="block text-sm font-semibold text-builderSync-accent mb-2">
                      Email
                    </label>
                    <input
                      type="email"
                      value={accountData.email}
                      onChange={(e) =>
                        setAccountData({
                          ...accountData,
                          email: e.target.value,
                        })
                      }
                      className="w-full p-3 bg-[#252525] border border-builderSync-border text-builderSync-text focus:outline-none focus:border-builderSync-accent transition duration-200 animate-slide-in animation-delay-200"
                      placeholder="Enter your email"
                      required
                    />
                  </div>
                  {accountError && (
                    <p className="text-center text-red-400 text-sm mb-4 animate-fade-in">
                      {accountError}
                    </p>
                  )}
                  <button
                    type="submit"
                    className="px-4 py-2 bg-builderSync-accent text-[#121212] rounded-md font-semibold hover:bg-builderSync-hover transition animate-slide-in animation-delay-300"
                  >
                    Save Changes
                  </button>
                </form>
              </div>

              {/* Password Box */}
              <div className="bg-builderSync-card p-6 rounded-lg border border-builderSync-border animate-slide-in w-full">
                <h3 className="text-xl font-semibold text-builderSync-text mb-4">
                  Change Password
                </h3>
                <form
                  onSubmit={handlePasswordSubmit}
                  aria-label="Change Password"
                >
                  <div className="mb-4">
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
                      className="w-full p-3 bg-[#252525] border border-builderSync-border text-builderSync-text focus:outline-none focus:border-builderSync-accent transition duration-200 animate-slide-in"
                      placeholder="Enter current password"
                      required
                    />
                  </div>
                  <div className="mb-4">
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
                      className="w-full p-3 bg-[#252525] border border-builderSync-border text-builderSync-text focus:outline-none focus:border-builderSync-accent transition duration-200 animate-slide-in animation-delay-100"
                      placeholder="Enter new password"
                      required
                    />
                  </div>
                  <div className="mb-4">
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
                      className="w-full p-3 bg-[#252525] border border-builderSync-border text-builderSync-text focus:outline-none focus:border-builderSync-accent transition duration-200 animate-slide-in animation-delay-200"
                      placeholder="Confirm new password"
                      required
                    />
                  </div>
                  {passwordError && (
                    <p className="text-center text-red-400 text-sm mb-4 animate-fade-in">
                      {passwordError}
                    </p>
                  )}
                  <button
                    type="submit"
                    className="px-4 py-2 bg-builderSync-accent text-[#121212] rounded-md font-semibold hover:bg-builderSync-hover transition animate-slide-in animation-delay-300"
                  >
                    Update Password
                  </button>
                </form>
              </div>

              {/* Delete Account Box */}
              <div className="bg-builderSync-card p-6 rounded-lg border border-builderSync-border animate-slide-in w-full">
                <h3 className="text-xl font-semibold text-builderSync-text mb-4">
                  Delete Account
                </h3>
                <p className="text-builderSync-accent mb-4">
                  Permanently delete your account and all associated data. This
                  action cannot be undone.
                </p>
                <button
                  onClick={handleDeleteAccount}
                  className="px-4 py-2 bg-builderSync-accent text-[#121212] rounded-md font-semibold hover:bg-builderSync-hover transition animate-slide-in"
                >
                  Delete Account
                </button>
              </div>
            </div>
          )}
          {activeTab === "billing" && (
            <div className="bg-builderSync-card p-6 rounded-lg border border-builderSync-border animate-slide-in w-full">
              <h3 className="text-xl font-semibold text-builderSync-text mb-4">
                Billing Plans
              </h3>
              <div className="grid gap-6 md:grid-cols-3">
                <div className="bg-[#2A2A2A] p-6 rounded-lg border border-builderSync-border text-center">
                  <h4 className="text-lg font-semibold text-builderSync-text mb-2">
                    Basic
                  </h4>
                  <p className="text-builderSync-accent mb-4">
                    For small projects and startups.
                  </p>
                  <p className="text-2xl font-bold text-builderSync-text mb-4">
                    $10/month
                  </p>
                  <ul className="text-builderSync-accent text-sm mb-4 text-left">
                    <li className="mb-2">Up to 3 projects</li>
                    <li className="mb-2">Basic analytics</li>
                    <li className="mb-2">Email support</li>
                  </ul>
                  <button
                    className="px-4 py-2 bg-builderSync-accent text-[#121212] rounded-md font-semibold hover:bg-builderSync-hover transition w-full"
                    onClick={() => toast.success("Selected Basic Plan (Mock)")}
                  >
                    Choose Plan
                  </button>
                </div>
                <div className="bg-[#2A2A2A] p-6 rounded-lg border border-builderSync-border text-center">
                  <h4 className="text-lg font-semibold text-builderSync-text mb-2">
                    Pro
                  </h4>
                  <p className="text-builderSync-accent mb-4">
                    For growing businesses.
                  </p>
                  <p className="text-2xl font-bold text-builderSync-text mb-4">
                    $30/month
                  </p>
                  <ul className="text-builderSync-accent text-sm mb-4 text-left">
                    <li className="mb-2">Up to 10 projects</li>
                    <li className="mb-2">Advanced analytics</li>
                    <li className="mb-2">Priority support</li>
                  </ul>
                  <button
                    className="px-4 py-2 bg-builderSync-accent text-[#121212] rounded-md font-semibold hover:bg-builderSync-hover transition w-full"
                    onClick={() => toast.success("Selected Pro Plan (Mock)")}
                  >
                    Choose Plan
                  </button>
                </div>
                <div className="bg-[#2A2A2A] p-6 rounded-lg border border-builderSync-border text-center">
                  <h4 className="text-lg font-semibold text-builderSync-text mb-2">
                    Enterprise
                  </h4>
                  <p className="text-builderSync-accent mb-4">
                    For large teams and enterprises.
                  </p>
                  <p className="text-2xl font-bold text-builderSync-text mb-4">
                    $100/month
                  </p>
                  <ul className="text-builderSync-accent text-sm mb-4 text-left">
                    <li className="mb-2">Unlimited projects</li>
                    <li className="mb-2">Full analytics</li>
                    <li className="mb-2">24/7 support</li>
                  </ul>
                  <button
                    className="px-4 py-2 bg-builderSync-accent text-[#121212] rounded-md font-semibold hover:bg-builderSync-hover transition w-full"
                    onClick={() =>
                      toast.success("Selected Enterprise Plan (Mock)")
                    }
                  >
                    Choose Plan
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default Settings;
