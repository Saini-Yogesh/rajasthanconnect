import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { Compass } from "lucide-react";
import { fetchJson } from "../../config/api.js";
import "./CultureDetail.css";
import useSEO from "../../hooks/useSEO";
import { buildCultureSEO } from "../../utils/seo";
import ReviewsSection from "../../components/ui/ReviewsSection/ReviewsSection";

export default function CultureDetail() {
  const { id } = useParams();
  const [topic, setTopic] = useState(null);
  const [allCities, setAllCities] = useState([]);
  const [allFestivals, setAllFestivals] = useState([]);
  const [loading, setLoading] = useState(true);

  useSEO(buildCultureSEO(topic, id));

  useEffect(() => {
    setLoading(true);
    Promise.all([
      fetchJson(`/api/culture/${id}`),
      fetchJson("/api/cities").catch(() => []),
      fetchJson("/api/festivals").catch(() => []),
    ])
      .then(([topicData, citiesData, festsData]) => {
        setTopic(topicData);
        setAllCities(citiesData || []);
        setAllFestivals(festsData || []);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to load culture details:", err);
        setLoading(false);
      });
  }, [id]);

  const relatedCities = allCities.filter((c) =>
    topic?.related_city_ids?.includes(c.id),
  );
  
  const relatedFestivals = allFestivals.filter((f) =>
    topic?.related_festival_ids?.includes(f.id),
  );

  if (loading) {
    return (
      <div className="cultureLoading">
        <Compass className="spinner" size={48} />
        <p>Unfolding cultural archives...</p>
      </div>
    );
  }

  if (!topic) {
    return (
      <div className="cultureNotFound">
        <h2>Culture Topic Not Found</h2>
        <p>This chapter of cultural heritage is not documented in the archives yet.</p>
        <Link to="/history-culture" className="btnHome">
          Back to History & Culture
        </Link>
      </div>
    );
  }

  return (
    <div className="cultureDetailPage">
      <header className="cultureDetailHeader">
        <div className="headerContent">
          <Link to="/history-culture" className="homeBreadcrumb">
            ← Return to History & Culture Hub
          </Link>
          <h1>{topic.title}</h1>
          <span className="categoryBadge">{topic.category}</span>
        </div>
      </header>

      <section className="cultureDetailBody">
        <div className="cultureDetailGrid">
          <div className="cultureLeft">
            <div
              className="cultureHeroImage"
              style={{
                backgroundImage: `url(${topic.image_url || topic.imageUrl || "https://images.unsplash.com/photo-1612196808214-b8e1d6145a8c?auto=format&fit=crop&w=800&q=80"})`,
              }}
            />

            <div className="cardBlock">
              <h2>Historical Context & Overview</h2>
              <p>{topic.description}</p>
            </div>

            {topic.details && Object.keys(topic.details).length > 0 && (
              <div className="cardBlock">
                <h2>Fine Details & Characteristics</h2>
                <div className="detailsGrid">
                  {Object.entries(topic.details).map(([key, val]) => (
                    <div className="detailsRow" key={key}>
                      <strong>{key.replace(/_/g, " ")}:</strong>
                      <span className="valText">
                        {Array.isArray(val) ? val.join(", ") : val}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="cultureRight">
            <div className="stickySidebar">
              {/* Connected entities Card */}
              {(relatedCities.length > 0 || relatedFestivals.length > 0) && (
                <div className="quickInfoCard">
                  <h3>Cultural Connections</h3>
                  
                  {relatedCities.length > 0 && (
                    <div className="connRow">
                      <span className="connLabel">📍 Prominent Regions / Hubs:</span>
                      <div className="connList">
                        {relatedCities.map((c) => (
                          <Link to={`/cities/${c.id}`} className="connLink" key={c.id}>
                            {c.name}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  {relatedFestivals.length > 0 && (
                    <div className="connRow">
                      <span className="connLabel">🎉 Associated Festivals:</span>
                      <div className="connList">
                        {relatedFestivals.map((f) => (
                          <Link to={`/festivals/${f.id}`} className="connLink" key={f.id}>
                            {f.title}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* REVIEWS BLOCK */}
              <ReviewsSection itemId={id} itemType="culture" />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
