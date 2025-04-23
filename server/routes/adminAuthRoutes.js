const express = require("express");
const supabase = require("../utils/supabaseClient");
const router = express.Router();

router.post("/signup", async (req, res) => {
  const { email, password, first_name, last_name } = req.body;
  if (!email || !password || !first_name || !last_name) {
    return res.status(400).json({
      error: "Email, password, first name, and last name are required",
      code: "missing_fields",
    });
  }

  let userId = null;

  try {
    // Sanitized logging
    console.log("Signup attempt for email:", email);

    // Check if email already exists in adminprofiles
    const { data: existingProfile, error: checkError } = await supabase
      .from("adminprofiles")
      .select("email")
      .eq("email", email)
      .single();

    if (checkError && checkError.code !== "PGRST116") {
      console.error("Error checking existing profile:", checkError);
      return res.status(500).json({
        error: "Failed to check existing profile",
        code: "server_error",
      });
    }

    if (existingProfile) {
      console.log("Email already exists in adminprofiles");
      return res.status(400).json({
        error: "An account with this email already exists",
        code: "user_already_exists",
      });
    }

    // Sign up user with metadata
    console.log("Calling supabase.auth.signUp");
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          first_name,
          last_name,
          display_name: `${first_name} ${last_name}`,
        },
      },
    });

    if (error) {
      console.error("Supabase auth signup error:", error);
      return res.status(400).json({
        error: error.message,
        code: error.message.includes("already registered")
          ? "user_already_exists"
          : "auth_error",
      });
    }

    const { user, session } = data;
    userId = user.id;
    console.log("User created in auth.users:", user.id);

    // Delete any existing adminprofiles row for this user_id
    console.log("Checking for existing adminprofiles row to delete");
    const { error: deleteError } = await supabase
      .from("adminprofiles")
      .delete()
      .eq("user_id", user.id);

    if (deleteError) {
      console.error("Error deleting existing adminprofiles row:", deleteError);
      // Proceed, as insert will handle conflicts
    }

    // Insert into adminprofiles
    console.log("Inserting into adminprofiles");
    const { data: profile, error: profileError } = await supabase
      .from("adminprofiles")
      .insert({
        user_id: user.id,
        email,
        first_name,
        last_name,
      })
      .select("id, email, first_name, last_name")
      .single();

    if (profileError) {
      console.error("Profile insert error:", profileError);
      // Clean up
      try {
        await supabase.from("adminprofiles").delete().eq("user_id", user.id);
        await supabase.auth.admin.deleteUser(user.id);
        console.log("Cleaned up user and profile after insert error:", user.id);
      } catch (cleanupError) {
        console.error("Cleanup error:", cleanupError);
      }
      return res.status(400).json({
        error: profileError.message.includes("adminprofiles_user_id_key")
          ? "An account with this user ID already exists"
          : profileError.message,
        code: "profile_insert_error",
      });
    }

    console.log("Profile created:", profile.id);

    // Return verification message or session
    if (!user.email_confirmed_at) {
      return res.status(201).json({
        message:
          "Verification email sent. Please verify your email to sign in.",
        verificationSent: true,
        userId: user.id,
      });
    }

    res.status(201).json({
      token: session.access_token,
      refresh_token: session.refresh_token,
      user: profile,
    });
  } catch (err) {
    console.error("Signup error:", err.message);
    if (userId) {
      try {
        await supabase.from("adminprofiles").delete().eq("user_id", userId);
        await supabase.auth.admin.deleteUser(userId);
        console.log("Cleaned up user and profile after error:", userId);
      } catch (cleanupError) {
        console.error("Cleanup error:", cleanupError);
      }
    }
    res
      .status(500)
      .json({ error: "Internal server error", code: "server_error" });
  }
});

router.post("/signin", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({
      error: "Email and password are required",
      code: "missing_fields",
    });
  }

  try {
    console.log("Signin attempt for email:", email);
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      console.error("Supabase auth signin error:", error);
      return res.status(401).json({
        error: error.message.includes("Invalid login credentials")
          ? "Invalid email or password"
          : error.message,
        code: error.message.includes("Invalid login credentials")
          ? "invalid_credentials"
          : "auth_error",
      });
    }

    const { session, user } = data;
    console.log("Signin successful for user:", user.id);

    // Fetch profile
    const { data: profile, error: profileError } = await supabase
      .from("adminprofiles")
      .select("id, email, first_name, last_name")
      .eq("user_id", user.id)
      .single();

    if (profileError || !profile) {
      console.error("Profile fetch error:", profileError);
      return res.status(404).json({
        error: "Profile not found",
        code: "profile_not_found",
      });
    }

    console.log("Profile fetched:", profile.id);

    res.json({
      token: session.access_token,
      refresh_token: session.refresh_token,
      user: profile,
    });
  } catch (err) {
    console.error("Signin error:", err.message);
    res
      .status(500)
      .json({ error: "Internal server error", code: "server_error" });
  }
});

router.post("/resend-verification", async (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({
      error: "Email is required",
      code: "missing_fields",
    });
  }

  try {
    console.log("Resending verification email for:", email);
    const { error } = await supabase.auth.resend({
      type: "signup",
      email,
    });
    if (error) {
      console.error("Resend verification error:", error);
      return res.status(400).json({
        error: error.message,
        code: "resend_error",
      });
    }
    res.json({ message: "Verification email resent successfully" });
  } catch (err) {
    console.error("Resend verification error:", err.message);
    res
      .status(500)
      .json({ error: "Internal server error", code: "server_error" });
  }
});

module.exports = router;
