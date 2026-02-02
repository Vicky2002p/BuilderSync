// src/pages/Company/Company.jsx
import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { getCompany, saveCompany, uploadFile } from "../../utils/api";
import {
  BuildingOfficeIcon,
  EnvelopeIcon,
  MapPinIcon,
  PhotoIcon,
  CheckCircleIcon,
  XCircleIcon,
} from "@heroicons/react/24/outline";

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
  const [imagePreview, setImagePreview] = useState(null);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);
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
            name: data.name || "",
            email: data.email || "",
            street_address: data.street_address || "",
            city: data.city || "",
            state: data.state || "",
            country: data.country || "",
            pin_code: data.pin_code || "",
            image: data.image || "",
          });
          if (data.image) {
            setImagePreview(data.image);
          }
        }
      } catch (err) {
        console.error("Failed to fetch company:", err);
        toast.error("Failed to load company details");
      } finally {
        setIsLoading(false);
      }
    };
    fetchCompany();
  }, []);

  // Real-time validation
  const validateField = (name, value) => {
    switch (name) {
      case "name":
        return value.trim().length < 2
          ? "Company name must be at least 2 characters"
          : "";
      case "email":
        return !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
          ? "Invalid email address"
          : "";
      case "street_address":
        return value.trim().length < 5
          ? "Street address must be at least 5 characters"
          : "";
      case "city":
        return value.trim().length < 2 ? "City name is required" : "";
      case "state":
        return value.trim().length < 2 ? "State name is required" : "";
      case "country":
        return value.trim().length < 2 ? "Country name is required" : "";
      case "pin_code":
        return !/^\d{5,10}$/.test(value) ? "Pin code must be 5-10 digits" : "";
      default:
        return "";
    }
  };

  const validate = () => {
    const newErrors = {};
    Object.keys(formData).forEach((key) => {
      if (key !== "image") {
        const error = validateField(key, formData[key]);
        if (error) newErrors[key] = error;
      }
    });
    if (!formData.image && !file) {
      newErrors.image = "Company logo is required";
    }
    return newErrors;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });

    // Real-time validation
    if (touched[name]) {
      const error = validateField(name, value);
      setErrors({ ...errors, [name]: error });
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched({ ...touched, [name]: true });
    const error = validateField(name, value);
    setErrors({ ...errors, [name]: error });
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      processFile(selectedFile);
    }
  };

  const processFile = (selectedFile) => {
    // Validate file type
    const validTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!validTypes.includes(selectedFile.type)) {
      toast.error("Please upload a valid image (JPEG, PNG, or WebP)");
      return;
    }

    // Validate file size (max 5MB)
    if (selectedFile.size > 5 * 1024 * 1024) {
      toast.error("Image size must be less than 5MB");
      return;
    }

    setFile(selectedFile);
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result);
    };
    reader.readAsDataURL(selectedFile);
    setErrors({ ...errors, image: "" });
  };

  // Drag and drop handlers
  const handleDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const droppedFile = e.dataTransfer.files?.[0];
    if (droppedFile) {
      processFile(droppedFile);
    }
  };

  const handleRemoveImage = () => {
    setFile(null);
    setImagePreview(company?.image || null);
    setFormData({ ...formData, image: company?.image || "" });
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Mark all fields as touched
    const allTouched = Object.keys(formData).reduce(
      (acc, key) => ({ ...acc, [key]: true }),
      {}
    );
    setTouched(allTouched);

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      toast.error("Please fix all errors before submitting");
      return;
    }

    setIsSubmitting(true);
    setUploadProgress(0);

    try {
      let imageUrl = formData.image;

      // Upload new image if selected
      if (file) {
        const path = `company-images/${Date.now()}_${file.name.replace(
          /[^a-zA-Z0-9.-]/g,
          "_"
        )}`;
        console.log("Uploading file:", {
          bucket: "company-images",
          path,
          fileName: file.name,
          fileType: file.type,
        });

        // Simulate upload progress
        const progressInterval = setInterval(() => {
          setUploadProgress((prev) => Math.min(prev + 10, 90));
        }, 200);

        imageUrl = await uploadFile("company-images", file, path, [
          "image/jpeg",
          "image/png",
          "image/webp",
        ]);

        clearInterval(progressInterval);
        setUploadProgress(100);
        console.log("File uploaded successfully:", imageUrl);
      }

      // Save company data
      const companyData = {
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        street_address: formData.street_address.trim(),
        city: formData.city.trim(),
        state: formData.state.trim(),
        country: formData.country.trim(),
        pin_code: formData.pin_code.trim(),
        image: imageUrl,
      };

      await saveCompany(companyData);

      toast.success(
        company
          ? "Company updated successfully! 🎉"
          : "Company created successfully! 🎉",
        { duration: 3000 }
      );

      // Navigate after a short delay to show success message
      setTimeout(() => {
        navigate("/projects");
      }, 1000);
    } catch (err) {
      console.error("Company save error:", err);
      toast.error(err.message || "Failed to save company details");
      setErrors({
        submit: err.message || "Failed to save company. Try again.",
      });
    } finally {
      setIsSubmitting(false);
      setUploadProgress(0);
    }
  };

  // Get initials for placeholder
  const getInitials = () => {
    if (!formData.name) return "CO";
    return formData.name
      .split(" ")
      .map((n) => n[0])
      .filter(Boolean)
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-builderSync-dark text-builderSync-text font-inter flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 border-4 border-builderSync-accent border-t-transparent rounded-full animate-spin"></div>
          <p className="text-builderSync-text/70">Loading company details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-builderSync-dark text-builderSync-text font-inter">
      <main className="p-6 md:p-8 md:ml-72 relative">
        {/* Background grid */}
        <div className="absolute inset-0 opacity-5 pointer-events-none">
          <svg className="w-full h-full">
            <defs>
              <pattern
                id="company-grid"
                width="40"
                height="40"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M 40 0 L 0 0 0 40"
                  fill="none"
                  stroke="#ff7f50"
                  strokeWidth="1"
                />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#company-grid)" />
          </svg>
        </div>

        <div className="relative z-10 max-w-4xl mx-auto">
          {/* Header */}
          <div className="mb-8 animate-slide-in">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-builderSync-accent to-builderSync-hover flex items-center justify-center">
                <BuildingOfficeIcon className="w-7 h-7 text-builderSync-dark" />
              </div>
              <div>
                <h1 className="text-3xl md:text-4xl font-black">
                  {company ? "Company Settings" : "Create Your Company"}
                </h1>
                <p className="text-builderSync-text/60">
                  {company
                    ? "Update your company information"
                    : "Set up your company profile to get started"}
                </p>
              </div>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Company Logo Section */}
            <div className="bg-builderSync-card rounded-2xl border border-builderSync-border p-6 md:p-8 animate-slide-in">
              <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                <PhotoIcon className="w-6 h-6 text-builderSync-accent" />
                Company Logo
              </h2>

              <div className="flex flex-col md:flex-row gap-6 items-start">
                {/* Image preview */}
                <div className="flex-shrink-0">
                  {imagePreview ? (
                    <div className="relative group">
                      <img
                        src={imagePreview}
                        alt="Company logo preview"
                        className="w-32 h-32 rounded-2xl object-cover ring-4 ring-builderSync-border group-hover:ring-builderSync-accent transition-all duration-300"
                        onError={(e) => {
                          e.target.onerror = null;
                          setImagePreview(null);
                        }}
                      />
                      {file && (
                        <button
                          type="button"
                          onClick={handleRemoveImage}
                          className="absolute -top-2 -right-2 w-8 h-8 bg-red-500 hover:bg-red-600 rounded-full flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-all duration-300 shadow-lg"
                          aria-label="Remove image"
                        >
                          <XCircleIcon className="w-5 h-5" />
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="w-32 h-32 rounded-2xl bg-gradient-to-br from-builderSync-accent/20 to-builderSync-hover/20 border-2 border-builderSync-accent/30 flex items-center justify-center text-3xl font-bold text-builderSync-accent">
                      {getInitials()}
                    </div>
                  )}
                </div>

                {/* Upload area */}
                <div className="flex-1 w-full">
                  <div
                    className={`relative border-2 border-dashed rounded-xl p-8 transition-all duration-300 ${
                      isDragging
                        ? "border-builderSync-accent bg-builderSync-accent/10"
                        : "border-builderSync-border hover:border-builderSync-accent/50 hover:bg-builderSync-border/30"
                    }`}
                    onDragEnter={handleDragEnter}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleFileChange}
                      className="hidden"
                      id="company-logo-upload"
                    />
                    <label
                      htmlFor="company-logo-upload"
                      className="cursor-pointer flex flex-col items-center gap-3"
                    >
                      <div className="w-16 h-16 rounded-full bg-builderSync-accent/10 flex items-center justify-center">
                        <PhotoIcon className="w-8 h-8 text-builderSync-accent" />
                      </div>
                      <div className="text-center">
                        <p className="text-builderSync-text font-semibold mb-1">
                          {isDragging
                            ? "Drop your image here"
                            : "Click to upload or drag and drop"}
                        </p>
                        <p className="text-sm text-builderSync-text/60">
                          JPEG, PNG or WebP (max 5MB)
                        </p>
                      </div>
                    </label>

                    {/* Upload progress */}
                    {uploadProgress > 0 && uploadProgress < 100 && (
                      <div className="mt-4">
                        <div className="flex items-center justify-between text-xs text-builderSync-text/60 mb-1">
                          <span>Uploading...</span>
                          <span>{uploadProgress}%</span>
                        </div>
                        <div className="w-full h-1.5 bg-builderSync-border rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-builderSync-accent to-builderSync-hover transition-all duration-300"
                            style={{ width: `${uploadProgress}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {errors.image && touched.image && (
                    <p className="text-red-400 text-sm mt-2 flex items-center gap-2">
                      <XCircleIcon className="w-4 h-4" />
                      {errors.image}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Company Information */}
            <div className="bg-builderSync-card rounded-2xl border border-builderSync-border p-6 md:p-8 space-y-6 animate-slide-in [animation-delay:100ms]">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <BuildingOfficeIcon className="w-6 h-6 text-builderSync-accent" />
                Company Information
              </h2>

              <div className="grid md:grid-cols-2 gap-6">
                {/* Company Name */}
                <div className="md:col-span-2">
                  <label
                    htmlFor="name"
                    className="block text-sm font-bold text-builderSync-text mb-2"
                  >
                    Company Name *
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      className={`w-full px-4 py-3.5 bg-builderSync-dark border-2 rounded-xl text-builderSync-text transition-all duration-300 focus:outline-none ${
                        errors.name && touched.name
                          ? "border-red-500 focus:border-red-500"
                          : "border-builderSync-border focus:border-builderSync-accent focus:shadow-lg focus:shadow-builderSync-accent/20"
                      }`}
                      placeholder="Enter company name"
                    />
                    {formData.name && !errors.name && touched.name && (
                      <CheckCircleIcon className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-green-500" />
                    )}
                  </div>
                  {errors.name && touched.name && (
                    <p className="text-red-400 text-sm mt-2 flex items-center gap-2">
                      <XCircleIcon className="w-4 h-4" />
                      {errors.name}
                    </p>
                  )}
                </div>

                {/* Company Email */}
                <div className="md:col-span-2">
                  <label
                    htmlFor="email"
                    className="block text-sm font-bold text-builderSync-text mb-2"
                  >
                    Company Email *
                  </label>
                  <div className="relative">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-builderSync-text/50">
                      <EnvelopeIcon className="w-5 h-5" />
                    </div>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      className={`w-full pl-12 pr-4 py-3.5 bg-builderSync-dark border-2 rounded-xl text-builderSync-text transition-all duration-300 focus:outline-none ${
                        errors.email && touched.email
                          ? "border-red-500 focus:border-red-500"
                          : "border-builderSync-border focus:border-builderSync-accent focus:shadow-lg focus:shadow-builderSync-accent/20"
                      }`}
                      placeholder="company@example.com"
                    />
                    {formData.email && !errors.email && touched.email && (
                      <CheckCircleIcon className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-green-500" />
                    )}
                  </div>
                  {errors.email && touched.email && (
                    <p className="text-red-400 text-sm mt-2 flex items-center gap-2">
                      <XCircleIcon className="w-4 h-4" />
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Address Information */}
            <div className="bg-builderSync-card rounded-2xl border border-builderSync-border p-6 md:p-8 space-y-6 animate-slide-in [animation-delay:200ms]">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <MapPinIcon className="w-6 h-6 text-builderSync-accent" />
                Address Details
              </h2>

              <div className="grid md:grid-cols-2 gap-6">
                {/* Street Address */}
                <div className="md:col-span-2">
                  <label
                    htmlFor="street_address"
                    className="block text-sm font-bold text-builderSync-text mb-2"
                  >
                    Street Address *
                  </label>
                  <input
                    type="text"
                    id="street_address"
                    name="street_address"
                    value={formData.street_address}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    className={`w-full px-4 py-3.5 bg-builderSync-dark border-2 rounded-xl text-builderSync-text transition-all duration-300 focus:outline-none ${
                      errors.street_address && touched.street_address
                        ? "border-red-500 focus:border-red-500"
                        : "border-builderSync-border focus:border-builderSync-accent focus:shadow-lg focus:shadow-builderSync-accent/20"
                    }`}
                    placeholder="123 Main Street"
                  />
                  {errors.street_address && touched.street_address && (
                    <p className="text-red-400 text-sm mt-2 flex items-center gap-2">
                      <XCircleIcon className="w-4 h-4" />
                      {errors.street_address}
                    </p>
                  )}
                </div>

                {/* City */}
                <div>
                  <label
                    htmlFor="city"
                    className="block text-sm font-bold text-builderSync-text mb-2"
                  >
                    City *
                  </label>
                  <input
                    type="text"
                    id="city"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    className={`w-full px-4 py-3.5 bg-builderSync-dark border-2 rounded-xl text-builderSync-text transition-all duration-300 focus:outline-none ${
                      errors.city && touched.city
                        ? "border-red-500 focus:border-red-500"
                        : "border-builderSync-border focus:border-builderSync-accent focus:shadow-lg focus:shadow-builderSync-accent/20"
                    }`}
                    placeholder="San Francisco"
                  />
                  {errors.city && touched.city && (
                    <p className="text-red-400 text-sm mt-2 flex items-center gap-2">
                      <XCircleIcon className="w-4 h-4" />
                      {errors.city}
                    </p>
                  )}
                </div>

                {/* State */}
                <div>
                  <label
                    htmlFor="state"
                    className="block text-sm font-bold text-builderSync-text mb-2"
                  >
                    State *
                  </label>
                  <input
                    type="text"
                    id="state"
                    name="state"
                    value={formData.state}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    className={`w-full px-4 py-3.5 bg-builderSync-dark border-2 rounded-xl text-builderSync-text transition-all duration-300 focus:outline-none ${
                      errors.state && touched.state
                        ? "border-red-500 focus:border-red-500"
                        : "border-builderSync-border focus:border-builderSync-accent focus:shadow-lg focus:shadow-builderSync-accent/20"
                    }`}
                    placeholder="California"
                  />
                  {errors.state && touched.state && (
                    <p className="text-red-400 text-sm mt-2 flex items-center gap-2">
                      <XCircleIcon className="w-4 h-4" />
                      {errors.state}
                    </p>
                  )}
                </div>

                {/* Country */}
                <div>
                  <label
                    htmlFor="country"
                    className="block text-sm font-bold text-builderSync-text mb-2"
                  >
                    Country *
                  </label>
                  <input
                    type="text"
                    id="country"
                    name="country"
                    value={formData.country}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    className={`w-full px-4 py-3.5 bg-builderSync-dark border-2 rounded-xl text-builderSync-text transition-all duration-300 focus:outline-none ${
                      errors.country && touched.country
                        ? "border-red-500 focus:border-red-500"
                        : "border-builderSync-border focus:border-builderSync-accent focus:shadow-lg focus:shadow-builderSync-accent/20"
                    }`}
                    placeholder="United States"
                  />
                  {errors.country && touched.country && (
                    <p className="text-red-400 text-sm mt-2 flex items-center gap-2">
                      <XCircleIcon className="w-4 h-4" />
                      {errors.country}
                    </p>
                  )}
                </div>

                {/* Pin Code */}
                <div>
                  <label
                    htmlFor="pin_code"
                    className="block text-sm font-bold text-builderSync-text mb-2"
                  >
                    Pin Code *
                  </label>
                  <input
                    type="text"
                    id="pin_code"
                    name="pin_code"
                    value={formData.pin_code}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    className={`w-full px-4 py-3.5 bg-builderSync-dark border-2 rounded-xl text-builderSync-text transition-all duration-300 focus:outline-none ${
                      errors.pin_code && touched.pin_code
                        ? "border-red-500 focus:border-red-500"
                        : "border-builderSync-border focus:border-builderSync-accent focus:shadow-lg focus:shadow-builderSync-accent/20"
                    }`}
                    placeholder="94102"
                    maxLength={10}
                  />
                  {errors.pin_code && touched.pin_code && (
                    <p className="text-red-400 text-sm mt-2 flex items-center gap-2">
                      <XCircleIcon className="w-4 h-4" />
                      {errors.pin_code}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Submit Error */}
            {errors.submit && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 flex items-start gap-3 animate-fade-in">
                <XCircleIcon className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                <p className="text-red-400 text-sm font-medium">
                  {errors.submit}
                </p>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-end animate-slide-in [animation-delay:300ms]">
              <button
                type="button"
                onClick={() => navigate("/projects")}
                disabled={isSubmitting}
                className="px-8 py-3.5 bg-builderSync-card text-builderSync-text border-2 border-builderSync-border rounded-xl font-bold hover:border-builderSync-accent hover:text-builderSync-accent transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="relative group px-8 py-3.5 bg-gradient-to-r from-builderSync-accent to-builderSync-hover text-builderSync-dark rounded-xl font-bold overflow-hidden transition-all duration-300 hover:shadow-2xl hover:shadow-builderSync-accent/50 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
              >
                <span className="relative z-10 flex items-center justify-center gap-2">
                  {isSubmitting ? (
                    <>
                      <svg
                        className="animate-spin h-5 w-5"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                      </svg>
                      {uploadProgress > 0 && uploadProgress < 100
                        ? `Uploading... ${uploadProgress}%`
                        : "Saving..."}
                    </>
                  ) : (
                    <>
                      {company ? "Update Company" : "Create Company"}
                      <svg
                        className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-200"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2.5}
                          d="M13 7l5 5m0 0l-5 5m5-5H6"
                        />
                      </svg>
                    </>
                  )}
                </span>
                <div className="absolute inset-0 bg-gradient-to-r from-builderSync-hover to-builderSync-accent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </button>
            </div>
          </form>

          {/* Help Text */}
          <div className="mt-8 p-6 bg-builderSync-accent/5 border border-builderSync-accent/20 rounded-xl animate-slide-in [animation-delay:400ms]">
            <div className="flex items-start gap-3">
              <svg
                className="w-5 h-5 text-builderSync-accent flex-shrink-0 mt-0.5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <div className="flex-1">
                <h3 className="text-sm font-bold text-builderSync-text mb-1">
                  Need Help?
                </h3>
                <p className="text-sm text-builderSync-text/70">
                  Your company information is used across all projects and helps
                  team members identify your organization. Make sure all details
                  are accurate and up-to-date.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Company;
