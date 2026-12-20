const express = require("express");
const path = require("path");
const dotenv = require("dotenv");
const { createClient } = require("@supabase/supabase-js");

dotenv.config();

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// Prevent top-level crash if env vars are missing
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;
const supabase = (supabaseUrl && supabaseKey)
  ? createClient(supabaseUrl, supabaseKey)
  : null;

const AUTO_BODY_API_BASE = "https://autobodyshopnear.com/api/v1/public";

// 1) External API endpoint
app.get("/api/shops", async (req, res) => {
  try {
    
    const { zip, city, state } = req.query;
    let url;

    if (zip) {

      if (!/^\d{5}$/.test(zip)) {

        return res.status(400).json({ error: "ZIP code must be 5 digits." });

      }

      url = `${AUTO_BODY_API_BASE}/shops/by-zip?zip=${encodeURIComponent(zip)}`;
    } else if (city) {

      url = `${AUTO_BODY_API_BASE}/shops/by-city?city=${encodeURIComponent(city)}`;
      if (state) {

        url += `&state=${encodeURIComponent(state.toUpperCase())}`;

      }
    } else {

      return res.status(400).json({
        error: "Provide either zip or city."
      });

    }

    const response = await fetch(url);
    const data = await response.json();

    if (!response.ok) {
      
      return res.status(response.status).json({

        error: "External auto body shop API request failed.",
        details: data

      });

    }

    res.json(data);
  } catch (error) {

    console.error(error);
    res.status(500).json({ error: "Server error while searching shops." });

  }

});

// 2) Supabase read endpoint
app.get("/api/favorites", async (req, res) => {

  if (!supabase) {

    return res.status(500).json({ error: "Supabase environment variables are not configured on Vercel." });

  }

  try {

    const { data, error } = await supabase
      .from("favorites")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;
    res.json(data);

  } catch (error) {

    console.error(error);
    res.status(500).json({
      error: "Could not retrieve favorites.",
      details: error.message

    });

  }

});

// 3) Supabase write endpoint
app.post("/api/favorites", async (req, res) => {

  if (!supabase) {

    return res.status(500).json({ error: "Supabase environment variables are not configured on Vercel." });

  }
  try {

    const { shop_name, address, phone, profile_url } = req.body;

    if (!shop_name) {

      return res.status(400).json({ error: "shop_name is required." });

    }

    const { data, error } = await supabase
      .from("favorites")
      .insert([{
        shop_name,
        address: address || null,
        phone: phone || null,
        profile_url: profile_url || null
      }])
      .select();

    if (error) throw error;

    res.status(201).json(data[0]);

  } 
  
  catch (error) {

    console.error(error);
    res.status(500).json({

      error: "Could not save favorite.",
      details: error.message

    });

  }

});

app.get("/api/health", (req, res) => {

  res.json({

    status: "ok",
    supabaseConfigured: Boolean(supabase)

  });

});

// Redirect root to home_page.html.
app.get("*", (req, res) => {

  res.redirect("/home_page.html");
  
});

const PORT = process.env.PORT || 3000;

if (require.main === module) {

  app.listen(PORT, () => {

    console.log(`Server running on http://localhost:${PORT}`);

  });

}

module.exports = app;
