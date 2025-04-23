const express = require("express");
const supabase = require("../utils/supabaseClient");
const authenticate = require("../middleware/auth");
const router = express.Router();

// Get Profile
router.get("/", authenticate, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("adminprofiles")
      .select("id, email, first_name, last_name, image")
      .eq("user_id", req.user.id)
      .single();

    if (error) {
      console.error("Profile fetch error:", error);
      return res.status(500).json({ error: error.message });
    }

    if (!data) {
      console.error("No profile found for user_id:", req.user.id);
      return res.status(404).json({ error: "Profile not found" });
    }

    res.json(data);
  } catch (err) {
    console.error("Unexpected error in profile route:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Update Profile
router.put("/", authenticate, async (req, res) => {
  const { first_name, last_name, email, image } = req.body;

  if (!first_name || !last_name || !email) {
    return res
      .status(400)
      .json({ error: "First name, last name, and email are required" });
  }

  try {
    const { data, error } = await supabase
      .from("adminprofiles")
      .update({ first_name, last_name, email, image })
      .eq("user_id", req.user.id)
      .select("id, email, first_name, last_name, image")
      .single();

    if (error) {
      console.error("Profile update error:", error);
      return res.status(400).json({ error: error.message });
    }

    if (!data) {
      console.error("No profile found for user_id:", req.user.id);
      return res.status(404).json({ error: "Profile not found" });
    }

    // Update auth.users metadata
    const { error: authError } = await supabase.auth.admin.updateUserById(
      req.user.id,
      {
        user_metadata: {
          first_name,
          last_name,
          display_name: `${first_name} ${last_name}`,
        },
      }
    );

    if (authError) {
      console.error("Auth metadata update error:", authError);
      // Continue despite auth error to avoid blocking profile update
    }

    res.json(data);
  } catch (err) {
    console.error("Unexpected error in profile update route:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

module.exports = router;
