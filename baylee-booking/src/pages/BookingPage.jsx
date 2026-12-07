import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { getAddOns, getAvailableSlots, getServices } from "../mockData.js";

const stepNames = ["Service", "Enhancements", "Date & time", "Your details", "Confirmed"];
const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

function localDateString(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatTime(date) {
  return new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" }).format(date);
}

export default function BookingPage() {
  const [searchParams] = useSearchParams();
  const [services, setServices] = useState([]);
  const [addOns, setAddOns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [step, setStep] = useState(0);
  const [serviceId, setServiceId] = useState(searchParams.get("service") || "");
  const [selectedAddOnIds, setSelectedAddOnIds] = useState([]);
  const [date, setDate] = useState("");
  const [slots, setSlots] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [slot, setSlot] = useState(null);
  const [clientName, setClientName] = useState("");
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    let active = true;
    getServices()
      .then((items) => {
        if (active) setServices(items);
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

  useEffect(() => {
    if (!serviceId) {
      setAddOns([]);
      return;
    }
    let active = true;
    getAddOns(serviceId)
      .then((items) => {
        if (active) {
          setAddOns(items);
          setSelectedAddOnIds((ids) => ids.filter((id) => items.some((item) => item.id === id)));
        }
      })
      .catch(() => {
        if (active) setError(true);
      });
    return () => {
      active = false;
    };
  }, [serviceId]);

  useEffect(() => {
    if (!date || !serviceId) {
      setSlots([]);
      return;
    }
    let active = true;
    setSlotsLoading(true);
    getAvailableSlots(date, serviceId, selectedAddOnIds)
      .then((availableSlots) => {
        if (active) {
          setSlots(availableSlots);
          if (slot && !availableSlots.some((item) => item.getTime() === slot.getTime())) setSlot(null);
        }
      })
      .catch(() => {
        if (active) setError(true);
      })
      .finally(() => {
        if (active) setSlotsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [date, serviceId, selectedAddOnIds]);

  const selectedService = services.find((service) => service.id === serviceId);
  const selectedAddOns = addOns.filter((addOn) => selectedAddOnIds.includes(addOn.id));
  const totalPrice = (selectedService?.price_cents || 0) + selectedAddOns.reduce((sum, item) => sum + item.price_cents, 0);
  const totalMinutes = (selectedService?.duration_minutes || 0) + selectedAddOns.reduce((sum, item) => sum + item.extra_minutes, 0);
  const deposit = Math.round(totalPrice * 0.25);
  const minimumDate = useMemo(() => localDateString(new Date()), []);

  function toggleAddOn(id) {
    setSelectedAddOnIds((current) => current.includes(id)
      ? current.filter((item) => item !== id)
      : [...current, id]);
  }

  function advance() {
    if (step === 0 && !selectedService) return;
    if (step === 2 && (!date || !slot)) return;
    if (step === 3 && (!clientName.trim() || !email.trim())) return;
    if (step === 3) {
      // Replace this local confirmation with the login prompt and Firestore appointment write.
      setSubmitted(true);
    }
    setStep((current) => Math.min(current + 1, stepNames.length - 1));
  }

  const canContinue = step === 0
    ? Boolean(selectedService)
    : step === 2
      ? Boolean(date && slot)
      : step === 3
        ? Boolean(clientName.trim() && email.trim())
        : true;

  return (
    <div className="page-container booking-page">
      <div className="booking-heading">
        <p className="eyebrow">A visit, made for you</p>
        <h1>Book an appointment</h1>
        <p>Choose your treatment and we’ll take care of the details together.</p>
      </div>

      <div className="booking-progress" aria-label={`Step ${step + 1} of ${stepNames.length}: ${stepNames[step]}`}>
        {stepNames.map((name, index) => (
          <div className={`booking-progress__step${index <= step ? " is-current" : ""}`} key={name}>
            <span>{index + 1}</span>
            <small>{name}</small>
          </div>
        ))}
      </div>

      {error && <p className="status-message status-message--error" role="alert">Something went wrong loading booking options. Please refresh and try again.</p>}

      <div className="booking-layout">
        <section className="booking-panel" aria-live="polite">
          {loading ? (
            <p role="status">Loading treatments…</p>
          ) : step === 0 ? (
            <>
              <h2>Choose your service</h2>
              <div className="booking-choice-list">
                {services.map((service) => (
                  <button
                    className={`booking-choice${serviceId === service.id ? " is-selected" : ""}`}
                    key={service.id}
                    type="button"
                    aria-pressed={serviceId === service.id}
                    onClick={() => {
                      setServiceId(service.id);
                      setDate("");
                      setSlot(null);
                    }}
                  >
                    <span className="booking-choice__content">
                      <strong>{service.name}</strong>
                      <small>{service.duration_minutes} min · {service.description}</small>
                    </span>
                    <span className="booking-choice__price">{currency.format(service.price_cents / 100)}</span>
                  </button>
                ))}
              </div>
            </>
          ) : step === 1 ? (
            <>
              <h2>Make it a little more you</h2>
              <p className="booking-intro">Enhancements are optional. Select any you’d like to add.</p>
              {addOns.length === 0 ? (
                <p>No enhancements are listed for this service.</p>
              ) : (
                <div className="booking-choice-list">
                  {addOns.map((addOn) => (
                    <label className={`booking-choice booking-choice--check${selectedAddOnIds.includes(addOn.id) ? " is-selected" : ""}`} key={addOn.id}>
                      <input type="checkbox" checked={selectedAddOnIds.includes(addOn.id)} onChange={() => toggleAddOn(addOn.id)} />
                      <span className="booking-choice__content">
                        <strong>{addOn.name}</strong>
                        <small>Add {addOn.extra_minutes} minutes to your visit</small>
                      </span>
                      <span className="booking-choice__price">+{currency.format(addOn.price_cents / 100)}</span>
                    </label>
                  ))}
                </div>
              )}
            </>
          ) : step === 2 ? (
            <>
              <h2>Choose a date and time</h2>
              <div className="form-field booking-date-field">
                <label htmlFor="appointment-date">Appointment date</label>
                <input id="appointment-date" type="date" min={minimumDate} value={date} onChange={(event) => { setDate(event.target.value); setSlot(null); }} />
              </div>
              {date && (
                <>
                  <h3 className="booking-slot-title">Available times</h3>
                  {slotsLoading ? (
                    <p role="status">Finding available times…</p>
                  ) : slots.length === 0 ? (
                    <p className="status-message">No times are available on this date. Try another day.</p>
                  ) : (
                    <div className="booking-slot-grid">
                      {slots.map((availableSlot) => (
                        <button
                          className={`booking-slot${slot?.getTime() === availableSlot.getTime() ? " is-selected" : ""}`}
                          key={availableSlot.toISOString()}
                          type="button"
                          aria-pressed={slot?.getTime() === availableSlot.getTime()}
                          onClick={() => setSlot(availableSlot)}
                        >
                          {formatTime(availableSlot)}
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}
            </>
          ) : step === 3 ? (
            <>
              <h2>Your details</h2>
              <p className="booking-intro">We’ll use these details to prepare for your visit.</p>
              <div className="form-field">
                <label htmlFor="booking-name">Full name</label>
                <input id="booking-name" autoComplete="name" value={clientName} onChange={(event) => setClientName(event.target.value)} required />
              </div>
              <div className="form-field">
                <label htmlFor="booking-email">Email address</label>
                <input id="booking-email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
              </div>
            </>
          ) : (
            <>
              <div className="confirmation-mark" aria-hidden="true">✓</div>
              <p className="eyebrow">Request received</p>
              <h2>We can’t wait to see you.</h2>
              <p className="booking-intro">Your appointment request is ready. To reserve the time, send the deposit below within 24 hours.</p>
              <div className="deposit-card">
                <span>Mock deposit amount</span>
                <strong>{currency.format(deposit / 100)}</strong>
                <small>Deposit is shown as 25% of the selected services for this demo.</small>
              </div>
              <p>Send your deposit by Venmo to <strong>@bayleetew</strong> within <strong>24 hours</strong>. Your appointment is confirmed once the deposit is received.</p>
              {submitted && <p className="status-message status-message--success" role="status">A confirmation summary is ready for {clientName} at {email}.</p>}
              <Link className="text-link" to="/">Return to the studio</Link>
            </>
          )}

          {!loading && step < 4 && (
            <div className="booking-actions">
              <button className="button-secondary" type="button" disabled={step === 0} onClick={() => setStep((current) => Math.max(0, current - 1))}>
                Back
              </button>
              <button className="button-primary" type="button" disabled={!canContinue} onClick={advance}>
                {step === 3 ? "Review & confirm" : "Continue"}
              </button>
            </div>
          )}
        </section>

        <aside className="booking-summary" aria-label="Appointment summary">
          <p className="eyebrow">Your visit</p>
          <h2>Appointment summary</h2>
          {selectedService ? (
            <>
              <div className="summary-line"><span>{selectedService.name}</span><span>{currency.format(selectedService.price_cents / 100)}</span></div>
              {selectedAddOns.map((addOn) => <div className="summary-line summary-line--addon" key={addOn.id}><span>{addOn.name}</span><span>{currency.format(addOn.price_cents / 100)}</span></div>)}
              <div className="summary-rule" />
              <div className="summary-line summary-line--total"><span>Total</span><strong>{currency.format(totalPrice / 100)}</strong></div>
              <p className="summary-duration">Estimated time · {totalMinutes} minutes</p>
              {date && slot && <p className="summary-time">{new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(slot)} at {formatTime(slot)}</p>}
            </>
          ) : (
            <p className="summary-empty">Your selected service and any enhancements will appear here.</p>
          )}
        </aside>
      </div>
    </div>
  );
}
