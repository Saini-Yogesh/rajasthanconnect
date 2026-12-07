import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { Compass } from "lucide-react";
import { fetchJson } from "../../config/api.js";
import "./RulerDetail.css";
import useSEO from "../../hooks/useSEO";
import { buildRulerSEO } from "../../utils/seo";
import ReviewsSection from "../../components/ui/ReviewsSection/ReviewsSection";

export default function RulerDetail() {
  const { id } = useParams();
  const [ruler, setRuler] = useState(null);
  const [allCities, setAllCities] = useState([]);
  const [allPlaces, setAllPlaces] = useState([]);
  const [loading, setLoading] = useState(true);

  useSEO(buildRulerSEO(ruler, id));

  useEffect(() => {
    setLoading(true);
    Promise.all([
      fetchJson(`/api/history/${id}`),
      fetchJson("/api/cities").catch(() => []),
      fetchJson("/api/places").catch(() => []),
    ])
      .then(([rulerData, citiesData, placesData]) => {
        setRuler(rulerData);
        setAllCities(citiesData || []);
        setAllPlaces(placesData || []);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to load ruler details:", err);
        setLoading(false);
      });
  }, [id]);

  const relatedCities = allCities.filter((c) =>
    ruler?.related_city_ids?.includes(c.id),
  );

  const relatedPlaces = allPlaces.filter((p) =>
    ruler?.related_place_ids?.includes(p.id),
  );

  if (loading) {
    return (
      <div className="rulerLoading">
        <Compass className="spinner" size={48} />
        <p>Uncovering royal scripts and battle records...</p>
      </div>
    );
  }

  if (!ruler) {
    return (
      <div className="rulerNotFound">
        <h2>Ruler Biography Not Found</h2>
        <p>This chapter of history is not logged in the database yet.</p>
        <Link to="/history-culture" className="btnHome">
          Back to History & Culture
        </Link>
      </div>
    );
  }

  return (
    <div className="rulerDetailPage">
      <header className="rulerDetailHeader">
        <div className="headerContent">
          <Link to="/history-culture" className="homeBreadcrumb">
            ← Return to History & Culture Hub
          </Link>
          <h1>{ruler.name}</h1>
          <div className="headerMeta">
            <span>👑 Dynasty: {ruler.dynasty}</span>
            <span>📅 Reign: {ruler.reign_period || ruler.reignPeriod}</span>
          </div>
        </div>
      </header>

      <section className="rulerDetailBody">
        <div className="rulerDetailGrid">
          <div className="rulerLeft">
            <div
              className="rulerHeroImage"
              style={{
                backgroundImage: `url(${ruler.image_url || ruler.imageUrl || "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=80"})`,
              }}
            />

            <div className="cardBlock">
              <h2>Biography & Historical Legacy</h2>
              <p>{ruler.biography}</p>
            </div>

            {ruler.achievements && ruler.achievements.length > 0 && (
              <div className="cardBlock">
                <h2>Key Achievements & Contributions</h2>
                <ul className="achievementsList">
                  {ruler.achievements.map((ach, idx) => (
                    <li key={idx}>{ach}</li>
                  ))}
                </ul>
              </div>
            )}

            {ruler.battles && ruler.battles.length > 0 && (
              <div className="cardBlock">
                <h2>Historic Battles & Conflicts</h2>
                <div className="battlesBlockList">
                  {ruler.battles.map((battle, idx) => (
                    <div className="battleItemRow" key={idx}>
                      <strong>🗡️ {battle.name || battle.title}</strong>
                      <p>{battle.description || battle.details}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="rulerRight">
            <div className="stickySidebar">
              {/* Connected entities Card */}
              {(relatedCities.length > 0 || relatedPlaces.length > 0) && (
                <div className="quickInfoCard">
                  <h3>Historical Connections</h3>
                  
                  {relatedCities.length > 0 && (
                    <div className="connRow">
                      <span className="connLabel">📍 Capital / Dynastic Cities:</span>
                      <div className="connList">
                        {relatedCities.map((c) => (
                          <Link to={`/cities/${c.id}`} className="connLink" key={c.id}>
                            {c.name}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  {relatedPlaces.length > 0 && (
                    <div className="connRow">
                      <span className="connLabel">🏰 Associated Forts & Palaces:</span>
                      <div className="connList">
                        {relatedPlaces.map((p) => (
                          <Link to={`/places/${p.id}`} className="connLink" key={p.id}>
                            {p.title}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* REVIEWS BLOCK */}
              <ReviewsSection itemId={id} itemType="ruler" />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
