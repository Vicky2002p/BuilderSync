import { supabase } from "./supabaseClient";

const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5001";
const cache = new Map();
const pendingRequests = new Map();

// Environment variable validation
const requiredEnvVars = [
  "REACT_APP_SUPABASE_URL",
  "REACT_APP_SUPABASE_ANON_KEY",
  "REACT_APP_API_URL",
];

requiredEnvVars.forEach((varName) => {
  if (!process.env[varName]) {
    const errorMsg = `Missing required environment variable: ${varName}`;
    console.error(errorMsg);
    if (process.env.NODE_ENV === "production") {
      throw new Error(errorMsg);
    }
  }
});

// Cache management utilities
export const invalidateCache = (pattern) => {
  const keysToDelete = [];
  cache.forEach((value, key) => {
    if (key.includes(pattern)) {
      keysToDelete.push(key);
    }
  });
  keysToDelete.forEach((key) => cache.delete(key));
  if (process.env.NODE_ENV !== "production") {
    console.log(`Invalidated cache keys matching: ${pattern}`);
  }
};

export const clearCache = () => {
  cache.clear();
  if (process.env.NODE_ENV !== "production") {
    console.log("Cache cleared completely");
  }
};

// Get authentication token
const getAuthToken = async () => {
  let token = localStorage.getItem("authToken");
  if (!token) {
    const { data: session, error } = await supabase.auth.getSession();
    if (error) throw new Error("Failed to retrieve Supabase session");
    token = session?.session?.access_token;
    if (token) localStorage.setItem("authToken", token);
  }
  if (!token) throw new Error("No authentication token found");
  return token;
};

// Handle token refresh
const refreshAuthToken = async () => {
  try {
    const { data, error } = await supabase.auth.refreshSession();
    if (error) throw error;
    if (data?.session?.access_token) {
      localStorage.setItem("authToken", data.session.access_token);
      return data.session.access_token;
    }
    throw new Error("No token in refresh response");
  } catch (err) {
    console.error("Token refresh failed:", err);
    localStorage.removeItem("authToken");
    throw new Error("Session expired. Please sign in again.");
  }
};

const fetchWithAuth = async (endpoint, options = {}) => {
  const requestKey = `${endpoint}-${options.method || "GET"}`;
  if (pendingRequests.has(requestKey)) {
    return pendingRequests.get(requestKey);
  }

  const requestPromise = (async () => {
    try {
      let token = await getAuthToken();
      const headers = {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        ...options.headers,
      };

      const response = await fetch(`${API_BASE_URL}/${endpoint}`, {
        ...options,
        headers,
      });

      if (response.status === 401 && !options.retried) {
        try {
          token = await refreshAuthToken();
          const retryHeaders = {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
            ...options.headers,
          };
          const retryResponse = await fetch(`${API_BASE_URL}/${endpoint}`, {
            ...options,
            headers: retryHeaders,
            retried: true,
          });
          if (!retryResponse.ok) {
            const errorData = await retryResponse.json();
            throw new Error(
              `[${options.method || "GET"} ${endpoint}] ${
                errorData.error || "Request failed after token refresh"
              }`
            );
          }
          return retryResponse.json();
        } catch (refreshErr) {
          localStorage.removeItem("authToken");
          throw new Error("Session expired. Please sign in again.");
        }
      }

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          `[${options.method || "GET"} ${endpoint}] ${
            errorData.error || "Request failed"
          }`
        );
      }

      return response.json();
    } catch (error) {
      console.error(`API Error (${endpoint}):`, error);
      throw error;
    }
  })();

  pendingRequests.set(requestKey, requestPromise);
  try {
    return await requestPromise;
  } finally {
    pendingRequests.delete(requestKey);
  }
};

export const getProfile = async () => {
  const cacheKey = "profile";
  if (cache.has(cacheKey)) {
    if (process.env.NODE_ENV !== "production") {
      console.log("Cache hit for profile");
    }
    return cache.get(cacheKey);
  }
  const data = await fetchWithAuth("api/admin/profile");
  cache.set(cacheKey, data);
  return data;
};

export const updateProfile = async (profileData) => {
  const data = await fetchWithAuth("api/admin/profile", {
    method: "PUT",
    body: JSON.stringify(profileData),
  });
  cache.set("profile", data);
  return data;
};

export const uploadImage = async (file) => {
  const fileExt = file.name.split(".").pop();
  const fileName = `${Date.now()}.${fileExt}`;
  const filePath = `images/${fileName}`;
  const { data: user } = await supabase.auth.getUser();
  const { error } = await supabase.storage
    .from("profile-images")
    .upload(filePath, file, {
      metadata: { owner: user.user.id },
    });
  if (error) throw new Error(`Failed to upload image: ${error.message}`);
  const { data } = supabase.storage
    .from("profile-images")
    .getPublicUrl(filePath);
  if (!data.publicUrl) throw new Error("Failed to retrieve image URL");
  return data.publicUrl;
};

export const signup = async (data, headers = {}) => {
  const response = await fetch(`${API_BASE_URL}/api/admin/auth/signup`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...headers, // Allow CSRF token in production
    },
    body: JSON.stringify(data),
    credentials: "include", // Needed for csurf cookies
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Sign-up failed", { cause: error });
  }
  return response.json();
};

export const signin = async (data, headers = {}) => {
  const response = await fetch(`${API_BASE_URL}/api/admin/auth/signin`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...headers, // Allow CSRF token in production
    },
    body: JSON.stringify(data),
    credentials: "include", // Needed for csurf cookies
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Sign-in failed", { cause: error });
  }
  return response.json();
};

export const uploadLogo = async (file) => {
  const fileExt = file.name.split(".").pop();
  const fileName = `${Date.now()}.${fileExt}`;
  const filePath = `logos/${fileName}`;
  const { data: user } = await supabase.auth.getUser();
  const { error } = await supabase.storage
    .from("profile-logos")
    .upload(filePath, file, {
      metadata: { owner: user.user.id },
    });
  if (error) throw new Error(`Failed to upload logo: ${error.message}`);
  const { data } = supabase.storage
    .from("profile-logos")
    .getPublicUrl(filePath);
  if (!data.publicUrl) throw new Error("Failed to retrieve logo URL");
  return data.publicUrl;
};

export const getCompany = async () => {
  const cacheKey = "company";
  if (cache.has(cacheKey)) {
    console.log("Cache hit for company");
    return cache.get(cacheKey);
  }
  console.log("Fetching endpoint:", `${API_BASE_URL}/api/admin/company`);
  const data = await fetchWithAuth("api/admin/company");
  cache.set(cacheKey, data);
  return data;
};

export const getProjects = async () => {
  const cacheKey = "projects";
  if (cache.has(cacheKey)) {
    console.log("Cache hit for projects");
    return cache.get(cacheKey);
  }
  console.log("Fetching endpoint:", `${API_BASE_URL}/api/admin/projects`);
  const data = await fetchWithAuth("api/admin/projects");
  cache.set(cacheKey, data);
  return data;
};

export const createProject = async (projectData) => {
  const result = await fetchWithAuth("api/admin/projects", {
    method: "POST",
    body: JSON.stringify(projectData),
  });
  invalidateCache("projects");
  invalidateCache("projectsWithCompany");
  return result;
};

export const updateProject = async (project) => {
  const { id, company_id, ...data } = project;
  const result = await fetchWithAuth(`api/admin/projects/${id}`, {
    method: "PUT",
    body: JSON.stringify({ ...data, company_id }),
  });
  cache.set(`project_${id}`, result);
  invalidateCache("projects");
  invalidateCache("projectsWithCompany");
  return result;
};

export const deleteProject = async (projectId) => {
  const result = await fetchWithAuth(`api/admin/projects/${projectId}`, {
    method: "DELETE",
  });
  invalidateCache(`project_${projectId}`);
  invalidateCache("projects");
  invalidateCache("projectsWithCompany");
  return result;
};

export const getProjectById = async (projectId) => {
  const cacheKey = `project_${projectId}`;
  if (cache.has(cacheKey)) {
    console.log(`Cache hit for project_${projectId}`);
    return cache.get(cacheKey);
  }
  console.log(
    "Fetching endpoint:",
    `${API_BASE_URL}/api/admin/projects/${projectId}`
  );
  const data = await fetchWithAuth(`api/admin/projects/${projectId}`);
  cache.set(cacheKey, data);
  return data;
};

export const saveCompany = async (companyData) => {
  const result = await fetchWithAuth("api/admin/company", {
    method: "POST",
    body: JSON.stringify(companyData),
  });
  invalidateCache("company");
  invalidateCache("projectsWithCompany");
  return result;
};

export const getFloors = async (projectId) => {
  const cacheKey = `floors_${projectId}`;
  if (cache.has(cacheKey)) {
    console.log(`Cache hit for floors_${projectId}`);
    return cache.get(cacheKey);
  }
  console.log(
    "Fetching endpoint:",
    `${API_BASE_URL}/api/admin/projects/${projectId}/floors`
  );
  const data = await fetchWithAuth(`api/admin/projects/${projectId}/floors`);
  cache.set(cacheKey, data);
  return data;
};

export const createFloors = async (projectId, floors) => {
  const response = await fetchWithAuth(
    `api/admin/projects/${projectId}/floors`,
    {
      method: "POST",
      body: JSON.stringify(floors),
    }
  );
  invalidateCache(`floors_${projectId}`);
  return response;
};

export const getApartments = async (floorId) => {
  const cacheKey = `apartments_${floorId}`;
  if (cache.has(cacheKey)) {
    console.log(`Cache hit for apartments_${floorId}`);
    return cache.get(cacheKey);
  }
  console.log(
    "Fetching endpoint:",
    `${API_BASE_URL}/api/admin/floors/${floorId}/apartments`
  );
  const data = await fetchWithAuth(`api/admin/floors/${floorId}/apartments`);
  cache.set(cacheKey, data);
  return data;
};

export const createApartment = async (floorId, apartmentData) => {
  const result = await fetchWithAuth(`api/admin/floors/${floorId}/apartments`, {
    method: "POST",
    body: JSON.stringify(apartmentData),
  });
  invalidateCache(`apartments_${floorId}`);
  return result;
};

export const uploadFile = async (
  bucket,
  file,
  path,
  allowedTypes = [],
  onProgress,
  headers = {}
) => {
  try {
    if (allowedTypes.length && !allowedTypes.includes(file.type)) {
      throw new Error(
        `Invalid file type. Allowed types: ${allowedTypes.join(", ")}`
      );
    }
    const sanitizedPath = path.replace(/\s+/g, "_");
    const { data: user } = await supabase.auth.getUser();
    // Simulate progress for UX
    if (onProgress) {
      let progress = 0;
      const interval = setInterval(() => {
        progress += 10;
        if (progress >= 100) {
          clearInterval(interval);
          return;
        }
        onProgress(progress);
      }, 500);
    }
    const { error } = await supabase.storage
      .from(bucket)
      .upload(sanitizedPath, file, {
        cacheControl: "3600",
        upsert: true,
        contentType: file.type,
        metadata: { owner: user.user.id },
      });
    if (error) {
      console.error("Storage upload error:", {
        message: error.message,
        status: error.status,
        details: error.details,
      });
      throw new Error(`File upload failed: ${error.message}`);
    }
    const { data: urlData } = supabase.storage
      .from(bucket)
      .getPublicUrl(sanitizedPath);
    if (!urlData.publicUrl) {
      const { data: signedData, error: signedError } = await supabase.storage
        .from(bucket)
        .createSignedUrl(sanitizedPath, 60 * 60 * 24);
      if (signedError || !signedData?.signedUrl) {
        console.error("Signed URL error:", signedError);
        throw new Error("Failed to retrieve file URL");
      }
      return signedData.signedUrl;
    }
    return urlData.publicUrl;
  } catch (err) {
    console.error("Upload file error:", {
      message: err.message,
      status: err.status,
      code: err.code,
    });
    throw err;
  }
};

export const getProjectsWithCompany = async () => {
  const cacheKey = "projectsWithCompany";
  if (cache.has(cacheKey)) {
    console.log("Cache hit for projectsWithCompany");
    return cache.get(cacheKey);
  }
  console.log(
    "Fetching endpoint:",
    `${API_BASE_URL}/api/admin/projects/with-company`
  );
  const data = await fetchWithAuth("api/admin/projects/with-company");
  cache.set(cacheKey, data);
  return data;
};
