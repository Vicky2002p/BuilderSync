const express = require("express");
const supabase = require("../utils/supabaseClient");
const authenticate = require("../middleware/auth");
const router = express.Router();

// Get company
router.get("/", authenticate, async (req, res) => {
  try {
    console.log("Fetching company for user_id:", req.user.id);
    const { data: profile, error: profileError } = await supabase
      .from("adminprofiles")
      .select("id")
      .eq("user_id", req.user.id)
      .single();

    if (profileError) {
      console.error("Profile fetch error:", profileError);
      return res.status(500).json({ error: "Failed to fetch profile" });
    }

    const { data, error } = await supabase
      .from("companies")
      .select(
        "id, name, email, street_address, city, state, country, pin_code, image"
      )
      .eq("admin_id", profile.id)
      .single();

    if (error && error.code !== "PGRST116") {
      console.error("Company fetch error:", error);
      return res.status(500).json({ error: "Failed to fetch company" });
    }

    console.log("Company fetched:", data || "No company found");
    res.json(data || null);
  } catch (err) {
    console.error("Unexpected error in GET /company:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Create or update company
router.post("/", authenticate, async (req, res) => {
  const { name, email, street_address, city, state, country, pin_code, image } =
    req.body;
  if (
    !name ||
    !email ||
    !street_address ||
    !city ||
    !state ||
    !country ||
    !pin_code ||
    !image
  ) {
    console.log("Missing fields in company data:", req.body);
    return res.status(400).json({ error: "All fields are required" });
  }

  // Validate email format
  if (!/\S+@\S+\.\S+/.test(email)) {
    console.log("Invalid email format:", email);
    return res.status(400).json({ error: "Invalid email format" });
  }

  try {
    console.log("Processing company for user_id:", req.user.id);
    // Get admin profile
    const { data: profile, error: profileError } = await supabase
      .from("adminprofiles")
      .select("id")
      .eq("user_id", req.user.id)
      .single();

    if (profileError) {
      console.error("Profile fetch error:", profileError);
      return res.status(500).json({ error: "Failed to fetch profile" });
    }

    // Check if company exists
    const { data: existingCompany, error: fetchError } = await supabase
      .from("companies")
      .select("id")
      .eq("admin_id", profile.id)
      .single();

    if (fetchError && fetchError.code !== "PGRST116") {
      console.error("Company fetch error:", fetchError);
      return res
        .status(500)
        .json({ error: "Failed to check existing company" });
    }

    let result;
    if (existingCompany) {
      // Update existing company
      console.log("Updating existing company:", existingCompany.id);
      const { data, error } = await supabase
        .from("companies")
        .update({
          name,
          email,
          street_address,
          city,
          state,
          country,
          pin_code,
          image,
        })
        .eq("id", existingCompany.id)
        .select()
        .single();

      if (error) {
        console.error("Company update error:", error);
        return res.status(500).json({ error: "Failed to update company" });
      }
      result = data;
    } else {
      // Create new company
      console.log("Creating new company for admin_id:", profile.id);
      const { data, error } = await supabase
        .from("companies")
        .insert({
          admin_id: profile.id,
          name,
          email,
          street_address,
          city,
          state,
          country,
          pin_code,
          image,
        })
        .select()
        .single();

      if (error) {
        console.error("Company insert error:", error);
        return res.status(500).json({ error: "Failed to create company" });
      }
      result = data;
    }

    console.log("Company saved:", result);
    res.status(201).json(result);
  } catch (err) {
    console.error("Unexpected error in POST /company:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

module.exports = router;
