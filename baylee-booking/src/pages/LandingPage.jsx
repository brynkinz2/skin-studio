import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getAddOns, getServices } from "../mockData.js";

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export default function LandingPage() {
  const [services, setServices] = useState([]);
  const [addOns, setAddOns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([getServices(), getAddOns("facial")])
      .then(([serviceList, addOnList]) => {
        if (!active) return;
        setServices(serviceList);
        setAddOns(addOnList);
      })
      .catch(() => {
        if (active) setError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <section className="landing-hero">
        <div className="landing-hero__copy">
          <p className="eyebrow">Your moment to feel renewed</p>
          <h1>Care that brings you back to yourself.</h1>
          <p className="landing-hero__description">
            Thoughtful skincare and beauty rituals, tailored to the way you want to feel.
          </p>
          <Link className="button-primary" to="/book">Book your visit</Link>
          <div className="landing-hero__note">
            <span aria-hidden="true">✳</span> Personal care, in a calm space
          </div>
        </div>
        <div className="landing-hero__image" role="img" aria-label="Soft, sunlit skincare studio">
          <div className="landing-hero__image-caption">A little time, just for you</div>
        </div>
      </section>

      <section className="landing-section page-container" aria-labelledby="services-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow">A thoughtful menu</p>
            <h2 id="services-title">Treatments, made personal</h2>
          </div>
          <p>Every visit begins with a moment to understand what your skin needs today.</p>
        </div>

        {loading && <p role="status">Loading treatments…</p>}
        {error && <p className="status-message status-message--error" role="alert">Treatments are unavailable right now. Please try again shortly.</p>}
        {!loading && !error && (
          <div className="service-grid">
            {services.map((service) => (
              <article className="service-card" key={service.id}>
                <div className="service-card__topline">
                  <span>{String(service.duration_minutes)} min</span>
                  <span>{currency.format(service.price_cents / 100)}</span>
                </div>
                <h3>{service.name}</h3>
                <p>{service.description}</p>
                <Link className="text-link" to={`/book?service=${service.id}`}>
                  Choose this treatment <span aria-hidden="true">→</span>
                </Link>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="add-on-band" aria-labelledby="add-ons-title">
        <div className="page-container add-on-band__inner">
          <div>
            <p className="eyebrow">Make it yours</p>
            <h2 id="add-ons-title">A little extra care</h2>
            <p>Enhance your facial with a finishing touch chosen for your skin.</p>
          </div>
          {loading ? (
            <p role="status">Loading enhancements…</p>
          ) : error ? (
            <p className="status-message status-message--error" role="alert">Enhancements are unavailable right now.</p>
          ) : (
            <ul className="add-on-list">
              {addOns.map((addOn) => (
                <li key={addOn.id}>
                  <span>{addOn.name}</span>
                  <span>+{currency.format(addOn.price_cents / 100)}</span>
                </li>
              ))}
            </ul>
          )}
          <Link className="button-secondary" to="/book">Explore the booking flow</Link>
        </div>
      </section>

      <section className="about-section page-container">
        <div className="about-section__photo" role="img" aria-label="A peaceful treatment room with warm natural light" />
        <div className="about-section__copy">
          <p className="eyebrow">A note from Baylee</p>
          <h2>Beauty that feels like you.</h2>
          <p>
            BayleeSkinStudio is a welcoming place to slow down, feel cared for, and build a routine that works for real life. Each treatment is thoughtful, unhurried, and centered on you.
          </p>
          <Link className="text-link" to="/book">Find your next favorite ritual <span aria-hidden="true">→</span></Link>
        </div>
      </section>
    </>
  );
}
