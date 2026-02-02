// src/components/ProjectModal/ProjectModal.jsx
import { useState, useEffect, useRef } from "react";
import toast from "react-hot-toast";
import { uploadFile, createFloors } from "../../utils/api";
import { supabase } from "../../utils/supabaseClient";
import {
  XMarkIcon,
  CloudArrowUpIcon,
  CheckCircleIcon,
  DocumentIcon,
  CubeIcon,
  TrashIcon,
  BuildingOfficeIcon,
} from "@heroicons/react/24/outline";

const ProjectModal = ({ onSubmit, onClose, project }) => {
  const isEditing = !!project;
  const [formData, setFormData] = useState({
    name: "",
    street: "",
    city: "",
    state: "",
    country: "",
    zip_code: "",
    category: "CNST",
    floors: "",
    model3D: null,
    model_metadata: { hotspots: [] },
    floorPlans: [],
  });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fileName, setFileName] = useState("");
  const [floorPlanNames, setFloorPlanNames] = useState([]);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isDirty, setIsDirty] = useState(false);
  const [csrfToken, setCsrfToken] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const [step, setStep] = useState(1); // Multi-step form
  const initialFocusRef = useRef(null);
  const modalRef = useRef(null);
  const originalFloorsRef = useRef(null);
  const originalFloorPlansRef = useRef([]);

  const MAX_FILE_SIZE = 50 * 1024 * 1024;
  const ALLOWED_FLOOR_PLAN_TYPES = [
    "image/png",
    "image/jpeg",
    "image/jpg",
    "application/pdf",
  ];

  // Fetch CSRF token
  useEffect(() => {
    if (process.env.NODE_ENV === "production") {
      fetch(`${process.env.REACT_APP_API_URL}/api/csrf-token`, {
        credentials: "include",
      })
        .then((res) => res.json())
        .then((data) => setCsrfToken(data.csrfToken))
        .catch((err) => console.error("Failed to fetch CSRF token:", err));
    }
  }, []);

  // Initialize form data for editing
  useEffect(() => {
    if (isEditing && project) {
      const floorsCount = project.floors ? project.floors.toString() : "";
      setFormData({
        name: project.name || "",
        street: project.street || "",
        city: project.city || "",
        state: project.state || "",
        country: project.country || "",
        zip_code: project.zip_code || "",
        category: project.category || "CNST",
        floors: floorsCount,
        model3D: null,
        model_metadata: project.model_metadata || { hotspots: [] },
        floorPlans: [],
      });
      originalFloorsRef.current = floorsCount;
      originalFloorPlansRef.current = [];
      if (project.model3durl) {
        const urlParts = project.model3durl.split("/");
        setFileName(urlParts[urlParts.length - 1]);
      }
    }
    setTimeout(() => {
      initialFocusRef.current?.focus();
    }, 100);
  }, [isEditing, project]);

  // Reset floors when category changes
  useEffect(() => {
    if (formData.category !== "CNST") {
      setFormData((prevData) => ({
        ...prevData,
        floors: "",
        model3D: null,
        model_metadata: { hotspots: [] },
        floorPlans: [],
      }));
      setFileName("");
      setFloorPlanNames([]);
      originalFloorsRef.current = "";
      originalFloorPlansRef.current = [];
    }
  }, [formData.category]);

  // Adjust floor plans array when floors number changes
  useEffect(() => {
    const numFloors = parseInt(formData.floors) || 0;
    setFormData((prev) => ({
      ...prev,
      floorPlans: prev.floorPlans.slice(0, numFloors),
    }));
    setFloorPlanNames((prev) => prev.slice(0, numFloors));
  }, [formData.floors]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        handleCloseWithConfirmation();
      }
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter" && !isSubmitting) {
        handleSubmit(e);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isDirty, isSubmitting]);

  // Validation
  const validateField = (name, value) => {
    switch (name) {
      case "name":
        return !value.trim() ? "Project name is required" : "";
      case "city":
        return !value.trim() ? "City is required" : "";
      case "country":
        return !value.trim() ? "Country is required" : "";
      case "floors":
        if (formData.category === "CNST" && value) {
          const num = parseInt(value);
          return isNaN(num) || num < 1
            ? "Number of floors must be at least 1"
            : "";
        }
        return "";
      case "zip_code":
        if (value) {
          const country = formData.country.toLowerCase();
          if (country === "us" && !/^\d{5}(-\d{4})?$/.test(value)) {
            return "Invalid US zip code format (e.g., 12345 or 12345-6789)";
          } else if (
            country === "ca" &&
            !/^[A-Za-z]\d[A-Za-z]\s?\d[A-Za-z]\d$/.test(value)
          ) {
            return "Invalid Canadian postal code format (e.g., A1B 2C3)";
          }
        }
        return "";
      default:
        return "";
    }
  };

  const validate = () => {
    const newErrors = {};
    Object.keys(formData).forEach((key) => {
      if (!["model3D", "floorPlans", "model_metadata"].includes(key)) {
        const error = validateField(key, formData[key]);
        if (error) newErrors[key] = error;
      }
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setIsDirty(true);

    // Real-time validation
    if (touched[name]) {
      const error = validateField(name, value);
      setErrors((prev) => ({ ...prev, [name]: error }));
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    const error = validateField(name, value);
    setErrors((prev) => ({ ...prev, [name]: error }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.name.toLowerCase().endsWith(".glb")) {
        toast.error("Please upload a valid .glb file");
        return;
      }
      if (file.size > MAX_FILE_SIZE) {
        toast.error(`File size exceeds ${MAX_FILE_SIZE / (1024 * 1024)} MB limit`);
        return;
      }
      if (
        isEditing &&
        fileName &&
        !window.confirm("This will replace the existing 3D model. Continue?")
      ) {
        return;
      }
      setFormData((prev) => ({ ...prev, model3D: file }));
      setFileName(file.name);
      setIsDirty(true);
      toast.success("3D model selected successfully");
    }
  };

  const handleFloorPlanChange = (e, index) => {
    const file = e.target.files[0];
    if (file) {
      if (!ALLOWED_FLOOR_PLAN_TYPES.includes(file.type)) {
        toast.error("Please upload a PNG, JPEG, JPG, or PDF file");
        return;
      }
      if (file.size > MAX_FILE_SIZE) {
        toast.error(`File size exceeds ${MAX_FILE_SIZE / (1024 * 1024)} MB limit`);
        return;
      }
      setFormData((prev) => {
        const newFloorPlans = [...prev.floorPlans];
        newFloorPlans[index] = file;
        return { ...prev, floorPlans: newFloorPlans };
      });
      setFloorPlanNames((prev) => {
        const newNames = [...prev];
        newNames[index] = file.name;
        return newNames;
      });
      setIsDirty(true);
      toast.success(`Floor ${index + 1} plan added`);
    }
  };

  const handleRemoveFloorPlan = (index) => {
    setFormData((prev) => {
      const newFloorPlans = [...prev.floorPlans];
      newFloorPlans[index] = null;
      return { ...prev, floorPlans: newFloorPlans };
    });
    setFloorPlanNames((prev) => {
      const newNames = [...prev];
      newNames[index] = "";
      return newNames;
    });
    setIsDirty(true);
    toast.success("Floor plan removed");
  };

  const handleRemoveModel = async () => {
    if (window.confirm("Are you sure you want to remove the 3D model?")) {
      setFormData((prev) => ({ ...prev, model3D: null }));
      setFileName("");
      setIsDirty(true);
      if (isEditing && project.model3durl) {
        const fileName = project.model3durl.split("/").pop();
        const { error } = await supabase.storage
          .from("project-3d-models")
          .remove([`models/${fileName}`]);
        if (error) {
          toast.error("Failed to remove 3D model: " + error.message);
        } else {
          toast.success("3D model removed");
        }
      }
    }
  };

  const handleCloseWithConfirmation = () => {
    if (isDirty && !window.confirm("You have unsaved changes. Are you sure you want to close?")) {
      return;
    }
    onClose();
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e, index = null) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const file = e.dataTransfer.files[0];
    if (!file) return;

    if (index !== null) {
      // Floor plan drop
      handleFloorPlanChange({ target: { files: [file] } }, index);
    } else {
      // 3D model drop
      handleFileChange({ target: { files: [file] } });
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

    if (!validate()) {
      toast.error("Please fix all errors before submitting");
      return;
    }

    setIsSubmitting(true);
    const loadingToast = toast.loading(
      isEditing ? "Updating project..." : "Creating project..."
    );

    try {
      let model3DUrl = isEditing ? project.model3durl : null;

      // Upload 3D model
      if (formData.model3D) {
        setUploadProgress(0);
        const { data: user, error: userError } = await supabase.auth.getUser();
        if (userError || !user.user) throw new Error("No authenticated user found");

        const sanitizedFileName = formData.model3D.name.replace(/\s+/g, "_");
        const path = `models/${Date.now()}_${sanitizedFileName}`;
        const headers =
          process.env.NODE_ENV === "production" && csrfToken
            ? { "X-CSRF-Token": csrfToken }
            : {};

        model3DUrl = await uploadFile(
          "project-3d-models",
          formData.model3D,
          path,
          [],
          (progress) => setUploadProgress(progress),
          headers
        );

        // Remove old model if editing
        if (isEditing && project.model3durl) {
          const oldFileName = project.model3durl.split("/").pop();
          await supabase.storage
            .from("project-3d-models")
            .remove([`models/${oldFileName}`]);
        }
      } else if (!formData.model3D && !fileName) {
        model3DUrl = null;
      }

      // Upload floor plans
      const floorPlanUrls = [];
      for (let i = 0; i < formData.floorPlans.length; i++) {
        const file = formData.floorPlans[i];
        if (file) {
          const sanitizedFileName = file.name.replace(/\s+/g, "_");
          const path = `floor-plans/project-${Date.now()}/floor-${i + 1}_${sanitizedFileName}`;
          const url = await uploadFile(
            "floor-plans",
            file,
            path,
            ALLOWED_FLOOR_PLAN_TYPES,
            (progress) => setUploadProgress(progress)
          );
          floorPlanUrls[i] = url;
        } else {
          floorPlanUrls[i] = null;
        }
      }

      // Prepare project data
      const projectData = {
        name: formData.name.trim(),
        street: formData.street.trim(),
        city: formData.city.trim(),
        state: formData.state.trim(),
        country: formData.country.trim(),
        zip_code: formData.zip_code.trim(),
        category: formData.category,
        floors: formData.floors ? parseInt(formData.floors) : null,
        model3durl: model3DUrl,
        model_metadata: formData.model_metadata,
      };

      const createdProject = await onSubmit(projectData);

      // Create floors
      if (formData.category === "CNST" && formData.floors) {
        if (!createdProject || !createdProject.id) {
          throw new Error("Failed to retrieve created project ID");
        }

        const numFloors = parseInt(formData.floors);
        const originalFloors = parseInt(originalFloorsRef.current) || 0;
        const hasFloorPlansChanged = formData.floorPlans.some(
          (plan, i) => plan !== originalFloorPlansRef.current[i]
        );

        if (
          !isEditing ||
          numFloors !== originalFloors ||
          hasFloorPlansChanged ||
          formData.model3D
        ) {
          const floors = Array.from({ length: numFloors }, (_, i) => ({
            number: i + 1,
            name: `Floor ${i + 1}`,
            status: "under_construction",
            contractor: "TBD",
            completion_date: "TBD",
            layout_url: floorPlanUrls[i] || null,
            change_history: [],
          }));
          await createFloors(createdProject.id, floors);
        }
      }

      setIsDirty(false);
      toast.dismiss(loadingToast);
      toast.success(
        isEditing ? "Project updated successfully! 🎉" : "Project created successfully! 🎉",
        { duration: 3000 }
      );
      onClose();
    } catch (err) {
      console.error("Project submission error:", err);
      toast.dismiss(loadingToast);
      toast.error(
        `Failed to ${isEditing ? "update" : "create"} project: ${err.message}`
      );
      setErrors({ submit: err.message });
    } finally {
      setIsSubmitting(false);
      setUploadProgress(0);
    }
  };

  // Calculate form progress
  const getFormProgress = () => {
    const requiredFields = ["name", "city", "country"];
    const filledFields = requiredFields.filter((field) => formData[field].trim()).length;
    return Math.round((filledFields / requiredFields.length) * 100);
  };

  return (
    <div
      className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in"
      role="dialog"
      aria-labelledby="modal-title"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          handleCloseWithConfirmation();
        }
      }}
    >
      <div
        ref={modalRef}
        className="bg-gradient-to-br from-builderSync-card to-builderSync-dark w-full max-w-4xl rounded-2xl border border-builderSync-border shadow-2xl max-h-[90vh] overflow-hidden animate-slide-in flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 md:p-8 border-b border-builderSync-border flex-shrink-0">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-builderSync-accent to-builderSync-hover flex items-center justify-center">
                <BuildingOfficeIcon className="w-7 h-7 text-builderSync-dark" />
              </div>
              <h2
                id="modal-title"
                className="text-3xl font-black text-builderSync-text"
              >
                {isEditing ? "Edit Project" : "New Project"}
              </h2>
            </div>
            <p className="text-sm text-builderSync-text/60 ml-15">
              {isEditing ? "Update project details" : "Fill in the details to create a new project"}
            </p>
          </div>

          <button
            onClick={handleCloseWithConfirmation}
            className="w-10 h-10 rounded-lg bg-builderSync-dark hover:bg-red-500/20 border border-builderSync-border hover:border-red-500 flex items-center justify-center text-builderSync-text/70 hover:text-red-400 transition-all duration-300"
            aria-label="Close modal"
          >
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>

        {/* Progress Bar */}
        {!isEditing && (
          <div className="px-6 md:px-8 pt-4">
            <div className="flex items-center justify-between text-xs text-builderSync-text/60 mb-2">
              <span>Form Progress</span>
              <span className="font-bold">{getFormProgress()}%</span>
            </div>
            <div className="w-full h-2 bg-builderSync-border rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-builderSync-accent to-builderSync-hover transition-all duration-500"
                style={{ width: `${getFormProgress()}%` }}
              />
            </div>
          </div>
        )}

        {/* Form Content - Scrollable */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8 scrollbar-thin scrollbar-thumb-builderSync-accent scrollbar-track-transparent">
          <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Basic Information */}
            <div className="space-y-6">
              <h3 className="text-xl font-bold text-builderSync-accent flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-builderSync-accent flex items-center justify-center text-builderSync-dark text-xs font-bold">
                  1
                </div>
                Basic Information
              </h3>

              {/* Project Name */}
              <div>
                <label
                  htmlFor="name"
                  className="block text-sm font-bold text-builderSync-text mb-2"
                >
                  Project Name *
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  ref={initialFocusRef}
                  value={formData.name}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={`w-full px-4 py-3.5 bg-builderSync-dark border-2 rounded-xl text-builderSync-text transition-all duration-300 focus:outline-none ${
                    errors.name && touched.name
                      ? "border-red-500"
                      : "border-builderSync-border focus:border-builderSync-accent focus:shadow-lg focus:shadow-builderSync-accent/20"
                  }`}
                  placeholder="Enter project name"
                  maxLength={100}
                />
                {formData.name && !errors.name && touched.name && (
                  <div className="absolute right-4 top-12 text-green-500">
                    <CheckCircleIcon className="w-5 h-5" />
                  </div>
                )}
                {errors.name && touched.name && (
                  <p className="text-red-400 text-sm mt-2 flex items-center gap-2">
                    <XMarkIcon className="w-4 h-4" />
                    {errors.name}
                  </p>
                )}
              </div>

              {/* Category */}
              <div>
                <label
                  htmlFor="category"
                  className="block text-sm font-bold text-builderSync-text mb-2"
                >
                  Project Category *
                </label>
                <select
                  id="category"
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className="w-full px-4 py-3.5 bg-builderSync-dark border-2 border-builderSync-border rounded-xl text-builderSync-text focus:outline-none focus:border-builderSync-accent transition-all duration-300"
                >
                  <option value="CNST">Construction</option>
                  <option value="GD">Goods</option>
                  <option value="SRV">Services</option>
                  <option value="SRVTGD">Services Related to Goods</option>
                </select>
              </div>
            </div>

            {/* Location Details */}
            <div className="space-y-6">
              <h3 className="text-xl font-bold text-builderSync-accent flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-builderSync-accent flex items-center justify-center text-builderSync-dark text-xs font-bold">
                  2
                </div>
                Location Details
              </h3>

              <div className="grid md:grid-cols-2 gap-6">
                {/* Street Address */}
                <div className="md:col-span-2">
                  <label
                    htmlFor="street"
                    className="block text-sm font-bold text-builderSync-text mb-2"
                  >
                    Street Address
                  </label>
                  <input
                    id="street"
                    name="street"
                    type="text"
                    value={formData.street}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    className="w-full px-4 py-3.5 bg-builderSync-dark border-2 border-builderSync-border rounded-xl text-builderSync-text focus:outline-none focus:border-builderSync-accent transition-all duration-300"
                    placeholder="123 Main Street"
                    maxLength={200}
                  />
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
                    id="city"
                    name="city"
                    type="text"
                    value={formData.city}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    className={`w-full px-4 py-3.5 bg-builderSync-dark border-2 rounded-xl text-builderSync-text transition-all duration-300 focus:outline-none ${
                      errors.city && touched.city
                        ? "border-red-500"
                        : "border-builderSync-border focus:border-builderSync-accent"
                    }`}
                    placeholder="San Francisco"
                    maxLength={100}
                  />
                  {errors.city && touched.city && (
                    <p className="text-red-400 text-sm mt-2">{errors.city}</p>
                  )}
                </div>

                {/* State */}
                <div>
                  <label
                    htmlFor="state"
                    className="block text-sm font-bold text-builderSync-text mb-2"
                  >
                    State/Province
                  </label>
                  <input
                    id="state"
                    name="state"
                    type="text"
                    value={formData.state}
                    onChange={handleChange}
                    className="w-full px-4 py-3.5 bg-builderSync-dark border-2 border-builderSync-border rounded-xl text-builderSync-text focus:outline-none focus:border-builderSync-accent transition-all duration-300"
                    placeholder="California"
                    maxLength={100}
                  />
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
                    id="country"
                    name="country"
                    type="text"
                    value={formData.country}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    className={`w-full px-4 py-3.5 bg-builderSync-dark border-2 rounded-xl text-builderSync-text transition-all duration-300 focus:outline-none ${
                      errors.country && touched.country
                        ? "border-red-500"
                        : "border-builderSync-border focus:border-builderSync-accent"
                    }`}
                    placeholder="United States"
                    maxLength={100}
                  />
                  {errors.country && touched.country && (
                    <p className="text-red-400 text-sm mt-2">{errors.country}</p>
                  )}
                </div>

                {/* Zip Code */}
                <div>
                  <label
                    htmlFor="zip_code"
                    className="block text-sm font-bold text-builderSync-text mb-2"
                  >
                    Zip/Postal Code
                  </label>
                  <input
                    id="zip_code"
                    name="zip_code"
                    type="text"
                    value={formData.zip_code}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    className={`w-full px-4 py-3.5 bg-builderSync-dark border-2 rounded-xl text-builderSync-text transition-all duration-300 focus:outline-none ${
                      errors.zip_code && touched.zip_code
                        ? "border-red-500"
                        : "border-builderSync-border focus:border-builderSync-accent"
                    }`}
                    placeholder="94102"
                    maxLength={20}
                  />
                  {errors.zip_code && touched.zip_code && (
                    <p className="text-red-400 text-sm mt-2">{errors.zip_code}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Construction Details */}
            {formData.category === "CNST" && (
              <>
                <div className="space-y-6">
                  <h3 className="text-xl font-bold text-builderSync-accent flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-builderSync-accent flex items-center justify-center text-builderSync-dark text-xs font-bold">
                      3
                    </div>
                    Construction Details
                  </h3>

                  {/* Number of Floors */}
                  <div>
                    <label
                      htmlFor="floors"
                      className="block text-sm font-bold text-builderSync-text mb-2"
                    >
                      Number of Floors
                    </label>
                    <input
                      id="floors"
                      name="floors"
                      type="number"
                      min="1"
                      value={formData.floors}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      className={`w-full px-4 py-3.5 bg-builderSync-dark border-2 rounded-xl text-builderSync-text transition-all duration-300 focus:outline-none ${
                        errors.floors && touched.floors
                          ? "border-red-500"
                          : "border-builderSync-border focus:border-builderSync-accent"
                      }`}
                      placeholder="Enter number of floors"
                    />
                    {errors.floors && touched.floors && (
                      <p className="text-red-400 text-sm mt-2">{errors.floors}</p>
                    )}
                  </div>

                  {/* 3D Model Upload */}
                  <div>
                    <label className="block text-sm font-bold text-builderSync-text mb-2">
                      3D Model (.glb) - Optional
                    </label>
                    <div
                      className={`relative border-2 border-dashed rounded-xl p-8 transition-all duration-300 ${
                        dragActive
                          ? "border-builderSync-accent bg-builderSync-accent/10"
                          : "border-builderSync-border hover:border-builderSync-accent/50"
                      }`}
                      onDragEnter={handleDrag}
                      onDragLeave={handleDrag}
                      onDragOver={handleDrag}
                      onDrop={handleDrop}
                    >
                      <input
                        type="file"
                        accept=".glb"
                        onChange={handleFileChange}
                        className="hidden"
                        id="model-3d"
                      />
                      
                      {fileName ? (
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-xl bg-builderSync-accent/10 flex items-center justify-center">
                              <CubeIcon className="w-7 h-7 text-builderSync-accent" />
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-builderSync-text">
                                {fileName}
                              </p>
                              <p className="text-xs text-builderSync-text/50">
                                3D Model ready
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={handleRemoveModel}
                            className="p-2 rounded-lg hover:bg-red-500/20 text-red-400 transition-colors duration-200"
                          >
                            <TrashIcon className="w-5 h-5" />
                          </button>
                        </div>
                      ) : (
                        <label
                          htmlFor="model-3d"
                          className="flex flex-col items-center cursor-pointer"
                        >
                          <CloudArrowUpIcon className="w-16 h-16 text-builderSync-accent mb-4" />
                          <span className="text-builderSync-text font-semibold mb-2">
                            Click to upload or drag & drop
                          </span>
                          <span className="text-sm text-builderSync-text/50">
                            .glb file (max 50MB)
                          </span>
                        </label>
                      )}
                    </div>

                    {/* Upload Progress */}
                    {uploadProgress > 0 && uploadProgress < 100 && (
                      <div className="mt-4">
                        <div className="flex items-center justify-between text-sm mb-2">
                          <span className="text-builderSync-text/70">
                            Uploading...
                          </span>
                          <span className="font-bold text-builderSync-accent">
                            {uploadProgress}%
                          </span>
                        </div>
                        <div className="w-full h-2 bg-builderSync-border rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-builderSync-accent to-builderSync-hover transition-all duration-300"
                            style={{ width: `${uploadProgress}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Floor Plans */}
                {formData.floors && parseInt(formData.floors) > 0 && (
                  <div className="space-y-6">
                    <h3 className="text-xl font-bold text-builderSync-accent flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-builderSync-accent flex items-center justify-center text-builderSync-dark text-xs font-bold">
                        4
                      </div>
                      Floor Plans (Optional)
                    </h3>

                    <div className="grid md:grid-cols-2 gap-4">
                      {Array.from({ length: parseInt(formData.floors) }).map(
                        (_, index) => (
                          <div
                            key={index}
                            className="bg-builderSync-dark/50 rounded-xl p-4 border border-builderSync-border"
                          >
                            <label className="block text-sm font-semibold text-builderSync-text mb-3">
                              Floor {index + 1}
                            </label>
                            
                            {floorPlanNames[index] ? (
                              <div className="flex items-center justify-between p-3 bg-builderSync-card rounded-lg">
                                <div className="flex items-center gap-2">
                                  <DocumentIcon className="w-5 h-5 text-builderSync-accent" />
                                  <span className="text-sm text-builderSync-text truncate max-w-[150px]">
                                    {floorPlanNames[index]}
                                  </span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handleRemoveFloorPlan(index)}
                                  className="p-1 hover:bg-red-500/20 rounded text-red-400"
                                >
                                  <TrashIcon className="w-4 h-4" />
                                </button>
                              </div>
                            ) : (
                              <div
                                className="border-2 border-dashed border-builderSync-border rounded-lg p-6 hover:border-builderSync-accent transition-colors duration-300 cursor-pointer"
                                onDragOver={(e) => e.preventDefault()}
                                onDrop={(e) => handleDrop(e, index)}
                              >
                                <input
                                  type="file"
                                  accept="image/png,image/jpeg,image/jpg,application/pdf"
                                  onChange={(e) => handleFloorPlanChange(e, index)}
                                  className="hidden"
                                  id={`floor-plan-${index}`}
                                />
                                <label
                                  htmlFor={`floor-plan-${index}`}
                                  className="flex flex-col items-center cursor-pointer"
                                >
                                  <CloudArrowUpIcon className="w-10 h-10 text-builderSync-text/50 mb-2" />
                                  <span className="text-xs text-builderSync-text/50 text-center">
                                    Click or drag file
                                  </span>
                                </label>
                              </div>
                            )}
                          </div>
                        )
                      )}
                    </div>

                    <p className="text-sm text-builderSync-text/50 flex items-start gap-2">
                      <svg
                        className="w-4 h-4 mt-0.5 flex-shrink-0"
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
                      Floor plans can be uploaded now or added later from the project details page.
                    </p>
                  </div>
                )}
              </>
            )}

            {/* Submit Error */}
            {errors.submit && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 flex items-start gap-3">
                <XMarkIcon className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                <p className="text-red-400 text-sm">{errors.submit}</p>
              </div>
            )}
          </form>
        </div>

        {/* Footer - Fixed */}
        <div className="flex items-center justify-between gap-4 p-6 md:p-8 border-t border-builderSync-border bg-builderSync-card/50 flex-shrink-0">
          <div className="text-sm text-builderSync-text/60">
            {isDirty && (
              <span className="flex items-center gap-2">
                <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse"></div>
                Unsaved changes
              </span>
            )}
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={handleCloseWithConfirmation}
              disabled={isSubmitting}
              className="px-6 py-3 bg-builderSync-dark text-builderSync-text border-2 border-builderSync-border rounded-xl font-semibold hover:border-builderSync-accent hover:text-builderSync-accent transition-all duration-300 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="relative px-8 py-3 bg-gradient-to-r from-builderSync-accent to-builderSync-hover text-builderSync-dark rounded-xl font-bold overflow-hidden transition-all duration-300 hover:shadow-lg hover:shadow-builderSync-accent/50 hover:scale-105 disabled:opacity-50 disabled:hover:scale-100 flex items-center gap-2"
            >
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
                  {isEditing ? "Updating..." : "Creating..."}
                </>
              ) : (
                <>
                  {isEditing ? "Save Changes" : "Create Project"}
                  <svg
                    className="w-5 h-5"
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
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectModal;