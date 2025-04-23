const express = require("express");
const supabase = require("../utils/supabaseClient");
const authenticate = require("../middleware/auth");
const router = express.Router();

// Get all projects
router.get("/", authenticate, async (req, res) => {
  try {
    const { data: company, error: companyError } = await supabase
      .from("companies")
      .select("id")
      .single();

    if (companyError) {
      console.error("Company fetch error:", companyError);
      return res.status(500).json({ error: companyError.message });
    }

    if (!company) {
      return res.json([]);
    }

    const { data, error } = await supabase
      .from("projects")
      .select(
        "id, name, street, city, state, country, zip_code, category, floors, model3durl, created_at"
      )
      .eq("company_id", company.id);

    if (error) {
      console.error("Projects fetch error:", error);
      return res.status(500).json({ error: error.message });
    }

    res.json(data || []);
  } catch (err) {
    console.error("Unexpected error in projects route:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Create project
router.post("/", authenticate, async (req, res) => {
  const {
    name,
    street,
    city,
    state,
    country,
    zip_code,
    category,
    floors,
    model3durl,
    model_metadata,
    company_id,
  } = req.body;

  if (!name || !city || !country || !category || !company_id) {
    return res.status(400).json({
      error: "Name, city, country, category, and company_id are required",
    });
  }

  const { data: company, error: companyError } = await supabase
    .from("companies")
    .select("id")
    .eq("id", company_id)
    .single();

  if (companyError || !company) {
    console.error("Company validation error:", companyError);
    return res
      .status(403)
      .json({ error: "Invalid or unauthorized company_id" });
  }

  try {
    const { data, error } = await supabase
      .from("projects")
      .insert([
        {
          name,
          street,
          city,
          state,
          country,
          zip_code,
          category,
          floors,
          model3durl,
          model_metadata,
          company_id,
        },
      ])
      .select()
      .single();

    if (error) {
      console.error("Project creation error:", error);
      return res.status(400).json({ error: error.message });
    }

    res.status(201).json(data);
  } catch (err) {
    console.error("Unexpected error in project creation route:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Update project
router.put("/:projectId", authenticate, async (req, res) => {
  const { projectId } = req.params;
  const {
    name,
    street,
    city,
    state,
    country,
    zip_code,
    category,
    floors,
    model3durl,
    model_metadata,
    company_id,
  } = req.body;

  if (!name || !city || !country || !category || !company_id) {
    return res.status(400).json({
      error: "Name, city, country, category, and company_id are required",
    });
  }

  try {
    const { data: project, error: projectError } = await supabase
      .from("projects")
      .select("id")
      .eq("id", projectId)
      .eq("company_id", company_id)
      .single();

    if (projectError || !project) {
      console.error("Project validation error:", projectError);
      return res
        .status(403)
        .json({ error: "Invalid or unauthorized project_id" });
    }

    const { data, error } = await supabase
      .from("projects")
      .update({
        name,
        street,
        city,
        state,
        country,
        zip_code,
        category,
        floors,
        model3durl,
        model_metadata,
      })
      .eq("id", projectId)
      .select()
      .single();

    if (error) {
      console.error("Project update error:", error);
      return res.status(400).json({ error: error.message });
    }

    res.json(data);
  } catch (err) {
    console.error("Unexpected error in project update route:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Delete project
router.delete("/:projectId", authenticate, async (req, res) => {
  const { projectId } = req.params;

  try {
    const { data: company, error: companyError } = await supabase
      .from("companies")
      .select("id")
      .single();

    if (companyError) {
      console.error("Company fetch error:", companyError);
      return res.status(500).json({ error: companyError.message });
    }

    const { data: project, error: projectError } = await supabase
      .from("projects")
      .select("model3durl")
      .eq("id", projectId)
      .eq("company_id", company.id)
      .single();

    if (projectError || !project) {
      console.error("Project validation error:", projectError);
      return res
        .status(403)
        .json({ error: "Invalid or unauthorized project_id" });
    }

    const { error: deleteError } = await supabase
      .from("projects")
      .delete()
      .eq("id", projectId);

    if (deleteError) {
      console.error("Project deletion error:", deleteError);
      return res.status(400).json({ error: deleteError.message });
    }

    if (project.model3durl) {
      const fileName = project.model3durl.split("/").pop();
      const { error: storageError } = await supabase.storage
        .from("project-3d-models")
        .remove([`models/${fileName}`]);
      if (storageError) {
        console.error("Storage deletion error:", storageError);
      }
    }

    res.json({ message: "Project deleted successfully" });
  } catch (err) {
    console.error("Unexpected error in project deletion route:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get projects with company data
router.get("/with-company", authenticate, async (req, res) => {
  try {
    const { data: companyData, error: companyError } = await supabase
      .from("companies")
      .select("id, name, created_at")
      .single();

    if (companyError) {
      console.error("Company fetch error:", companyError);
      return res.status(500).json({ error: companyError.message });
    }

    const { data: projectsData, error: projectsError } = await supabase
      .from("projects")
      .select(
        "id, name, street, city, state, country, zip_code, category, floors, model3durl, created_at"
      )
      .eq("company_id", companyData.id);

    if (projectsError) {
      console.error("Projects fetch error:", projectsError);
      return res.status(500).json({ error: projectsError.message });
    }

    res.json({
      company: companyData || null,
      projects: projectsData || [],
    });
  } catch (err) {
    console.error("Unexpected error in projects with company route:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get project by ID
router.get("/:projectId", authenticate, async (req, res) => {
  const { projectId } = req.params;
  try {
    const { data: company, error: companyError } = await supabase
      .from("companies")
      .select("id")
      .single();

    if (companyError) {
      console.error("Company fetch error:", companyError);
      return res.status(500).json({ error: companyError.message });
    }

    if (!company) {
      return res.status(404).json({ error: "No company found" });
    }

    const { data, error } = await supabase
      .from("projects")
      .select(
        "id, name, street, city, state, country, zip_code, category, floors, model3durl, created_at"
      )
      .eq("id", projectId)
      .eq("company_id", company.id)
      .single();

    if (error) {
      console.error("Project fetch error:", error);
      return res.status(500).json({ error: error.message });
    }

    if (!data) {
      console.error("No project found for id:", projectId);
      return res.status(404).json({ error: "Project not found" });
    }

    res.json(data);
  } catch (err) {
    console.error("Unexpected error in project fetch route:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get floors for a project
router.get("/:projectId/floors", authenticate, async (req, res) => {
  const { projectId } = req.params;
  try {
    const { data: company, error: companyError } = await supabase
      .from("companies")
      .select("id")
      .single();

    if (companyError) {
      console.error("Company fetch error:", companyError);
      return res.status(500).json({ error: companyError.message });
    }

    if (!company) {
      return res.status(403).json({ error: "No company found" });
    }

    const { data: project, error: projectError } = await supabase
      .from("projects")
      .select("id")
      .eq("id", projectId)
      .eq("company_id", company.id)
      .single();

    if (projectError || !project) {
      console.error("Project validation error:", projectError);
      return res
        .status(403)
        .json({ error: "Invalid or unauthorized project_id" });
    }

    const { data, error } = await supabase
      .from("floors")
      .select("id, floor_number, floor_plan_url, created_at")
      .eq("project_id", projectId)
      .order("floor_number", { ascending: true });

    if (error) {
      console.error("Floors fetch error:", error);
      return res.status(500).json({ error: error.message });
    }

    res.json(data || []);
  } catch (err) {
    console.error("Unexpected error in floors route:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Create floor
router.post("/:projectId/floors", authenticate, async (req, res) => {
  const { projectId } = req.params;
  const { floor_number, floor_plan_url } = req.body;
  if (!floor_number) {
    return res.status(400).json({ error: "Floor number is required" });
  }

  const { data: company, error: companyError } = await supabase
    .from("companies")
    .select("id")
    .single();

  if (companyError) {
    console.error("Company fetch error:", companyError);
    return res.status(500).json({ error: companyError.message });
  }

  if (!company) {
    return res.status(403).json({ error: "No company found" });
  }

  const { data: project, error: projectError } = await supabase
    .from("projects")
    .select("id")
    .eq("id", projectId)
    .eq("company_id", company.id)
    .single();

  if (projectError || !project) {
    console.error("Project validation error:", projectError);
    return res
      .status(403)
      .json({ error: "Invalid or unauthorized project_id" });
  }

  try {
    const { data, error } = await supabase
      .from("floors")
      .insert({
        project_id: projectId,
        floor_number,
        floor_plan_url,
        created_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) {
      console.error("Floor insert error:", error);
      return res.status(500).json({ error: error.message });
    }

    res.status(201).json(data);
  } catch (err) {
    console.error("Unexpected error in floor creation:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

module.exports = router;
