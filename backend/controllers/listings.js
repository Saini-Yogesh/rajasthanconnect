import { supabase } from "../config/db.js";
import redisClient from "../config/redis.js";

const PHONE_REGEX = /^\+?[0-9\s\-()]{7,20}$/;

function isValidHttpUrl(value) {
  try {
    const parsed = new URL(String(value).trim());
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

// Input Validation Helper for Business Listings
export const validateListingData = (data) => {
  const errors = [];
  const {
    businessName,
    category,
    subcategory,
    city,
    locationAddress,
    phone,
    whatsapp,
    pricing,
    imageUrl,
    description,
  } = data;

  if (!businessName || typeof businessName !== "string" || businessName.trim().length < 3 || businessName.trim().length > 100) {
    errors.push("Business Name must be between 3 and 100 characters.");
  }

  const allowedCategories = ["Guides", "Hotels", "Restaurants", "Shops", "Transport"];
  if (!category || !allowedCategories.includes(category)) {
    errors.push(`Category must be one of: ${allowedCategories.join(", ")}.`);
  }

  if (!subcategory || typeof subcategory !== "string" || subcategory.trim().length < 2 || subcategory.trim().length > 100) {
    errors.push("Subcategory / specialty is required (2-100 characters).");
  }

  if (!city || typeof city !== "string" || city.trim().length < 2) {
    errors.push("City is required.");
  }

  if (!locationAddress || typeof locationAddress !== "string" || locationAddress.trim().length < 5 || locationAddress.trim().length > 300) {
    errors.push("Full address is required (5-300 characters).");
  }

  if (!phone || typeof phone !== "string" || !PHONE_REGEX.test(phone.trim())) {
    errors.push("Phone number is invalid. Please use a valid format (e.g. +91 98765 43210).");
  }

  if (whatsapp && (typeof whatsapp !== "string" || !PHONE_REGEX.test(whatsapp.trim()))) {
    errors.push("WhatsApp number is invalid. Please use a valid format (e.g. +91 98765 43210).");
  }

  if (!pricing || typeof pricing !== "string" || pricing.trim().length < 2 || pricing.trim().length > 150) {
    errors.push("Pricing / rate details are required (e.g. INR 1500 per tour).");
  }

  if (!imageUrl || typeof imageUrl !== "string" || !isValidHttpUrl(imageUrl)) {
    errors.push("A valid Image URL (starting with http:// or https://) is required.");
  }

  if (!description || typeof description !== "string" || description.trim().length < 20 || description.trim().length > 1000) {
    errors.push("Description must be between 20 and 1000 characters to verify services.");
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

/**
 * Get all listings (supports city_id and category filters)
 */
export const getListings = async (req, res) => {
  try {
    const { cityId, category } = req.query;
    let query = supabase
      .from("directory_listings")
      .select("*")
      .order("priority", { ascending: false })
      .order("title", { ascending: true });

    if (cityId) {
      query = query.eq("city_id", cityId.toLowerCase());
    }
    if (category && category !== "All") {
      query = query.eq("category", category);
    }

    const { data, error } = await query;
    if (error) throw error;
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * Create a new business directory listing and notify via EmailJS
 */
export const createListing = async (req, res) => {
  try {
    const {
      businessName,
      category,
      subcategory,
      city,
      locationAddress,
      phone,
      whatsapp,
      pricing,
      imageUrl,
      description,
    } = req.body;

    const validation = validateListingData(req.body);
    if (!validation.isValid) {
      return res.status(400).json({
        error: "Validation failed",
        details: validation.errors
      });
    }

    const normalizedCityId = city.trim().toLowerCase().replace(/\s+/g, "-");
    const cleanPhone = phone.trim();
    const cleanWhatsapp = whatsapp?.trim() || cleanPhone;

    // Insert listing into Supabase table
    const { data, error } = await supabase
      .from("directory_listings")
      .insert([{
        city_id: normalizedCityId,
        title: businessName.trim(),
        category,
        subcategory: subcategory.trim(),
        rating: 5.0,
        location_address: locationAddress.trim(),
        contact_phone: cleanPhone,
        whatsapp: cleanWhatsapp,
        description: description.trim(),
        pricing: pricing.trim(),
        image_url: imageUrl.trim(),
        is_verified: false
      }])
      .select();

    if (error) throw error;

    if (process.env.ENABLE_REDIS === "true" && redisClient) {
      redisClient.del(["/api/listings", `/api/listings?cityId=${normalizedCityId}`]).catch((err) => {
        console.error("Failed to invalidate listings cache:", err);
      });
    }

    // Send email using EmailJS if configured
    try {
      const serviceId = process.env.EMAILJS_LISTING_SERVICE_ID;
      const templateId = process.env.EMAILJS_LISTING_TEMPLATE_ID;
      const publicKey = process.env.EMAILJS_LISTING_PUBLIC_KEY;

      if (serviceId && templateId && publicKey) {
        const requestBody = {
          service_id: serviceId,
          template_id: templateId,
          user_id: publicKey,
          template_params: {
            businessName: businessName.trim(),
            category,
            subcategory: subcategory.trim(),
            city: normalizedCityId,
            locationAddress: locationAddress.trim(),
            phone: cleanPhone,
            whatsapp: cleanWhatsapp,
            pricing: pricing.trim(),
            imageUrl: imageUrl.trim(),
            description: description.trim(),
          },
        };
        if (process.env.EMAILJS_LISTING_PRIVATE_KEY) {
          requestBody.accessToken = process.env.EMAILJS_LISTING_PRIVATE_KEY;
        }
        await fetch("https://api.emailjs.com/api/v1.0/email/send", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(requestBody),
        });
      }
    } catch (emailErr) {
      console.error("EmailJS notification error:", emailErr);
    }

    res.status(201).json(data[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * Get a specific listing by ID
 */
export const getListingById = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("directory_listings")
      .select("*")
      .eq("id", req.params.id)
      .single();

    if (error) {
      if (error.code === "PGRST116") {
        return res.status(404).json({ error: "Listing not found" });
      }
      throw error;
    }
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
