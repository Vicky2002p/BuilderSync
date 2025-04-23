import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { getCompany, saveCompany, uploadFile } from "../../utils/api";

const Company = () => {
  const [company, setCompany] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    street_address: "",
    city: "",
    state: "",
    country: "",
    pin_code: "",
    image: "",
  });
  const [file, setFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  // Fetch company data
  useEffect(() => {
    const fetchCompany = async () => {
      setIsLoading(true);
      try {
        const data = await getCompany();
        if (data) {
          setCompany(data);
          setFormData({
            name: data.name,
            email: data.email,
            street_address: data.street_address,
            city: data.city,
            state: data.state,
            country: data.country,
            pin_code: data.pin_code,
            image: data.image,
          });
        }
      } catch (err) {
        toast.error("Failed to fetch company: " + err.message);
      } finally {
        setIsLoading(false);
      }
    };
    fetchCompany();
  }, []);

  const validate = () => {
    const newErrors = {};
    if (!formData.name) newErrors.name = "Company name is required.";
    if (!formData.email) newErrors.email = "Company email is required.";
    if (formData.email && !/\S+@\S+\.\S+/.test(formData.email))
      newErrors.email = "Invalid email format.";
    if (!formData.street_address)
      newErrors.street_address = "Street address is required.";
    if (!formData.city) newErrors.city = "City is required.";
    if (!formData.state) newErrors.state = "State is required.";
    if (!formData.country) newErrors.country = "Country is required.";
    if (!formData.pin_code) newErrors.pin_code = "Pin code is required.";
    if (!formData.image && !file)
      newErrors.image = "Company image is required.";
    return newErrors;
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setFormData({ ...formData, image: URL.createObjectURL(selectedFile) });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      toast.error("Please fix the errors in the form");
      return;
    }
    setIsSubmitting(true);
    try {
      let imageUrl = formData.image;
      if (file) {
        const path = `company-images/${Date.now()}_${file.name}`;
        console.log("Uploading file to bucket:", {
          bucket: "company-images",
          path,
          fileName: file.name,
          fileType: file.type,
        });
        imageUrl = await uploadFile("company-images", file, path, [
          "image/jpeg",
          "image/png",
          "image/webp",
        ]);
        console.log("File uploaded, public URL:", imageUrl);
      }
      await saveCompany({
        name: formData.name,
        email: formData.email,
        street_address: formData.street_address,
        city: formData.city,
        state: formData.state,
        country: formData.country,
        pin_code: formData.pin_code,
        image: imageUrl,
      });
      toast.success(
        company
          ? "Company updated successfully!"
          : "Company created successfully!"
      );
      navigate("/projects");
    } catch (err) {
      console.error("Company save error:", err);
      toast.error("Failed to save company: " + err.message);
      setErrors({ submit: "Failed to save company. Try again." });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Initials for placeholder
  const initials = formData.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-builderSync-dark text-builderSync-text font-inter flex items-center justify-center">
        <p>Loading company details...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-builderSync-dark text-builderSync-text font-inter relative">
      <main className="p-8 md:ml-64 relative bg-builderSync-dark">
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

        <section className="py-12 relative z-10 max-w-2xl mx-auto">
          <h2 className="text-3xl font-bold text-builderSync-text mb-6 animate-slide-in">
            {company ? "Edit Company Details" : "Create Company"}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="animate-slide-in">
              <label className="block text-sm font-semibold text-builderSync-accent mb-2">
                Company Image
              </label>
              <div className="flex flex-col items-start gap-2">
                {formData.image || file ? (
                  <img
                    src={formData.image}
                    alt="Company logo"
                    className="w-24 h-24 rounded-lg object-cover"
                    onError={(e) => (e.target.src = "/placeholder-image.png")}
                  />
                ) : (
                  <div
                    className="w-24 h-24 rounded-lg flex items-center justify-center text-2xl font-semibold text-builderSync-text"
                    style={{ backgroundColor: "#3A3A3A" }}
                  >
                    {initials}
                  </div>
                )}
                <label className="cursor-pointer">
                  <span className="px-4 py-2 bg-builderSync-accent text-[#121212] rounded-md font-semibold hover:bg-builderSync-hover transition">
                    Upload
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              </div>
              {errors.image && (
                <p id="image-error" className="text-red-400 text-sm mt-1">
                  {errors.image}
                </p>
              )}
            </div>
            <div
              className="animate-slide-in"
              style={{ animationDelay: "100ms" }}
            >
              <label className="block text-sm font-semibold text-builderSync-accent mb-2">
                Company Name
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                className="w-full p-3 bg-[#252525] border border-builderSync-border text-builderSync-text rounded-md focus:outline-none focus:border-builderSync-accent transition duration-200"
                placeholder="Enter company name"
                aria-invalid={!!errors.name}
                aria-describedby={errors.name ? "name-error" : undefined}
              />
              {errors.name && (
                <p id="name-error" className="text-red-400 text-sm mt-1">
                  {errors.name}
                </p>
              )}
            </div>
            <div
              className="animate-slide-in"
              style={{ animationDelay: "200ms" }}
            >
              <label className="block text-sm font-semibold text-builderSync-accent mb-2">
                Company Email
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                className="w-full p-3 bg-[#252525] border border-builderSync-border text-builderSync-text rounded-md focus:outline-none focus:border-builderSync-accent transition duration-200"
                placeholder="Enter company email"
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? "email-error" : undefined}
              />
              {errors.email && (
                <p id="email-error" className="text-red-400 text-sm mt-1">
                  {errors.email}
                </p>
              )}
            </div>
            <div
              className="animate-slide-in"
              style={{ animationDelay: "300ms" }}
            >
              <label className="block text-sm font-semibold text-builderSync-accent mb-2">
                Street Address
              </label>
              <input
                type="text"
                value={formData.street_address}
                onChange={(e) =>
                  setFormData({ ...formData, street_address: e.target.value })
                }
                className="w-full p-3 bg-[#252525] border border-builderSync-border text-builderSync-text rounded-md focus:outline-none focus:border-builderSync-accent transition duration-200"
                placeholder="Enter street address"
                aria-invalid={!!errors.street_address}
                aria-describedby={
                  errors.street_address ? "street-address-error" : undefined
                }
              />
              {errors.street_address && (
                <p
                  id="street-address-error"
                  className="text-red-400 text-sm mt-1"
                >
                  {errors.street_address}
                </p>
              )}
            </div>
            <div
              className="animate-slide-in"
              style={{ animationDelay: "400ms" }}
            >
              <label className="block text-sm font-semibold text-builderSync-accent mb-2">
                City
              </label>
              <input
                type="text"
                value={formData.city}
                onChange={(e) =>
                  setFormData({ ...formData, city: e.target.value })
                }
                className="w-full p-3 bg-[#252525] border border-builderSync-border text-builderSync-text rounded-md focus:outline-none focus:border-builderSync-accent transition duration-200"
                placeholder="Enter city"
                aria-invalid={!!errors.city}
                aria-describedby={errors.city ? "city-error" : undefined}
              />
              {errors.city && (
                <p id="city-error" className="text-red-400 text-sm mt-1">
                  {errors.city}
                </p>
              )}
            </div>
            <div
              className="animate-slide-in"
              style={{ animationDelay: "500ms" }}
            >
              <label className="block text-sm font-semibold text-builderSync-accent mb-2">
                State
              </label>
              <input
                type="text"
                value={formData.state}
                onChange={(e) =>
                  setFormData({ ...formData, state: e.target.value })
                }
                className="w-full p-3 bg-[#252525] border border-builderSync-border text-builderSync-text rounded-md focus:outline-none focus:border-builderSync-accent transition duration-200"
                placeholder="Enter state"
                aria-invalid={!!errors.state}
                aria-describedby={errors.state ? "state-error" : undefined}
              />
              {errors.state && (
                <p id="state-error" className="text-red-400 text-sm mt-1">
                  {errors.state}
                </p>
              )}
            </div>
            <div
              className="animate-slide-in"
              style={{ animationDelay: "600ms" }}
            >
              <label className="block text-sm font-semibold text-builderSync-accent mb-2">
                Country
              </label>
              <input
                type="text"
                value={formData.country}
                onChange={(e) =>
                  setFormData({ ...formData, country: e.target.value })
                }
                className="w-full p-3 bg-[#252525] border border-builderSync-border text-builderSync-text rounded-md focus:outline-none focus:border-builderSync-accent transition duration-200"
                placeholder="Enter country"
                aria-invalid={!!errors.country}
                aria-describedby={errors.country ? "country-error" : undefined}
              />
              {errors.country && (
                <p id="country-error" className="text-red-400 text-sm mt-1">
                  {errors.country}
                </p>
              )}
            </div>
            <div
              className="animate-slide-in"
              style={{ animationDelay: "700ms" }}
            >
              <label className="block text-sm font-semibold text-builderSync-accent mb-2">
                Pin Code
              </label>
              <input
                type="text"
                value={formData.pin_code}
                onChange={(e) =>
                  setFormData({ ...formData, pin_code: e.target.value })
                }
                className="w-full p-3 bg-[#252525] border border-builderSync-border text-builderSync-text rounded-md focus:outline-none focus:border-builderSync-accent transition duration-200"
                placeholder="Enter pin code"
                aria-invalid={!!errors.pin_code}
                aria-describedby={
                  errors.pin_code ? "pin-code-error" : undefined
                }
              />
              {errors.pin_code && (
                <p id="pin-code-error" className="text-red-400 text-sm mt-1">
                  {errors.pin_code}
                </p>
              )}
            </div>
            {errors.submit && (
              <p
                id="submit-error"
                className="text-red-400 text-sm mt-3 text-center"
              >
                {errors.submit}
              </p>
            )}
            <div
              className="flex justify-end gap-3 mt-6 animate-slide-in"
              style={{ animationDelay: "800ms" }}
            >
              <button
                type="button"
                onClick={() => navigate("/projects")}
                className="px-6 py-2 text-builderSync-accent hover:text-builderSync-text rounded-md transition disabled:opacity-50"
                disabled={isSubmitting}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2 bg-builderSync-accent text-[#121212] rounded-md font-semibold hover:bg-builderSync-hover transition disabled:opacity-50"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Saving..." : company ? "Update" : "Create"}
              </button>
            </div>
          </form>
        </section>
      </main>
    </div>
  );
};

export default Company;
