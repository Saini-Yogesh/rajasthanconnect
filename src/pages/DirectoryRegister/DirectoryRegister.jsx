import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Store, ArrowLeft, ShieldCheck, CheckCircle } from "lucide-react";
import { API_BASE_URL, fetchJson } from "../../config/api.js";
import "./DirectoryRegister.css";
import useSEO from "../../hooks/useSEO";

const SUBCATEGORY_OPTIONS = {
  Guides: ["Heritage Walking Guide", "Certified Tour Guide", "Desert Safari Guide", "Wildlife & Birding Guide", "Food & Culture Walk Host"],
  Hotels: ["Heritage Hotel", "Luxury Hotel", "Haveli Homestay", "Desert Camp", "Boutique Stay"],
  Restaurants: ["Traditional Rajasthani Cuisine", "Traditional Sweets", "Rooftop Dining", "Heritage Cafe", "Street Food & Thali"],
  Shops: ["Jewelry Bazaar", "Handicrafts Bazaar", "Handicrafts and Souvenirs", "Textiles & Block Print", "Blue Pottery & Art"],
  Transport: ["Private Cab & Driver", "Heritage Car Rental", "Airport / Station Transfer", "Multi-Day Rajasthan Tour Taxi"],
};

const FALLBACK_CITIES = [
  { id: "jaipur", name: "Jaipur" },
  { id: "jodhpur", name: "Jodhpur" },
  { id: "udaipur", name: "Udaipur" },
  { id: "jaisalmer", name: "Jaisalmer" },
  { id: "bikaner", name: "Bikaner" },
  { id: "ajmer", name: "Ajmer" },
  { id: "pushkar", name: "Pushkar" },
  { id: "mount-abu", name: "Mount Abu" },
];

export default function DirectoryRegister() {
  useSEO({
    title: "Register Your Local Business / Guide Service — Rajasthan Connect",
    description: "Are you a tour guide, driver, hotel owner, or artisan in Rajasthan? List your service on Rajasthan Connect to connect with travelers directly.",
    keywords: "register business Rajasthan, list tour guide Rajasthan, tourist service directory",
    url: `${window.location.origin}/directory/register`
  });

  const [cities, setCities] = useState(FALLBACK_CITIES);
  const [businessName, setBusinessName] = useState("");
  const [category, setCategory] = useState("Guides");
  const [subcategory, setSubcategory] = useState(SUBCATEGORY_OPTIONS.Guides[0]);
  const [customSubcategory, setCustomSubcategory] = useState("");
  const [city, setCity] = useState("jaipur");
  const [locationAddress, setLocationAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [pricing, setPricing] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    fetchJson("/api/cities")
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          const sorted = [...data].sort((a, b) => a.name.localeCompare(b.name));
          setCities(sorted);
        }
      })
      .catch(() => {});
  }, []);

  const handleCategoryChange = (nextCategory) => {
    setCategory(nextCategory);
    const options = SUBCATEGORY_OPTIONS[nextCategory] || [];
    setSubcategory(options[0] || "Other");
    setCustomSubcategory("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const resolvedSubcategory = subcategory === "Other" ? customSubcategory.trim() : subcategory;

    if (!businessName.trim() || !resolvedSubcategory || !city || !locationAddress.trim() || !phone.trim() || !pricing.trim() || !imageUrl.trim() || !description.trim()) {
      setErrorMsg("Please fill in all required listing fields.");
      return;
    }

    setSubmitting(true);
    setErrorMsg("");
    setMessage("");

    fetch(`${API_BASE_URL}/api/listings`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        businessName: businessName.trim(),
        category,
        subcategory: resolvedSubcategory,
        city,
        locationAddress: locationAddress.trim(),
        phone: phone.trim(),
        whatsapp: whatsapp.trim() || phone.trim(),
        pricing: pricing.trim(),
        imageUrl: imageUrl.trim(),
        description: description.trim(),
      }),
    })
      .then(async (res) => {
        if (!res.ok) {
          let errMsg = "Registration failed";
          try {
            const errData = await res.json();
            if (errData.details && Array.isArray(errData.details)) {
              errMsg = errData.details.join(" ");
            } else if (errData.error) {
              errMsg = errData.error;
            }
          } catch {}
          throw new Error(errMsg);
        }
        return res.json();
      })
      .then(() => {
        setBusinessName("");
        setCategory("Guides");
        setSubcategory(SUBCATEGORY_OPTIONS.Guides[0]);
        setCustomSubcategory("");
        setCity("jaipur");
        setLocationAddress("");
        setPhone("");
        setWhatsapp("");
        setPricing("");
        setImageUrl("");
        setDescription("");
        setMessage(
          "Success! Your business has been registered and is pending admin verification."
        );
        setSubmitting(false);
      })
      .catch((err) => {
        console.error(err);
        setErrorMsg(
          err.message ||
            "Failed to connect to the database. Please try again."
        );
        setSubmitting(false);
      });
  };

  const subcategoryChoices = SUBCATEGORY_OPTIONS[category] || [];

  return (
    <div className="directoryRegisterPage">
      <div className="registerContainer">
        {/* Back Link */}
        <Link to="/directory" className="backToDirLink">
          <ArrowLeft size={16} /> Back to Directory Explorer
        </Link>

        <div className="registerLayout">
          {/* Info Card */}
          <div className="registerInfoCol">
            <div className="registerInfoCard">
              <Store className="infoIcon" size={40} />
              <h2>Expand Your Reach in Rajasthan</h2>
              <p>
                Rajasthan Connect is a digital guide used by thousands of heritage travelers. We support local businesses, guides, and hosts to preserve community-driven tourism.
              </p>

              <div className="benefitPoints">
                <div className="benefitItem">
                  <CheckCircle size={18} className="benefitIcon" />
                  <div>
                    <h4>100% Free Listing</h4>
                    <p>No commissions or registration fees. Direct customer interaction.</p>
                  </div>
                </div>
                <div className="benefitItem">
                  <CheckCircle size={18} className="benefitIcon" />
                  <div>
                    <h4>Verified Badging</h4>
                    <p>Verified listings get a checkmark badge to build credibility.</p>
                  </div>
                </div>
                <div className="benefitItem">
                  <CheckCircle size={18} className="benefitIcon" />
                  <div>
                    <h4>Interactive Reviews</h4>
                    <p>Receive feedback and ratings from verified travelers directly.</p>
                  </div>
                </div>
              </div>

              <div className="noticeBox">
                <ShieldCheck size={18} className="noticeIcon" />
                <p>All listings undergo manual admin verification to ensure genuine contact details and quality guidelines are met.</p>
              </div>
            </div>
          </div>

          {/* Form Card */}
          <div className="registerFormCol">
            <div className="registerFormCard">
              <h3>Register Your Services</h3>
              <p className="formSubtitle">All fields marked with * are required for directory approval.</p>

              {message && <div className="successNotify">{message}</div>}
              {errorMsg && <div className="errorNotify">{errorMsg}</div>}

              <form onSubmit={handleSubmit} className="registerInputsForm">
                <div className="formGroup">
                  <label>Business or Guide Name *</label>
                  <input
                    type="text"
                    className="formInput"
                    placeholder="e.g. Rajput Walking Tours"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    minLength={3}
                    maxLength={100}
                    required
                  />
                </div>

                <div className="formRow">
                  <div className="formGroup">
                    <label>Service Category *</label>
                    <select
                      className="formInput"
                      value={category}
                      onChange={(e) => handleCategoryChange(e.target.value)}
                      required
                    >
                      <option value="Guides">Tour Guide / Walk Host</option>
                      <option value="Hotels">Haveli / Homestay / Hotel</option>
                      <option value="Restaurants">Traditional Restaurant / Cafe</option>
                      <option value="Shops">Handicrafts / Art Shop</option>
                      <option value="Transport">Driver / Taxi Operator</option>
                    </select>
                  </div>

                  <div className="formGroup">
                    <label>Specialty / Subcategory *</label>
                    <select
                      className="formInput"
                      value={subcategory}
                      onChange={(e) => setSubcategory(e.target.value)}
                      required
                    >
                      {subcategoryChoices.map((opt) => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                      <option value="Other">Other (Specify below)</option>
                    </select>
                  </div>
                </div>

                {subcategory === "Other" && (
                  <div className="formGroup">
                    <label>Specify Subcategory *</label>
                    <input
                      type="text"
                      className="formInput"
                      placeholder="e.g. Puppet Show Artist, Camel Safari"
                      value={customSubcategory}
                      onChange={(e) => setCustomSubcategory(e.target.value)}
                      minLength={2}
                      maxLength={100}
                      required
                    />
                  </div>
                )}

                <div className="formRow">
                  <div className="formGroup">
                    <label>City Hub *</label>
                    <select
                      className="formInput"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      required
                    >
                      {cities.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="formGroup">
                    <label>Pricing / Rate *</label>
                    <input
                      type="text"
                      className="formInput"
                      placeholder="e.g. INR 1500 per tour / INR 4000 per night"
                      value={pricing}
                      onChange={(e) => setPricing(e.target.value)}
                      minLength={2}
                      maxLength={150}
                      required
                    />
                  </div>
                </div>

                <div className="formGroup">
                  <label>Full Street / Area Address *</label>
                  <input
                    type="text"
                    className="formInput"
                    placeholder="e.g. Johari Bazaar, Old City, Jaipur, Rajasthan 302003"
                    value={locationAddress}
                    onChange={(e) => setLocationAddress(e.target.value)}
                    minLength={5}
                    maxLength={300}
                    required
                  />
                </div>

                <div className="formRow">
                  <div className="formGroup">
                    <label>Contact Phone Number *</label>
                    <input
                      type="tel"
                      className="formInput"
                      placeholder="e.g. +91 98765 43210"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                    />
                  </div>

                  <div className="formGroup">
                    <label>WhatsApp Number</label>
                    <input
                      type="tel"
                      className="formInput"
                      placeholder="Same as phone if left blank"
                      value={whatsapp}
                      onChange={(e) => setWhatsapp(e.target.value)}
                    />
                  </div>
                </div>

                <div className="formGroup">
                  <label>Image Link (URL only) *</label>
                  <input
                    type="url"
                    className="formInput"
                    placeholder="https://images.pexels.com/photos/... or your website image link"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    required
                  />
                  <small className="inputHelp">Paste a direct image link (https://...). File uploads are not supported.</small>
                </div>

                <div className="formGroup">
                  <label>Description of Services &amp; Experience *</label>
                  <textarea
                    className="formTextarea"
                    rows="5"
                    placeholder="Describe your tours, languages spoken, homestay details, transport vehicle, or shop specialties (20-1000 characters)..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    minLength={20}
                    maxLength={1000}
                    required
                  ></textarea>
                </div>

                <button type="submit" className="submitBtn" disabled={submitting}>
                  {submitting ? "Submitting Registration..." : "Submit Service for Approval"}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
