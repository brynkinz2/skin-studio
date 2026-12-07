const clients = [
  {
    id: "client-001",
    email: "maya@example.com",
    skin_type: "Combination",
    notes: "Sensitive around the cheeks; prefers fragrance-free products.",
    name: "Maya Chen",
  },
  {
    id: "client-002",
    email: "olivia@example.com",
    skin_type: "Dry",
    notes: "Focus on hydration and barrier support.",
    name: "Olivia Brooks",
  },
  {
    id: "client-003",
    email: "jordan@example.com",
    skin_type: "Oily",
    notes: "Interested in gentle, consistent texture care.",
    name: "Jordan Lee",
  },
  {
    id: "client-004",
    email: "ava@example.com",
    skin_type: "Normal",
    notes: "Avoids strong exfoliants before events.",
    name: "Ava Martinez",
  },
];

const services = [
  {
    id: "facial",
    name: "Signature Facial",
    description: "A personalized reset with a deep cleanse, gentle exfoliation, and nourishing mask.",
    duration_minutes: 60,
    price_cents: 9500,
  },
  {
    id: "microneedling",
    name: "Microneedling",
    description: "A considered collagen-supporting treatment tailored to your skin goals.",
    duration_minutes: 75,
    price_cents: 17500,
  },
  {
    id: "classic-lash-set",
    name: "Classic Lash Set",
    description: "Soft, one-to-one lash extensions for a naturally defined look.",
    duration_minutes: 120,
    price_cents: 14500,
  },
  {
    id: "volume-lash-set",
    name: "Volume Lash Set",
    description: "Lightweight volume fans for a fuller, softly glamorous finish.",
    duration_minutes: 150,
    price_cents: 18500,
  },
  {
    id: "eyebrow-waxing",
    name: "Eyebrow Waxing",
    description: "A gentle shape and tidy-up designed to complement your features.",
    duration_minutes: 30,
    price_cents: 2500,
  },
];

const addOns = [
  { id: "dermaplaning", name: "Dermaplaning", price_cents: 2500, extra_minutes: 20 },
  { id: "facial-massage", name: "Extended facial massage", price_cents: 1500, extra_minutes: 15 },
  { id: "nanoneedling", name: "Nanoneedling", price_cents: 3500, extra_minutes: 25 },
  { id: "facial-upgrade", name: "Mini facial add-on", price_cents: 4500, extra_minutes: 30 },
];

const addOnServices = {
  facial: ["dermaplaning", "facial-massage", "nanoneedling"],
  microneedling: ["facial-upgrade"],
};

const weeklyHours = [
  { id: "hours-tue", day_of_week: 2, open_time: "09:00", close_time: "17:00" },
  { id: "hours-wed", day_of_week: 3, open_time: "09:00", close_time: "17:00" },
  { id: "hours-thu", day_of_week: 4, open_time: "09:00", close_time: "17:00" },
  { id: "hours-fri", day_of_week: 5, open_time: "09:00", close_time: "17:00" },
  { id: "hours-sat", day_of_week: 6, open_time: "09:00", close_time: "17:00" },
];

function getMonday(date) {
  const monday = new Date(date);
  monday.setHours(0, 0, 0, 0);
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  return monday;
}

function dateAtOffset(dayOffset, hour, minute = 0) {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + dayOffset);
  date.setHours(hour, minute, 0, 0);
  return date;
}

function makeAppointment(id, clientId, serviceId, dayOffset, hour, duration, status, extra = {}) {
  const start = dateAtOffset(dayOffset, hour);
  const end = new Date(start.getTime() + duration * 60_000);
  return {
    id,
    client_id: clientId,
    appointment_type: serviceId,
    start_time: start.toISOString(),
    end_time: end.toISOString(),
    status,
    ...extra,
  };
}

const appointments = [
  makeAppointment("appt-001", "client-001", "facial", -5, 10, 60, "completed", {
    recommendations: "Keep the routine gentle this week and add moisturizer while skin is damp.",
    photos: ["https://picsum.photos/seed/baylee-skin-1/640/480", "https://picsum.photos/seed/baylee-skin-2/640/480"],
  }),
  makeAppointment("appt-002", "client-002", "classic-lash-set", -4, 13, 120, "completed", {
    recommendations: "Brush lashes daily and avoid oil-based cleanser around the eyes.",
    photos: ["https://picsum.photos/seed/baylee-lashes-1/640/480"],
  }),
  makeAppointment("appt-003", "client-003", "microneedling", -3, 9, 75, "completed", {
    recommendations: "Use SPF daily and pause exfoliating acids for several days.",
    photos: ["https://picsum.photos/seed/baylee-glow-1/640/480"],
  }),
  makeAppointment("appt-004", "client-004", "eyebrow-waxing", -2, 15, 30, "cancelled"),
  makeAppointment("appt-005", "client-001", "facial", 1, 10, 60, "confirmed"),
  makeAppointment("appt-006", "client-002", "volume-lash-set", 2, 12, 150, "requested"),
  makeAppointment("appt-007", "client-003", "facial", 3, 9, 60, "confirmed"),
  makeAppointment("appt-008", "client-004", "classic-lash-set", 4, 11, 120, "requested"),
  makeAppointment("appt-009", "client-001", "microneedling", 6, 13, 75, "confirmed"),
  makeAppointment("appt-010", "client-002", "eyebrow-waxing", 7, 10, 30, "no-show"),
];

const appointmentAddOns = [
  { appointment_id: "appt-001", add_on_id: "facial-massage" },
  { appointment_id: "appt-005", add_on_id: "dermaplaning" },
  { appointment_id: "appt-007", add_on_id: "nanoneedling" },
];

const timeBlocks = [
  {
    id: "block-001",
    start_time: dateAtOffset(2, 14).toISOString(),
    end_time: dateAtOffset(2, 15).toISOString(),
    reason: "Studio reset",
  },
  {
    id: "block-002",
    start_time: dateAtOffset(5, 12).toISOString(),
    end_time: dateAtOffset(5, 13).toISOString(),
    reason: "Private appointment",
  },
];

const weeklyScheduleStorageKey = "baylee-studio-weekly-schedules";
const legacyWeeklyHoursStorageKey = "baylee-studio-weekly-hours";
const timeBlocksStorageKey = "baylee-studio-time-blocks";

const copy = (value) => structuredClone(value);

export async function getServices() {
  return copy(services);
}

export async function getAddOns(serviceId) {
  const availableIds = addOnServices[serviceId] || [];
  return copy(addOns.filter((addOn) => availableIds.includes(addOn.id)));
}

export async function getClients() {
  return copy(clients);
}

export async function getClientByEmail(email) {
  const normalizedEmail = email?.trim().toLowerCase();
  return copy(clients.find((client) => client.email.toLowerCase() === normalizedEmail) || null);
}

export async function getAppointments() {
  return copy(appointments).sort((a, b) => new Date(a.start_time) - new Date(b.start_time));
}

export async function getAppointmentsForClient(clientId) {
  return (await getAppointments()).filter((appointment) => appointment.client_id === clientId);
}

export async function getAppointmentAddOns(appointmentId) {
  const ids = appointmentAddOns
    .filter((relation) => relation.appointment_id === appointmentId)
    .map((relation) => relation.add_on_id);
  return copy(addOns.filter((addOn) => ids.includes(addOn.id)));
}

function localDateKey(date) {
  const localDate = new Date(date);
  const year = localDate.getFullYear();
  const month = String(localDate.getMonth() + 1).padStart(2, "0");
  const day = String(localDate.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function defaultScheduleVersions() {
  return [{ id: "typical-default", effective_from: "1970-01-01", hours: copy(weeklyHours) }];
}

function readScheduleVersions() {
  if (typeof window === "undefined") return defaultScheduleVersions();
  try {
    const saved = window.localStorage.getItem(weeklyScheduleStorageKey);
    if (saved) return JSON.parse(saved);

    const legacy = window.localStorage.getItem(legacyWeeklyHoursStorageKey);
    if (legacy) {
      return [{ id: "typical-legacy", effective_from: "1970-01-01", hours: JSON.parse(legacy) }];
    }
  } catch {
    // Fall back to the original mock schedule if browser storage is unavailable.
  }
  return defaultScheduleVersions();
}

function chooseScheduleVersion(versions, date) {
  const targetDate = localDateKey(date);
  return [...versions]
    .filter((version) => version.effective_from <= targetDate)
    .sort((a, b) => b.effective_from.localeCompare(a.effective_from))[0]
    || [...versions].sort((a, b) => a.effective_from.localeCompare(b.effective_from))[0];
}

export async function getWeeklyHours(date = new Date()) {
  const version = chooseScheduleVersion(readScheduleVersions(), date);
  return copy(version?.hours || []);
}

export async function getCurrentWeeklyScheduleVersion(date = new Date()) {
  return copy(chooseScheduleVersion(readScheduleVersions(), date));
}

export async function saveWeeklyHours(hours, effectiveFrom = new Date()) {
  if (!Array.isArray(hours)) throw new Error("Weekly hours must be a list.");
  const validHours = hours.every((entry) =>
    Number.isInteger(entry.day_of_week)
    && entry.day_of_week >= 0
    && entry.day_of_week <= 6
    && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(entry.open_time)
    && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(entry.close_time)
    && entry.open_time < entry.close_time);
  if (!validHours) throw new Error("Each open day needs a valid start and end time.");

  if (typeof window === "undefined") throw new Error("Schedule storage is unavailable.");
  const effectiveDate = typeof effectiveFrom === "string" ? effectiveFrom : localDateKey(effectiveFrom);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(effectiveDate)) throw new Error("Choose a valid starting date.");
  const versions = readScheduleVersions().filter((version) => version.effective_from !== effectiveDate);
  versions.push({ id: `typical-${effectiveDate}`, effective_from: effectiveDate, hours: copy(hours) });
  versions.sort((a, b) => a.effective_from.localeCompare(b.effective_from));
  window.localStorage.setItem(weeklyScheduleStorageKey, JSON.stringify(versions));
  window.localStorage.removeItem(legacyWeeklyHoursStorageKey);
  return copy(versions.at(-1));
}

export async function getTimeBlocks() {
  if (typeof window !== "undefined") {
    try {
      const savedBlocks = window.localStorage.getItem(timeBlocksStorageKey);
      if (savedBlocks) return JSON.parse(savedBlocks);
    } catch {
      // Fall back to the original mock blocks if browser storage is unavailable.
    }
  }
  return copy(timeBlocks);
}

export async function saveTimeBlock(block) {
  if (typeof window === "undefined") throw new Error("Time-off storage is unavailable.");
  if (!block.id || !block.reason || !block.start_time || !block.end_time
    || new Date(block.start_time) >= new Date(block.end_time)) {
    throw new Error("Enter a name and a valid start and end time.");
  }
  const currentBlocks = await getTimeBlocks();
  const nextBlocks = [...currentBlocks.filter((current) => current.id !== block.id), copy(block)];
  window.localStorage.setItem(timeBlocksStorageKey, JSON.stringify(nextBlocks));
  return copy(block);
}

export async function deleteTimeBlock(blockId) {
  if (typeof window === "undefined") throw new Error("Time-off storage is unavailable.");
  const currentBlocks = await getTimeBlocks();
  const nextBlocks = currentBlocks.filter((block) => block.id !== blockId);
  window.localStorage.setItem(timeBlocksStorageKey, JSON.stringify(nextBlocks));
  return copy(nextBlocks);
}

export async function getAvailableSlots(date, serviceId, addOnIds = []) {
  const requestedDate = typeof date === "string" ? new Date(`${date}T12:00:00`) : new Date(date);
  if (Number.isNaN(requestedDate.getTime())) return [];

  const currentWeeklyHours = await getWeeklyHours(requestedDate);
  const hours = currentWeeklyHours.find((entry) => entry.day_of_week === requestedDate.getDay());
  const service = services.find((entry) => entry.id === serviceId);
  if (!hours || !service) return [];

  const addedMinutes = addOns
    .filter((addOn) => addOnIds.includes(addOn.id))
    .reduce((total, addOn) => total + addOn.extra_minutes, 0);
  const duration = (service.duration_minutes + addedMinutes) * 60_000;
  const [openHour, openMinute] = hours.open_time.split(":").map(Number);
  const [closeHour, closeMinute] = hours.close_time.split(":").map(Number);
  const dayStart = new Date(requestedDate);
  dayStart.setHours(0, 0, 0, 0);
  const open = new Date(dayStart);
  open.setHours(openHour, openMinute, 0, 0);
  const close = new Date(dayStart);
  close.setHours(closeHour, closeMinute, 0, 0);
  const currentTimeBlocks = await getTimeBlocks();
  const busyTimes = [...appointments, ...currentTimeBlocks]
    .filter((entry) => entry.status !== "cancelled" && entry.status !== "no-show")
    .map((entry) => ({ start: new Date(entry.start_time), end: new Date(entry.end_time) }));
  const slots = [];

  for (let start = new Date(open); start.getTime() + duration <= close.getTime(); start.setMinutes(start.getMinutes() + 30)) {
    const end = new Date(start.getTime() + duration);
    const overlaps = busyTimes.some((busy) => start < busy.end && end > busy.start);
    if (!overlaps && start > new Date()) {
      slots.push(new Date(start));
    }
  }

  return slots;
}

export async function getCurrentWeekAppointments() {
  const monday = getMonday(new Date());
  const nextMonday = new Date(monday);
  nextMonday.setDate(monday.getDate() + 7);
  return (await getAppointments()).filter((appointment) => {
    const time = new Date(appointment.start_time);
    return time >= monday && time < nextMonday;
  });
}
