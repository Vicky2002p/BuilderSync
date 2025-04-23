import { useState, useEffect, useRef } from "react";
import toast from "react-hot-toast";
import { uploadFile, createFloors } from "../../utils/api";
import { supabase } from "../../utils/supabaseClient";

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
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fileName, setFileName] = useState("");
  const [floorPlanNames, setFloorPlanNames] = useState([]);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isDirty, setIsDirty] = useState(false);
  const [csrfToken, setCsrfToken] = useState("");
  const initialFocusRef = useRef(null);
  const modalRef = useRef(null);
  const originalFloorsRef = useRef(null); // Store original floors count
  const originalFloorPlansRef = useRef([]); // Store original floor plan names

  const MAX_FILE_SIZE = 50 * 1024 * 1024;
  const ALLOWED_FLOOR_PLAN_TYPES = [
    "image/png",
    "image/jpeg",
    "image/jpg",
    "application/pdf",
  ];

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
      originalFloorsRef.current = floorsCount; // Store original floors count
      originalFloorPlansRef.current = []; // Reset floor plans (populate if needed)
      if (project.model3durl) {
        const urlParts = project.model3durl.split("/");
        setFileName(urlParts[urlParts.length - 1]);
      }
    }
    setTimeout(() => {
      if (initialFocusRef.current) {
        initialFocusRef.current.focus();
      }
    }, 100);
  }, [isEditing, project]);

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

  useEffect(() => {
    const numFloors = parseInt(formData.floors) || 0;
    setFormData((prev) => ({
      ...prev,
      floorPlans: prev.floorPlans.slice(0, numFloors),
    }));
    setFloorPlanNames((prev) => prev.slice(0, numFloors));
  }, [formData.floors]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        handleCloseWithConfirmation();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isDirty]);

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = "Project name is required.";
    if (!formData.city.trim()) newErrors.city = "City is required.";
    if (!formData.country.trim()) newErrors.country = "Country is required.";
    if (
      formData.category === "CNST" &&
      formData.floors &&
      (parseInt(formData.floors) < 1 || isNaN(parseInt(formData.floors)))
    ) {
      newErrors.floors = "Number of floors must be at least 1.";
    }
    if (formData.zip_code) {
      if (
        formData.country.toLowerCase() === "us" &&
        !/^\d{5}(-\d{4})?$/.test(formData.zip_code)
      ) {
        newErrors.zip_code =
          "Invalid US zip code format (e.g., 12345 or 12345-6789).";
      } else if (
        formData.country.toLowerCase() === "ca" &&
        !/^[A-Za-z]\d[A-Za-z]\s?\d[A-Za-z]\d$/.test(formData.zip_code)
      ) {
        newErrors.zip_code =
          "Invalid Canadian postal code format (e.g., A1B 2C3).";
      }
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setIsDirty(true);
    if (errors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.name.toLowerCase().endsWith(".glb")) {
        toast.error("Please upload a valid .glb file.");
        return;
      }
      if (file.size > MAX_FILE_SIZE) {
        toast.error(
          `File size exceeds ${MAX_FILE_SIZE / (1024 * 1024)} MB limit.`
        );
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
    }
  };

  const handleFloorPlanChange = (e, index) => {
    const file = e.target.files[0];
    if (file) {
      if (!ALLOWED_FLOOR_PLAN_TYPES.includes(file.type)) {
        toast.error("Please upload a PNG, JPEG, JPG, or PDF file.");
        return;
      }
      if (file.size > MAX_FILE_SIZE) {
        toast.error(
          `File size exceeds ${MAX_FILE_SIZE / (1024 * 1024)} MB limit.`
        );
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
          toast.success("3D model removed.");
        }
      }
    }
  };

  const handleCloseWithConfirmation = () => {
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) {
      toast.error("Please fix the errors in the form");
      return;
    }
    setIsSubmitting(true);
    try {
      let model3DUrl = isEditing ? project.model3durl : null;
      if (formData.model3D) {
        setUploadProgress(0);
        const { data: user, error: userError } = await supabase.auth.getUser();
        if (userError || !user.user)
          throw new Error("No authenticated user found");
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
        if (isEditing && project.model3durl) {
          const oldFileName = project.model3durl.split("/").pop();
          await supabase.storage
            .from("project-3d-models")
            .remove([`models/${oldFileName}`]);
        }
      } else if (!formData.model3D && !fileName) {
        model3DUrl = null;
      }

      const floorPlanUrls = [];
      for (let i = 0; i < formData.floorPlans.length; i++) {
        const file = formData.floorPlans[i];
        if (file) {
          const sanitizedFileName = file.name.replace(/\s+/g, "_");
          const path = `floor-plans/project-${Date.now()}/floor-${
            i + 1
          }_${sanitizedFileName}`;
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

      // Check if createdProject is valid before creating floors
      if (formData.category === "CNST" && formData.floors) {
        if (!createdProject || !createdProject.id) {
          throw new Error("Failed to retrieve created project ID");
        }
        const numFloors = parseInt(formData.floors);
        const originalFloors = parseInt(originalFloorsRef.current) || 0;
        const hasFloorPlansChanged = formData.floorPlans.some(
          (plan, i) => plan !== originalFloorPlansRef.current[i]
        );

        // Only create floors if the number of floors or floor plans have changed
        if (
          isEditing &&
          numFloors === originalFloors &&
          !hasFloorPlansChanged &&
          !formData.model3D // Skip if only project metadata changed
        ) {
          console.log(
            "No changes to floors or floor plans, skipping createFloors"
          );
        } else {
          const floors = Array.from({ length: numFloors }, (_, i) => ({
            number: i + 1, // Add required number field
            name: `Floor ${i + 1}`,
            status: "under_construction",
            contractor: "TBD",
            completion_date: "TBD",
            layout_url: floorPlanUrls[i] || null,
            change_history: [],
          }));
          console.log("Creating floors:", floors);
          await createFloors(createdProject.id, floors);
        }
      }

      setIsDirty(false);
      toast.success(
        isEditing
          ? "Project updated successfully!"
          : "Project created successfully!"
      );
      onClose(); // Close modal on success
    } catch (err) {
      console.error(
        `${isEditing ? "Project update" : "Project creation"} error:`,
        {
          message: err.message,
          details: err.details,
          status: err.status,
          code: err.code,
        }
      );
      setErrors({
        submit: `Failed to ${isEditing ? "update" : "create"} project: ${
          err.message
        }`,
      });
      toast.error(
        `Failed to ${isEditing ? "update" : "create"} project: ${err.message}`
      );
    } finally {
      setIsSubmitting(false);
      setUploadProgress(0);
    }
  };

  // Rest of the component (form UI) remains unchanged
  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-40 animate-fade-in"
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
        className="bg-builderSync-card w-full max-w-[95vw] sm:max-w-md md:max-w-lg p-6 sm:p-8 rounded-xl border border-builderSync-border shadow-lg max-h-[90vh] overflow-y-auto scrollbar-thin scrollbar-track-[#2A2A2A] scrollbar-thumb-builderSync-accent"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative mb-4">
          <h2
            id="modal-title"
            className="text-3xl font-bold text-builderSync-text relative inline-block"
          >
            {isEditing ? "Edit Project" : "Create New Project"}
          </h2>
          <button
            onClick={handleCloseWithConfirmation}
            className="absolute top-0 right-0 text-builderSync-accent hover:text-builderSync-text transition"
            aria-label="Close modal"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <div className="animate-fade-in-up" style={{ animationDelay: "0ms" }}>
            <label
              htmlFor="name"
              className="block text-sm font-semibold text-builderSync-accent mb-2 pointer-events-none"
            >
              Project Name
            </label>
            <input
              id="name"
              name="name"
              type="text"
              ref={initialFocusRef}
              value={formData.name}
              onChange={handleChange}
              className="w-full p-3 bg-[#252525] border border-[#4A4A4A] text-builderSync-text rounded-md shadow-sm focus:outline-none focus:border-builderSync-accent transition duration-200 text-sm sm:text-base"
              placeholder="Enter project name"
              aria-invalid={!!errors.name}
              aria-describedby={errors.name ? "name-error" : undefined}
              maxLength={100}
            />
            {errors.name && (
              <p
                id="name-error"
                className="text-red-400 text-sm mt-1 opacity-0 animate-[fade-in_300ms_forwards]"
              >
                {errors.name}
              </p>
            )}
          </div>
          <div
            className="animate-fade-in-up"
            style={{ animationDelay: "100ms" }}
          >
            <label
              htmlFor="street"
              className="block text-sm font-semibold text-builderSync-accent mb-2 pointer-events-none"
            >
              Street Address
            </label>
            <input
              id="street"
              name="street"
              type="text"
              value={formData.street}
              onChange={handleChange}
              className="w-full p-3 bg-[#252525] border border-[#4A4A4A] text-builderSync-text rounded-md shadow-sm focus:outline-none focus:border-builderSync-accent transition duration-200 text-sm sm:text-base"
              placeholder="Enter street address"
              aria-invalid={!!errors.street}
              aria-describedby={errors.street ? "street-error" : undefined}
              maxLength={200}
            />
            {errors.street && (
              <p
                id="street-error"
                className="text-red-400 text-sm mt-1 opacity-0 animate-[fade-in_300ms_forwards]"
              >
                {errors.street}
              </p>
            )}
          </div>
          <div
            className="animate-fade-in-up"
            style={{ animationDelay: "150ms" }}
          >
            <label
              htmlFor="city"
              className="block text-sm font-semibold text-builderSync-accent mb-2 pointer-events-none"
            >
              City
            </label>
            <input
              id="city"
              name="city"
              type="text"
              value={formData.city}
              onChange={handleChange}
              className="w-full p-3 bg-[#252525] border border-[#4A4A4A] text-builderSync-text rounded-md shadow-sm focus:outline-none focus:border-builderSync-accent transition duration-200 text-sm sm:text-base"
              placeholder="Enter city"
              aria-invalid={!!errors.city}
              aria-describedby={errors.city ? "city-error" : undefined}
              maxLength={100}
            />
            {errors.city && (
              <p
                id="city-error"
                className="text-red-400 text-sm mt-1 opacity-0 animate-[fade-in_300ms_forwards]"
              >
                {errors.city}
              </p>
            )}
          </div>
          <div
            className="animate-fade-in-up"
            style={{ animationDelay: "200ms" }}
          >
            <label
              htmlFor="state"
              className="block text-sm font-semibold text-builderSync-accent mb-2 pointer-events-none"
            >
              State/Province
            </label>
            <input
              id="state"
              name="state"
              type="text"
              value={formData.state}
              onChange={handleChange}
              className="w-full p-3 bg-[#252525] border border-[#4A4A4A] text-builderSync-text rounded-md shadow-sm focus:outline-none focus:border-builderSync-accent transition duration-200 text-sm sm:text-base"
              placeholder="Enter state or province"
              aria-invalid={!!errors.state}
              aria-describedby={errors.state ? "state-error" : undefined}
              maxLength={100}
            />
            {errors.state && (
              <p
                id="state-error"
                className="text-red-400 text-sm mt-1 opacity-0 animate-[fade-in_300ms_forwards]"
              >
                {errors.state}
              </p>
            )}
          </div>
          <div
            className="animate-fade-in-up"
            style={{ animationDelay: "250ms" }}
          >
            <label
              htmlFor="country"
              className="block text-sm font-semibold text-builderSync-accent mb-2 pointer-events-none"
            >
              Country
            </label>
            <input
              id="country"
              name="country"
              type="text"
              value={formData.country}
              onChange={handleChange}
              className="w-full p-3 bg-[#252525] border border-[#4A4A4A] text-builderSync-text rounded-md shadow-sm focus:outline-none focus:border-builderSync-accent transition duration-200 text-sm sm:text-base"
              placeholder="Enter country"
              aria-invalid={!!errors.country}
              aria-describedby={errors.country ? "country-error" : undefined}
              maxLength={100}
            />
            {errors.country && (
              <p
                id="country-error"
                className="text-red-400 text-sm mt-1 opacity-0 animate-[fade-in_300ms_forwards]"
              >
                {errors.country}
              </p>
            )}
          </div>
          <div
            className="animate-fade-in-up"
            style={{ animationDelay: "300ms" }}
          >
            <label
              htmlFor="zip_code"
              className="block text-sm font-semibold text-builderSync-accent mb-2 pointer-events-none"
            >
              Zip/Postal Code
            </label>
            <input
              id="zip_code"
              name="zip_code"
              type="text"
              value={formData.zip_code}
              onChange={handleChange}
              className="w-full p-3 bg-[#252525] border border-[#4A4A4A] text-builderSync-text rounded-md shadow-sm focus:outline-none focus:border-builderSync-accent transition duration-200 text-sm sm:text-base"
              placeholder="Enter zip or postal code"
              aria-invalid={!!errors.zip_code}
              aria-describedby={errors.zip_code ? "zip-error" : undefined}
              maxLength={20}
            />
            {errors.zip_code && (
              <p
                id="zip-error"
                className="text-red-400 text-sm mt-1 opacity-0 animate-[fade-in_300ms_forwards]"
              >
                {errors.zip_code}
              </p>
            )}
          </div>
          <div
            className="animate-fade-in-up"
            style={{ animationDelay: "350ms" }}
          >
            <label
              htmlFor="category"
              className="block text-sm font-semibold text-builderSync-accent mb-2 pointer-events-none"
            >
              Category
            </label>
            <select
              id="category"
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="w-full p-3 bg-[#252525] border border-[#4A4A4A] text-builderSync-text rounded-md shadow-sm focus:outline-none focus:border-builderSync-accent transition duration-200 text-sm sm:text-base"
              aria-label="Project category"
            >
              <option value="CNST">Construction</option>
              <option value="GD">Goods</option>
              <option value="SRV">Services</option>
              <option value="SRVTGD">Services Related to Goods</option>
            </select>
          </div>
          {formData.category === "CNST" && (
            <div
              className="animate-fade-in-up"
              style={{ animationDelay: "400ms" }}
            >
              <label
                htmlFor="floors"
                className="block text-sm font-semibold text-builderSync-accent mb-2 pointer-events-none"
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
                className="w-full p-3 bg-[#252525] border border-[#4A4A4A] text-builderSync-text rounded-md shadow-sm focus:outline-none focus:border-builderSync-accent transition duration-200 text-sm sm:text-base"
                placeholder="Enter number of floors"
                aria-invalid={!!errors.floors}
                aria-describedby={errors.floors ? "floors-error" : undefined}
              />
              {errors.floors && (
                <p
                  id="floors-error"
                  className="text-red-400 text-sm mt-1 opacity-0 animate-[fade-in_300ms_forwards]"
                >
                  {errors.floors}
                </p>
              )}
            </div>
          )}
          {formData.category === "CNST" && formData.floors && (
            <div
              className="animate-fade-in-up"
              style={{ animationDelay: "450ms" }}
            >
              <label className="block text-sm font-semibold text-builderSync-accent mb-2 pointer-events-none">
                2D Floor Plans (Optional, PNG/JPEG/PDF, Max 50 MB)
              </label>
              {Array.from({ length: parseInt(formData.floors) || 0 }).map(
                (_, index) => (
                  <div
                    key={index}
                    className="mb-4 border border-[#4A4A4A] rounded-md p-4"
                  >
                    <label
                      htmlFor={`floor-plan-${index}`}
                      className="block text-sm text-builderSync-accent mb-2"
                    >
                      Floor {index + 1} Plan
                    </label>
                    <div
                      className="border-2 border-dashed border-[#4A4A4A] rounded-md p-4 hover:border-builderSync-accent transition-colors duration-200 group"
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault();
                        const file = e.dataTransfer.files[0];
                        if (file)
                          e.target.querySelector('input[type="file"]').files =
                            e.dataTransfer.files;
                        handleFloorPlanChange(
                          { target: { files: [file] } },
                          index
                        );
                      }}
                    >
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/jpg,application/pdf"
                        onChange={(e) => handleFloorPlanChange(e, index)}
                        className="opacity-0 absolute w-0 h-0"
                        id={`floor-plan-${index}`}
                      />
                      <div className="flex flex-col items-center justify-center gap-2">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-8 w-8 text-builderSync-accent group-hover:scale-110 transition-transform duration-200"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.5}
                            d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                          />
                        </svg>
                        <label
                          htmlFor={`floor-plan-${index}`}
                          className="inline-flex items-center px-4 py-2 bg-builderSync-accent text-[#121212] rounded-md font-semibold hover:bg-builderSync-hover transition cursor-pointer text-sm group-hover:shadow-md"
                        >
                          {floorPlanNames[index]
                            ? "Replace File"
                            : "Choose File"}
                        </label>
                        <span className="text-builderSync-text text-sm text-center group-hover:text-builderSync-accent">
                          {floorPlanNames[index] ? (
                            <span className="flex items-center gap-1">
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-4 w-4 text-green-500"
                                viewBox="0 0 20 20"
                                fill="currentColor"
                              >
                                <path
                                  fillRule="evenodd"
                                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                                  clipRule="evenodd"
                                />
                              </svg>
                              {floorPlanNames[index]}
                            </span>
                          ) : (
                            "Drag & drop PNG, JPEG, JPG, or PDF here"
                          )}
                        </span>
                      </div>
                    </div>
                    {floorPlanNames[index] && (
                      <button
                        type="button"
                        onClick={() => handleRemoveFloorPlan(index)}
                        className="text-red-400 text-sm hover:text-red-500 flex items-center gap-1 mt-2"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-4 w-4"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                          />
                        </svg>
                        Remove Floor Plan
                      </button>
                    )}
                  </div>
                )
              )}
              <p className="text-builderSync-accent text-sm mt-2">
                Floor plans can also be uploaded or updated later in the floor
                management section.
              </p>
            </div>
          )}
          {formData.category === "CNST" && (
            <div
              className="animate-fade-in-up"
              style={{ animationDelay: "500ms" }}
            >
              <label
                htmlFor="model-3d"
                className="block text-sm font-semibold text-builderSync-accent mb-2 pointer-events-none"
              >
                3D Model (.glb, Optional, Max 50 MB)
              </label>
              <div
                className="border-2 border-dashed border-[#4A4A4A] rounded-md p-4 mb-2 hover:border-builderSync-accent transition-colors duration-200 group"
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const file = e.dataTransfer.files[0];
                  if (file)
                    e.target.querySelector('input[type="file"]').files =
                      e.dataTransfer.files;
                  handleFileChange({ target: { files: [file] } });
                }}
              >
                <div className="flex flex-col items-center justify-center gap-2">
                  <input
                    type="file"
                    accept="model/gltf-binary,.glb"
                    onChange={handleFileChange}
                    className="opacity-0 absolute w-0 h-0"
                    id="model-3d"
                  />
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-10 w-10 text-builderSync-accent group-hover:scale-110 transition-transform duration-200"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                    />
                  </svg>
                  <label
                    htmlFor="model-3d"
                    className="inline-flex items-center px-4 py-2 bg-builderSync-accent text-[#121212] rounded-md font-semibold hover:bg-builderSync-hover transition cursor-pointer text-sm group-hover:shadow-md"
                  >
                    {fileName ? "Replace File" : "Choose File"}
                  </label>
                  <span className="text-builderSync-text text-sm text-center group-hover:text-builderSync-accent">
                    {fileName ? (
                      <span className="flex items-center gap-1">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-4 w-4 text-green-500"
                          viewBox="0 0 20 20"
                          fill="currentColor"
                        >
                          <path
                            fillRule="evenodd"
                            d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                            clipRule="evenodd"
                          />
                        </svg>
                        {fileName}
                      </span>
                    ) : (
                      "Drag & drop your .glb file here or click to browse"
                    )}
                  </span>
                </div>
              </div>
              {uploadProgress > 0 && uploadProgress < 100 && (
                <div className="w-full bg-[#333] rounded-full h-2 mb-2">
                  <div
                    className="bg-builderSync-accent h-2 rounded-full transition-all duration-300 ease-out"
                    style={{ width: `${uploadProgress}%` }}
                  ></div>
                  <p className="text-xs text-builderSync-accent mt-1">
                    Uploading: {uploadProgress}%
                  </p>
                </div>
              )}
              {isEditing && project.model3durl && fileName && (
                <div className="flex items-center gap-2 mt-2">
                  <a
                    href={project.model3durl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-builderSync-accent text-sm underline hover:text-builderSync-text"
                  >
                    View Current Model
                  </a>
                  <button
                    type="button"
                    onClick={handleRemoveModel}
                    className="text-red-400 text-sm hover:text-red-500 flex items-center gap-1"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-4 w-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                      />
                    </svg>
                    Remove Model
                  </button>
                </div>
              )}
            </div>
          )}
          {errors.submit && (
            <div
              id="submit-error"
              className="text-red-400 text-sm mt-3 text-center p-3 bg-red-900/20 border border-red-900/30 rounded-md opacity-0 animate-[fade-in_300ms_forwards]"
            >
              {errors.submit}
            </div>
          )}
          <div
            className="flex justify-end gap-3 mt-6 animate-fade-in-up"
            style={{ animationDelay: "550ms" }}
          >
            <button
              type="button"
              onClick={handleCloseWithConfirmation}
              className="px-8 py-3 text-builderSync-accent hover:text-builderSync-text rounded-md transition disabled:opacity-50"
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-8 py-3 bg-builderSync-accent text-[#121212] rounded-md font-semibold hover:bg-builderSync-hover transition disabled:opacity-50 flex items-center justify-center"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <svg
                    className="animate-spin -ml-1 mr-2 h-4 w-4 text-[#121212]"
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
                  {isEditing ? "Saving..." : "Creating..."}
                </>
              ) : isEditing ? (
                "Save Changes"
              ) : (
                "Create Project"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProjectModal;
