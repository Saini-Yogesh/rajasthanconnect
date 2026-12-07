import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Compass, MapPin, ArrowRight } from "lucide-react";

const KINGDOMS = [
  { id: "all", label: "All Kingdoms" },
  { id: "Dhundhar", label: "Dhundhar" },
  { id: "Marwar", label: "Marwar" },
  { id: "Mewar", label: "Mewar" },
  { id: "Hadoti", label: "Hadoti" },
  { id: "Jangladesh", label: "Bikaner & Shekhawati" },
];

const MAP_CITIES = [
  {
    id: "jaipur",
    name: "Jaipur",
    kingdom: "Dhundhar",
    x: 71.8,
    y: 46,
    tagline: "The Pink City · Kachwaha Capital",
    desc: "Amber Fort, Hawa Mahal, Jantar Mantar, and vibrant Johari Bazaar.",
  },
  {
    id: "alwar",
    name: "Alwar",
    kingdom: "Dhundhar",
    x: 81.4,
    y: 37,
    tagline: "Matsya Kingdom · Tiger Reserve",
    desc: "Bala Qila, Sariska Tiger Reserve, and haunted Bhangarh Fort.",
  },
  {
    id: "bharatpur",
    name: "Bharatpur",
    kingdom: "Dhundhar",
    x: 91.3,
    y: 41.7,
    tagline: "Eastern Gateway · Bird Sanctuary",
    desc: "UNESCO Keoladeo National Park and unconquered Lohagarh Fort.",
  },
  {
    id: "jodhpur",
    name: "Jodhpur",
    kingdom: "Marwar",
    x: 40.3,
    y: 55.4,
    tagline: "The Blue City · Rathore Capital",
    desc: "Towering Mehrangarh Fort, Umaid Bhawan Palace, and blue-washed lanes.",
  },
  {
    id: "jaisalmer",
    name: "Jaisalmer",
    kingdom: "Marwar",
    x: 16.2,
    y: 45.9,
    tagline: "The Golden City · Bhati Kingdom",
    desc: "Living Sonar Qila fort, carved Patwon Ki Haveli, and Sam Sand Dunes.",
  },
  {
    id: "nagaur",
    name: "Nagaur",
    kingdom: "Marwar",
    x: 48.6,
    y: 42,
    tagline: "Sufi Heritage · Ahhichatragarh",
    desc: "12th-century Nagaur Fort, Tarkeen Dargah, and historic cattle fair.",
  },
  {
    id: "pushkar",
    name: "Pushkar",
    kingdom: "Marwar",
    x: 53.5,
    y: 49.5,
    tagline: "Sacred Tirtha · Brahma Temple",
    desc: "Holy Pushkar Lake, 52 bathing ghats, and the iconic Camel Fair.",
  },
  {
    id: "ajmer",
    name: "Ajmer",
    kingdom: "Marwar",
    x: 59.5,
    y: 54,
    tagline: "Chauhan Heartland · Sufi Shrine",
    desc: "Ajmer Sharif Dargah, Ana Sagar Lake, and Taragarh Hill Fort.",
  },
  {
    id: "udaipur",
    name: "Udaipur",
    kingdom: "Mewar",
    x: 48.2,
    y: 78.5,
    tagline: "City of Lakes · Mewar Capital",
    desc: "Grand City Palace, Lake Pichola, Jag Mandir, and Monsoon Palace.",
  },
  {
    id: "chittorgarh",
    name: "Chittorgarh",
    kingdom: "Mewar",
    x: 58.6,
    y: 74.3,
    tagline: "Citadel of Rajput Valour",
    desc: "India's largest fort, Vijay Stambh, and tales of Rani Padmini.",
  },
  {
    id: "mount-abu",
    name: "Mount Abu",
    kingdom: "Mewar",
    x: 36.8,
    y: 78.4,
    tagline: "Aravalli Hill Oasis",
    desc: "Marble Dilwara Jain Temples, Nakki Lake, and Guru Shikhar peak.",
  },
  {
    id: "kota",
    name: "Kota",
    kingdom: "Hadoti",
    x: 73.5,
    y: 70.5,
    tagline: "Hadoti Capital · Chambal River",
    desc: "Garh Palace, Seven Wonders Park, and Chambal Riverfront.",
  },
  {
    id: "bundi",
    name: "Bundi",
    kingdom: "Hadoti",
    x: 67.5,
    y: 64.5,
    tagline: "City of Stepwells & Murals",
    desc: "Taragarh Fort, Raniji ki Baori stepwell, and miniature paintings.",
  },
  {
    id: "sawai-madhopur",
    name: "Sawai Madhopur",
    kingdom: "Hadoti",
    x: 78.1,
    y: 58.5,
    tagline: "Ranthambore Tiger Kingdom",
    desc: "UNESCO Ranthambore Fort and wild Bengal tiger safaris.",
  },
  {
    id: "bikaner",
    name: "Bikaner",
    kingdom: "Jangladesh",
    x: 43.6,
    y: 30.4,
    tagline: "Camel Country · Junagarh Fort",
    desc: "Unconquered Junagarh Fort, Karni Mata Temple, and famous Bhujia.",
  },
  {
    id: "sikar",
    name: "Sikar",
    kingdom: "Jangladesh",
    x: 64.4,
    y: 36.2,
    tagline: "Shekhawati Open-Air Art Gallery",
    desc: "Painted fresco havelis, Khatu Shyamji Temple, and Harshnath hills.",
  },
];

export default function InteractiveMap({ hoveredCity, setHoveredCity }) {
  const [selectedKingdom, setSelectedKingdom] = useState("all");
  const [selectedCity, setSelectedCity] = useState(MAP_CITIES[0]);

  const visibleCities =
    selectedKingdom === "all"
      ? MAP_CITIES
      : MAP_CITIES.filter((c) => c.kingdom === selectedKingdom);

  const activeCity = hoveredCity || selectedCity;

  return (
    <div className="hubCard mapPortalCard">
      <div className="cardHeader">
        <Compass className="headerIcon" />
        <h3>Interactive Kingdoms Map</h3>
        <p>
          Filter by historic kingdom and tap or hover any node to explore 16 royal capitals.
        </p>
      </div>

      {/* Kingdom Filter Pills */}
      <div className="mapKingdomFilters" role="tablist" aria-label="Filter by Rajasthan kingdom">
        {KINGDOMS.map((k) => (
          <button
            key={k.id}
            type="button"
            role="tab"
            aria-selected={selectedKingdom === k.id}
            className={`mapFilterPill ${selectedKingdom === k.id ? "active" : ""}`}
            onClick={() => {
              setSelectedKingdom(k.id);
              const firstInGroup =
                k.id === "all"
                  ? MAP_CITIES[0]
                  : MAP_CITIES.find((c) => c.kingdom === k.id);
              if (firstInGroup) {
                setSelectedCity(firstInGroup);
                setHoveredCity(firstInGroup);
              }
            }}
          >
            {k.label}
          </button>
        ))}
      </div>

      <div className="rajasthanMapCanvas">
        <div className="mapBackground"></div>

        <div className="rajasthanMapStage">
          <img
            src="/images/rajasthan-map.png"
            alt="Map of Rajasthan"
            width="998"
            height="811"
            className="rajasthanMapImg"
            loading="lazy"
          />

          {visibleCities.map((city) => {
            const isActive = activeCity?.id === city.id;
            return (
              <button
                type="button"
                key={city.id}
                className={`mapPin ${isActive ? "is-active" : ""}`}
                style={{ left: `${city.x}%`, top: `${city.y}%` }}
                aria-label={`Preview ${city.name}, ${city.kingdom}`}
                onMouseEnter={() => setHoveredCity(city)}
                onMouseLeave={() => setHoveredCity(null)}
                onClick={() => {
                  setSelectedCity(city);
                  setHoveredCity(city);
                }}
              >
                <MapPin size={20} className="pinIcon" />
                <span className="pinPulse"></span>
                <span className="pinLabel">{city.name}</span>
              </button>
            );
          })}
        </div>

        {activeCity && (
          <div className="mapPopup" aria-live="polite">
            <div className="mapPopupTop">
              <div>
                <h4>{activeCity.name}</h4>
                <span className="popupTagline">{activeCity.tagline}</span>
              </div>
              <span className="popupKingdomBadge">{activeCity.kingdom}</span>
            </div>
            <p>{activeCity.desc}</p>
            <div className="mapPopupActions">
              <Link to={`/cities/${activeCity.id}`} className="popupLinkBtn">
                Explore {activeCity.name} <ArrowRight size={14} />
              </Link>
              <Link to="/cities" className="popupAllLink">
                All 48+ Cities
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
