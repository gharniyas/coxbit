import { events as staticEvents, featuredEvents as staticFeaturedEvents } from "./eventsData";

const DEFAULT_ADMIN_API_URL = "http://localhost:3001/api/public/content";

function getAdminApiUrl() {
  return process.env.COXBIT_ADMIN_API_URL || DEFAULT_ADMIN_API_URL;
}

function formatDate(date, endDate) {
  if (!date) return "";

  const start = new Date(date);
  const startLabel = start.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  if (!endDate || endDate === date) return startLabel;

  const end = new Date(endDate);
  const endLabel = end.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return `${startLabel} - ${endLabel}`;
}

const staticSubEventsBySlug = new Map(
  staticFeaturedEvents
    .filter((event) => event.subEvents?.length)
    .map((event) => [event.slug, event.subEvents])
);

export function normalizeEvent(event) {
  const images = event.images?.length ? event.images : event.image ? [event.image] : [];
  const subEvents = event.subEvents?.length
    ? event.subEvents
    : staticSubEventsBySlug.get(event.slug) || [];

  return {
    ...event,
    subEvents: subEvents.map(normalizeEvent),
    date:
      event.dateLabel ||
      (/^\d{4}-\d{2}-\d{2}/.test(event.date || "")
        ? formatDate(event.date, event.endDate)
        : event.date || ""),
    images,
    content:
      event.content ||
      (event.description ? `<p>${event.description}</p>` : "<p>Details will be updated soon.</p>"),
  };
}

export function getStaticEventsContent() {
  return {
    events: staticEvents.map((event) => ({ ...event, status: "completed" })),
    upcoming: staticFeaturedEvents.map((event) => ({ ...event, status: "upcoming" })),
    highlights: [],
    images: [],
  };
}

export async function getEventsContent() {
  try {
    const response = await fetch(getAdminApiUrl(), { cache: "no-store" });
    if (!response.ok) throw new Error("Failed to load admin events.");

    const data = await response.json();
    return {
      events: (data.events || []).map(normalizeEvent),
      upcoming: (data.upcoming || []).map(normalizeEvent),
      highlights: data.highlights || [],
      images: data.images || [],
    };
  } catch {
    return getStaticEventsContent();
  }
}

export async function getEventBySlugFromApi(slug) {
  const data = await getEventsContent();
  const all = [...data.upcoming, ...data.events].map(normalizeEvent);
  const flattened = all.flatMap((event) => [event, ...(event.subEvents || [])]);
  return flattened.find((event) => event.slug === slug);
}
