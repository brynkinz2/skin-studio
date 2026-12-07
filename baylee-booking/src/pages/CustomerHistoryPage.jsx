import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../AuthContext.jsx";
import {
  getAppointmentAddOns,
  getAppointmentsForClient,
  getClientByEmail,
  getClients,
  getServices,
} from "../mockData.js";

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "long",
  day: "numeric",
  year: "numeric",
});

const timeFormatter = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  minute: "2-digit",
});

function AppointmentCard({ appointment, past }) {
  const [expanded, setExpanded] = useState(false);
  const { service, addOns } = appointment;

  return (
    <article className="history-card">
      <div className="history-card__main">
        <div>
          <p className="eyebrow">{past ? "Past visit" : "Upcoming visit"}</p>
          <h3>{service?.name || "Appointment"}</h3>
          <p className="history-card__date">
            {dateFormatter.format(appointment.start)} · {timeFormatter.format(appointment.start)}
          </p>
          {addOns.length > 0 && <p className="history-card__addons">With {addOns.map((item) => item.name).join(", ")}</p>}
        </div>
        <span className={`history-status history-status--${appointment.status}`}>
          {appointment.status.replace("-", " ")}
        </span>
      </div>

      {past && (
        <>
          <button
            className="history-expand"
            type="button"
            aria-expanded={expanded}
            onClick={() => setExpanded((value) => !value)}
          >
            {expanded ? "Hide visit notes" : "View visit notes"}
            <span aria-hidden="true">{expanded ? "−" : "+"}</span>
          </button>
          {expanded && (
            <div className="history-card__details">
              <h4>Baylee’s recommendations</h4>
              <p>{appointment.recommendations || "No recommendations were added for this visit."}</p>
              {appointment.photos?.length > 0 && (
                <div className="history-gallery" aria-label="Progress photos">
                  {appointment.photos.map((photo) => (
                    <img key={photo} src={photo} alt={`Progress after ${service?.name || "treatment"}`} loading="lazy" />
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}
    </article>
  );
}

export default function CustomerHistoryPage() {
  const { user } = useAuth();
  const [clientName, setClientName] = useState("");
  const [upcoming, setUpcoming] = useState([]);
  const [past, setPast] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadHistory() {
      try {
        const [matchedClient, clients, services] = await Promise.all([
          getClientByEmail(user?.email),
          getClients(),
          getServices(),
        ]);
        const client = matchedClient || clients[0];
        if (!client) {
          if (active) {
            setClientName(user?.displayName || "there");
            setUpcoming([]);
            setPast([]);
          }
          return;
        }

        const clientAppointments = await getAppointmentsForClient(client.id);
        const enriched = await Promise.all(clientAppointments.map(async (appointment) => {
          const service = services.find((item) => item.id === appointment.appointment_type);
          const addOns = await getAppointmentAddOns(appointment.id);
          return {
            ...appointment,
            start: new Date(appointment.start_time),
            end: new Date(appointment.end_time),
            service,
            addOns,
          };
        }));

        const now = new Date();
        const nextVisits = enriched.filter((appointment) =>
          appointment.start >= now && !["cancelled", "no-show", "completed"].includes(appointment.status));
        const previousVisits = enriched.filter((appointment) => !nextVisits.includes(appointment));

        if (active) {
          setClientName(user?.displayName || client.name || "there");
          setUpcoming(nextVisits);
          setPast(previousVisits);
        }
      } catch {
        if (active) setError(true);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadHistory();
    return () => {
      active = false;
    };
  }, [user]);

  if (loading) {
    return <div className="page-container history-page"><p role="status">Loading your appointments…</p></div>;
  }

  if (error) {
    return <div className="page-container history-page"><p className="status-message status-message--error" role="alert">Your appointments couldn’t load. Please try again shortly.</p></div>;
  }

  return (
    <div className="page-container history-page">
      <div className="history-heading">
        <p className="eyebrow">Your studio visits</p>
        <h1>My appointments</h1>
        <p>Welcome back{clientName ? `, ${clientName.split(" ")[0]}` : ""}. Here’s your care, all in one place.</p>
      </div>

      <section className="history-section" aria-labelledby="upcoming-title">
        <div className="history-section__heading"><h2 id="upcoming-title">Upcoming</h2><span>{upcoming.length}</span></div>
        {upcoming.length === 0 ? (
          <div className="history-empty">
            <h3>A little space for something good.</h3>
            <p>You don’t have any upcoming appointments yet.</p>
            <Link className="button-primary" to="/book">Book a visit</Link>
          </div>
        ) : (
          <div className="history-list">{upcoming.map((appointment) => <AppointmentCard key={appointment.id} appointment={appointment} past={false} />)}</div>
        )}
      </section>

      <section className="history-section" aria-labelledby="past-title">
        <div className="history-section__heading"><h2 id="past-title">Past visits</h2><span>{past.length}</span></div>
        {past.length === 0 ? (
          <p className="history-empty history-empty--compact">Your completed visits and care notes will appear here.</p>
        ) : (
          <div className="history-list">{past.map((appointment) => <AppointmentCard key={appointment.id} appointment={appointment} past />)}</div>
        )}
      </section>
    </div>
  );
}
