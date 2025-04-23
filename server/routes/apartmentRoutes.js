const express = require("express");
const supabase = require("../utils/supabaseClient");
const authenticate = require("../middleware/auth");
const router = express.Router();

// Get apartments for a floor
router.get("/:floorId/apartments", authenticate, async (req, res) => {
  const { floorId } = req.params;
  try {
    const { data, error } = await supabase
      .from("apartments")
      .select("id, apartment_number, plan_url, created_at")
      .eq("floor_id", floorId)
      .order("apartment_number", { ascending: true });

    if (error) {
      console.error("Apartments fetch error:", error);
      return res.status(500).json({ error: error.message });
    }

    res.json(data || []);
  } catch (err) {
    console.error("Unexpected error in apartments route:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Create apartment
router.post("/:floorId/apartments", authenticate, async (req, res) => {
  const { floorId } = req.params;
  const { apartment_number, plan_url } = req.body;
  if (!apartment_number) {
    return res.status(400).json({ error: "Apartment number is required" });
  }

  try {
    const { data, error } = await supabase
      .from("apartments")
      .insert({
        floor_id: floorId,
        apartment_number,
        plan_url,
        created_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) {
      console.error("Apartment insert error:", error);
      return res.status(500).json({ error: error.message });
    }

    res.status(201).json(data);
  } catch (err) {
    console.error("Unexpected error in apartment creation:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

module.exports = router;