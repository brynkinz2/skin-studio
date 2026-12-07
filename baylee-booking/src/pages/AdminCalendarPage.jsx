import { useEffect, useMemo, useState } from "react";
import { Calendar, dateFnsLocalizer } from "react-big-calendar";
import { format, getDay, parse, startOfWeek } from "date-fns";
import { enUS } from "date-fns/locale";
import {
  getAppointmentAddOns,
  getAppointments,
  getClients,
  getCurrentWeekAppointments,
  getServices,
  getCurrentWeeklyScheduleVersion,
  getTimeBlocks,
  saveTimeBlock,
  saveWeeklyHours,
  deleteTimeBlock,
} from "../mockData.js";
import "react-big-calendar/lib/css/react-big-calendar.css";

const locales = { "en-US": enUS };
const localizer = dateFnsLocalizer({ format, parse, startOfWeek, getDay, locales });
const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const statusNames = {
  requested: "Requested · deposit pending",
  confirmed: "Confirmed",
  completed: "Completed",
  cancelled: "Cancelled",
  "no-show": "No-show",
};
const weekdayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function getInitialView() {
  return window.matchMedia("(max-width: 759px)").matches ? "day" : "week";
}

function formatAppointmentTime(start, end) {
  const day = new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric" }).format(start);
  const time = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" });
  return `${day}, ${time.format(start)}–${time.format(end)}`;
}

function getLocalDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function localDateTime(dateString, timeString) {
  const [year, month, day] = dateString.split("-").map(Number);
  const [hour, minute] = timeString.split(":").map(Number);
  return new Date(year, month - 1, day, hour, minute).toISOString();
}

function formatBlockRange(block) {
  const start = new Date(block.start_time);
  const end = new Date(block.end_time);
  const dateFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });
  const isAllDay = start.getHours() === 0 && start.getMinutes() === 0
    && end.getHours() === 0 && end.getMinutes() === 0;
  const displayEnd = isAllDay ? new Date(end.getTime() - 60_000) : end;
  if (start.toDateString() === displayEnd.toDateString()) {
    if (isAllDay) return `${dateFormat.format(start)} · All day`;
    return `${dateFormat.format(start)} · ${format(start, "h:mm a")}–${format(end, "h:mm a")}`;
  }
  return `${dateFormat.format(start)}–${dateFormat.format(displayEnd)}${isAllDay ? " · All day" : ""}`;
}

export default function AdminCalendarPage() {
  const [events, setEvents] = useState([]);
  const [selected, setSelected] = useState(null);
  const [view, setView] = useState(getInitialView);
  const [date, setDate] = useState(new Date());
  const [summary, setSummary] = useState({ todayCount: 0, pendingCount: 0, weekTotal: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [weeklySchedule, setWeeklySchedule] = useState([]);
  const [scheduleLoading, setScheduleLoading] = useState(true);
  const [scheduleSaving, setScheduleSaving] = useState(false);
  const [scheduleSaved, setScheduleSaved] = useState(false);
  const [scheduleError, setScheduleError] = useState("");
  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);
  const [scheduleStartDate, setScheduleStartDate] = useState(getLocalDateString());
  const [scheduleEffectiveDate, setScheduleEffectiveDate] = useState(getLocalDateString());
  const [timeOffBlocks, setTimeOffBlocks] = useState([]);
  const [blockModalOpen, setBlockModalOpen] = useState(false);
  const [blockSaving, setBlockSaving] = useState(false);
  const [blockError, setBlockError] = useState("");
  const [blockForm, setBlockForm] = useState({
    reason: "",
    start_date: getLocalDateString(),
    end_date: getLocalDateString(),
    start_time: "09:00",
    end_time: "17:00",
    all_day: false,
  });

  useEffect(() => {
    let active = true;
    Promise.all([getCurrentWeeklyScheduleVersion(), getTimeBlocks()])
      .then(([version, blocks]) => {
        if (!active) return;
        const hours = version?.hours || [];
        setWeeklySchedule(weekdayNames.map((name, day) => {
          const hoursForDay = hours.find((entry) => entry.day_of_week === day);
          return {
            day_of_week: day,
            day_name: name,
            is_open: Boolean(hoursForDay),
            open_time: hoursForDay?.open_time || "09:00",
            close_time: hoursForDay?.close_time || "17:00",
          };
        }));
        setScheduleStartDate(getLocalDateString());
        setScheduleEffectiveDate(getLocalDateString());
        setTimeOffBlocks(blocks.sort((a, b) => new Date(a.start_time) - new Date(b.start_time)));
      })
      .catch(() => {
        if (active) setScheduleError("Couldn’t load studio hours.");
      })
      .finally(() => {
        if (active) setScheduleLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    async function loadCalendar() {
      try {
        const [appointments, clients, services, weekAppointments, blocks] = await Promise.all([
          getAppointments(),
          getClients(),
          getServices(),
          getCurrentWeekAppointments(),
          getTimeBlocks(),
        ]);
        const enriched = await Promise.all(appointments.map(async (appointment) => {
          const client = clients.find((item) => item.id === appointment.client_id);
          const service = services.find((item) => item.id === appointment.appointment_type);
          const addOns = await getAppointmentAddOns(appointment.id);
          return {
            id: appointment.id,
            title: `${client?.name || "Client"} · ${service?.name || "Appointment"}`,
            start: new Date(appointment.start_time),
            end: new Date(appointment.end_time),
            status: appointment.status,
            type: "appointment",
            resource: { appointment, client, service, addOns },
          };
        }));
        const timeOffEvents = blocks.map((block) => ({
          id: block.id,
          title: block.reason,
          start: new Date(block.start_time),
          end: new Date(block.end_time),
          status: "time-off",
          type: "time-off",
          reason: block.reason,
        }));

        const todayStart = new Date();
        todayStart.setHours(0, 0, 0, 0);
        const tomorrow = new Date(todayStart);
        tomorrow.setDate(tomorrow.getDate() + 1);
        const todayCount = appointments.filter((appointment) => {
          const start = new Date(appointment.start_time);
          return start >= todayStart && start < tomorrow && !["cancelled", "no-show"].includes(appointment.status);
        }).length;
        const pendingCount = appointments.filter((appointment) => appointment.status === "requested").length;
        const weekTotal = weekAppointments.reduce((sum, appointment) => {
          if (["cancelled", "no-show"].includes(appointment.status)) return sum;
          const service = services.find((item) => item.id === appointment.appointment_type);
          return sum + (service?.price_cents || 0);
        }, 0);

        if (active) {
          setEvents([...enriched, ...timeOffEvents]);
          setSummary({ todayCount, pendingCount, weekTotal });
        }
      } catch {
        if (active) setError(true);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadCalendar();
    return () => {
      active = false;
    };
  }, []);

  const todayEvents = useMemo(() => events.filter((event) =>
    event.start.toDateString() === new Date().toDateString()
    && !["cancelled", "no-show"].includes(event.status)), [events]);

  function updateStatus(status) {
    if (!selected) return;
    // Demo-only state update. Replace with a Firestore appointment update when persistence is added.
    setEvents((current) => current.map((event) => event.id === selected.id ? { ...event, status } : event));
    setSelected((current) => current ? { ...current, status } : current);
    if (status === "confirmed") {
      setSummary((current) => ({ ...current, pendingCount: Math.max(0, current.pendingCount - 1) }));
    }
  }

  function eventPropGetter(event) {
    return { className: `calendar-event calendar-event--${event.type === "time-off" ? "time-off" : event.status}` };
  }

  function updateSchedule(day, changes) {
    setScheduleSaved(false);
    setScheduleError("");
    setWeeklySchedule((current) => current.map((entry) =>
      entry.day_of_week === day ? { ...entry, ...changes } : entry));
  }

  async function handleScheduleSave(event) {
    event.preventDefault();
    setScheduleSaving(true);
    setScheduleError("");
    try {
      const openDays = weeklySchedule
        .filter((entry) => entry.is_open)
        .map(({ day_of_week, open_time, close_time }) => ({
          id: `hours-${day_of_week}`,
          day_of_week,
          open_time,
          close_time,
        }));
      await saveWeeklyHours(openDays, scheduleStartDate);
      setScheduleSaved(true);
      setScheduleEffectiveDate(scheduleStartDate);
      setScheduleModalOpen(false);
    } catch (saveError) {
      setScheduleError(saveError.message || "Couldn’t save the schedule.");
    } finally {
      setScheduleSaving(false);
    }
  }

  const scheduleIsValid = weeklySchedule.every((entry) =>
    !entry.is_open || (entry.open_time && entry.close_time && entry.open_time < entry.close_time));

  const scheduleSummary = weeklySchedule
    .filter((entry) => entry.is_open)
    .map((entry) => `${entry.day_name.slice(0, 3)} ${format(new Date(`2000-01-01T${entry.open_time}`), "h:mm a")}–${format(new Date(`2000-01-01T${entry.close_time}`), "h:mm a")}`);

  async function handleBlockSave(event) {
    event.preventDefault();
    setBlockSaving(true);
    setBlockError("");
    try {
      let startTime = blockForm.start_time;
      let endDate = blockForm.end_date;
      let endTime = blockForm.end_time;
      if (blockForm.all_day) {
        startTime = "00:00";
        endTime = "00:00";
        const end = new Date(`${endDate}T12:00:00`);
        end.setDate(end.getDate() + 1);
        endDate = getLocalDateString(end);
      }
      const savedBlock = await saveTimeBlock({
        id: `time-off-${Date.now()}`,
        reason: blockForm.reason.trim(),
        start_time: localDateTime(blockForm.start_date, startTime),
        end_time: localDateTime(endDate, endTime),
      });
      setTimeOffBlocks((current) => [...current, savedBlock].sort((a, b) => new Date(a.start_time) - new Date(b.start_time)));
      setEvents((current) => [...current, {
        id: savedBlock.id,
        title: savedBlock.reason,
        start: new Date(savedBlock.start_time),
        end: new Date(savedBlock.end_time),
        status: "time-off",
        type: "time-off",
        reason: savedBlock.reason,
      }]);
      setBlockForm({ reason: "", start_date: getLocalDateString(), end_date: getLocalDateString(), start_time: "09:00", end_time: "17:00", all_day: false });
      setBlockModalOpen(false);
    } catch (saveError) {
      setBlockError(saveError.message || "Couldn’t save the time-off block.");
    } finally {
      setBlockSaving(false);
    }
  }

  async function removeTimeOffBlock(blockId) {
    await deleteTimeBlock(blockId);
    setTimeOffBlocks((current) => current.filter((block) => block.id !== blockId));
    setEvents((current) => current.filter((event) => event.id !== blockId));
    setSelected(null);
  }

  const blockFormIsValid = blockForm.reason.trim()
    && blockForm.start_date
    && blockForm.end_date >= blockForm.start_date
    && (blockForm.all_day || blockForm.end_date > blockForm.start_date || blockForm.end_time > blockForm.start_time);

  return (
    <div className="page-container admin-page">
      <div className="admin-page__heading">
        <div>
          <p className="eyebrow">Studio overview</p>
          <h1>Appointment calendar</h1>
          <p>Review the schedule and keep an eye on the week ahead.</p>
        </div>
        <div className="admin-date-label">{new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" }).format(date)}</div>
      </div>

      <section className="admin-summary" aria-label="Appointment summary">
        <article className="admin-summary__item">
          <span>Today</span><strong>{summary.todayCount}</strong><small>appointments</small>
        </article>
        <article className="admin-summary__item">
          <span>Pending deposits</span><strong>{summary.pendingCount}</strong><small>awaiting confirmation</small>
        </article>
        <article className="admin-summary__item">
          <span>This week</span><strong>{currency.format(summary.weekTotal / 100)}</strong><small>booked service value</small>
        </article>
      </section>

      <section className="availability-panel" aria-label="Studio availability settings">
        <div className="availability-panel__heading">
          <div>
            <p className="eyebrow">Studio settings</p>
            <h2>Availability</h2>
            <p>Set the normal weekly rhythm, then add time off when life needs a little room.</p>
          </div>
          {scheduleSaved && <span className="availability-saved" role="status">Schedule updated</span>}
        </div>

        {scheduleLoading ? (
          <p role="status">Loading studio hours…</p>
        ) : (
          <button className="typical-schedule-card" type="button" onClick={() => {
            setScheduleStartDate(getLocalDateString());
            setScheduleModalOpen(true);
          }}>
            <span className="typical-schedule-card__icon" aria-hidden="true">◷</span>
            <span className="typical-schedule-card__copy">
              <strong>Typical schedule</strong>
              <small>{scheduleSummary.length ? scheduleSummary.join(" · ") : "No regular hours set"}</small>
              <small>Starting on {new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric" }).format(new Date(`${scheduleEffectiveDate}T12:00:00`))}</small>
            </span>
            <span className="typical-schedule-card__edit">Edit</span>
          </button>
        )}

        <div className="time-off-section">
          <div className="time-off-section__heading">
            <div><h3>Time off &amp; other blocks</h3><p>These dates override the typical schedule.</p></div>
            <button className="button-secondary time-off-add" type="button" onClick={() => { setBlockError(""); setBlockModalOpen(true); }}>Add a block</button>
          </div>
          {timeOffBlocks.length === 0 ? (
            <p className="time-off-empty">No time-off blocks yet.</p>
          ) : (
            <ul className="time-off-list">
              {timeOffBlocks.map((block) => (
                <li key={block.id}>
                  <span className="time-off-list__mark" aria-hidden="true">—</span>
                  <span className="time-off-list__copy"><strong>{block.reason}</strong><small>{formatBlockRange(block)}</small></span>
                  <button className="time-off-remove" type="button" aria-label={`Remove ${block.reason}`} onClick={() => removeTimeOffBlock(block.id)}>Remove</button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {error && <p className="status-message status-message--error" role="alert">The calendar couldn’t load. Please refresh to try again.</p>}
      {loading ? (
        <div className="calendar-loading" role="status">Loading appointments…</div>
      ) : !error && (
        <div className="calendar-card">
          <Calendar
            localizer={localizer}
            events={events}
            date={date}
            view={view}
            onNavigate={setDate}
            onView={setView}
            views={["month", "week", "day"]}
            defaultView={getInitialView()}
            startAccessor="start"
            endAccessor="end"
            titleAccessor="title"
            eventPropGetter={eventPropGetter}
            onSelectEvent={setSelected}
            popup
            style={{ height: 620 }}
            messages={{ noEventsInRange: "No appointments in this period." }}
          />
        </div>
      )}

      <div className="calendar-legend" aria-label="Appointment statuses">
        {Object.entries(statusNames).map(([status, label]) => (
          <span key={status}><i className={`calendar-legend__dot calendar-legend__dot--${status}`} />{label.split(" · ")[0]}</span>
        ))}
      </div>

      {selected && (
        <div className="appointment-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null); }}>
          <section className="appointment-modal" role="dialog" aria-modal="true" aria-labelledby="appointment-modal-title">
            <button className="appointment-modal__close" type="button" aria-label="Close appointment details" onClick={() => setSelected(null)}>×</button>
            {selected.type === "time-off" ? (
              <>
                <p className="eyebrow">Time away</p>
                <h2 id="appointment-modal-title">{selected.reason}</h2>
                <p className="appointment-modal__service">{formatBlockRange({ start_time: selected.start, end_time: selected.end })}</p>
                <div className="appointment-modal__actions">
                  <button className="button-secondary" type="button" onClick={() => removeTimeOffBlock(selected.id)}>Remove this block</button>
                </div>
              </>
            ) : (
              <>
            <p className="eyebrow">Appointment details</p>
            <h2 id="appointment-modal-title">{selected.resource.client?.name || "Client"}</h2>
            <p className="appointment-modal__service">{selected.resource.service?.name || "Service"}</p>
            <dl className="appointment-details">
              <div><dt>Time</dt><dd>{formatAppointmentTime(selected.start, selected.end)}</dd></div>
              <div><dt>Skin type</dt><dd>{selected.resource.client?.skin_type || "Not provided"}</dd></div>
              <div><dt>Status</dt><dd><span className={`appointment-status appointment-status--${selected.status}`}>{statusNames[selected.status]}</span></dd></div>
              <div><dt>Add-ons</dt><dd>{selected.resource.addOns.length ? selected.resource.addOns.map((item) => item.name).join(", ") : "None"}</dd></div>
              <div><dt>Client notes</dt><dd>{selected.resource.client?.notes || "No notes for this client."}</dd></div>
            </dl>
            <div className="appointment-modal__actions">
              {selected.status === "requested" && <button className="button-primary" type="button" onClick={() => updateStatus("confirmed")}>Mark deposit received / Confirm</button>}
              {!(["cancelled", "completed", "no-show"].includes(selected.status)) && <button className="button-secondary" type="button" onClick={() => updateStatus("cancelled")}>Cancel appointment</button>}
            </div>
              </>
            )}
          </section>
        </div>
      )}

      {scheduleModalOpen && (
        <div className="appointment-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setScheduleModalOpen(false); }}>
          <section className="appointment-modal schedule-modal" role="dialog" aria-modal="true" aria-labelledby="schedule-modal-title">
            <button className="appointment-modal__close" type="button" aria-label="Close typical schedule editor" onClick={() => setScheduleModalOpen(false)}>×</button>
            <p className="eyebrow">Repeats each week</p>
            <h2 id="schedule-modal-title">Typical schedule</h2>
            <p className="appointment-modal__service">This weekly pattern applies from the date you choose. Time-off blocks override individual dates.</p>
            <form onSubmit={handleScheduleSave}>
              <div className="form-field">
                <label htmlFor="schedule-start-date">Starting on</label>
                <input id="schedule-start-date" type="date" value={scheduleStartDate} onChange={(event) => setScheduleStartDate(event.target.value)} required />
              </div>
              <div className="availability-days">
                {weeklySchedule.map((entry) => (
                  <div className={`availability-day${entry.is_open ? "" : " is-closed"}`} key={entry.day_of_week}>
                    <label className="availability-day__toggle">
                      <input type="checkbox" checked={entry.is_open} onChange={(event) => updateSchedule(entry.day_of_week, { is_open: event.target.checked })} />
                      <span>{entry.day_name}</span>
                    </label>
                    {entry.is_open ? (
                      <div className="availability-day__times">
                        <label><span className="visually-hidden">{entry.day_name} opens at</span><input type="time" value={entry.open_time} onChange={(event) => updateSchedule(entry.day_of_week, { open_time: event.target.value })} required /></label>
                        <span aria-hidden="true">to</span>
                        <label><span className="visually-hidden">{entry.day_name} closes at</span><input type="time" value={entry.close_time} onChange={(event) => updateSchedule(entry.day_of_week, { close_time: event.target.value })} required /></label>
                      </div>
                    ) : <span className="availability-day__closed-label">Closed</span>}
                  </div>
                ))}
              </div>
              {scheduleError && <p className="status-message status-message--error" role="alert">{scheduleError}</p>}
              {!scheduleIsValid && <p className="status-message status-message--error">Closing time must be later than opening time.</p>}
              <div className="appointment-modal__actions">
                <button className="button-secondary" type="button" onClick={() => setScheduleModalOpen(false)}>Cancel</button>
                <button className="button-primary" type="submit" disabled={scheduleSaving || !scheduleIsValid}>{scheduleSaving ? "Saving…" : "Save typical schedule"}</button>
              </div>
            </form>
          </section>
        </div>
      )}

      {blockModalOpen && (
        <div className="appointment-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setBlockModalOpen(false); }}>
          <section className="appointment-modal" role="dialog" aria-modal="true" aria-labelledby="block-modal-title">
            <button className="appointment-modal__close" type="button" aria-label="Close time-off form" onClick={() => setBlockModalOpen(false)}>×</button>
            <p className="eyebrow">One-time change</p>
            <h2 id="block-modal-title">Add time off or a block</h2>
            <p className="appointment-modal__service">Your typical schedule resumes after this block ends.</p>
            <form onSubmit={handleBlockSave}>
              <div className="form-field">
                <label htmlFor="block-reason">Name</label>
                <input id="block-reason" type="text" placeholder="Vacation, dentist appointment…" value={blockForm.reason} onChange={(event) => setBlockForm((current) => ({ ...current, reason: event.target.value }))} required />
              </div>
              <div className="block-date-fields">
                <div className="form-field"><label htmlFor="block-start-date">Starts</label><input id="block-start-date" type="date" value={blockForm.start_date} onChange={(event) => setBlockForm((current) => ({ ...current, start_date: event.target.value }))} required /></div>
                <div className="form-field"><label htmlFor="block-end-date">Ends</label><input id="block-end-date" type="date" min={blockForm.start_date} value={blockForm.end_date} onChange={(event) => setBlockForm((current) => ({ ...current, end_date: event.target.value }))} required /></div>
              </div>
              <label className="block-all-day"><input type="checkbox" checked={blockForm.all_day} onChange={(event) => setBlockForm((current) => ({ ...current, all_day: event.target.checked }))} /><span>All day</span></label>
              {!blockForm.all_day && (
                <div className="block-date-fields">
                  <div className="form-field"><label htmlFor="block-start-time">Starts at</label><input id="block-start-time" type="time" value={blockForm.start_time} onChange={(event) => setBlockForm((current) => ({ ...current, start_time: event.target.value }))} required /></div>
                  <div className="form-field"><label htmlFor="block-end-time">Ends at</label><input id="block-end-time" type="time" value={blockForm.end_time} onChange={(event) => setBlockForm((current) => ({ ...current, end_time: event.target.value }))} required /></div>
                </div>
              )}
              {blockError && <p className="status-message status-message--error" role="alert">{blockError}</p>}
              {!blockFormIsValid && <p className="status-message status-message--error">Choose an end after the start.</p>}
              <div className="appointment-modal__actions">
                <button className="button-secondary" type="button" onClick={() => setBlockModalOpen(false)}>Cancel</button>
                <button className="button-primary" type="submit" disabled={blockSaving || !blockFormIsValid}>{blockSaving ? "Saving…" : "Save block"}</button>
              </div>
            </form>
          </section>
        </div>
      )}

      <section className="admin-today-list">
        <h2>Today at a glance</h2>
        {todayEvents.length === 0 ? (
          <p className="status-message">No appointments scheduled for today.</p>
        ) : (
          <ul>{todayEvents.map((event) => <li key={event.id}><span>{format(event.start, "h:mm a")}</span><strong>{event.resource.client?.name}</strong><span>{event.resource.service?.name}</span></li>)}</ul>
        )}
      </section>
    </div>
  );
}
