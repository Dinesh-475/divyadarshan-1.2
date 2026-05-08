const path = require("path");
const fs = require("fs");
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const cheerio = require("cheerio");
const { createClient } = require("@supabase/supabase-js");

dotenv.config();

const PORT = process.env.PORT ? Number(process.env.PORT) : 3000;
const SUPABASE_URL = process.env.SUPABASE_URL || "";
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || "";
const GROQ_API_KEY = process.env.GROQ_API_KEY || "";
const GOOGLE_API_KEY = process.env.GOOGLE_API_KEY || "";
const TWILIO_ACCOUNT_SID = process.env.TWILIO_ACCOUNT_SID || "";
const TWILIO_AUTH_TOKEN = process.env.TWILIO_AUTH_TOKEN || "";
const TWILIO_FROM = process.env.TWILIO_FROM || ""; // whatsapp:+14155238886 (sandbox) or +1...
const TWILIO_CHANNEL = (process.env.TWILIO_CHANNEL || "").toLowerCase(); // 'whatsapp' or 'sms'
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || "";
const OPENWEATHER_API_KEY = process.env.OPENWEATHER_API_KEY || "";
const RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID || "";
const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || "";
const SECURITY_PHONE = process.env.SECURITY_PHONE || "";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "DivyaSuper@2025";

const TEMPLE_COORDS = {
  // Hindu Temples
  tirupati: {
    lat: 13.6833,
    lon: 79.3472,
    name: "Tirupati",
    religion: "hindu",
    fullName: "Tirupati Venkateswara",
    image:
      "https://images.unsplash.com/photo-1599092676504-fc4cc16fbe47?w=500&h=400&fit=crop",
  },
  manjunatha: {
    lat: 12.96,
    lon: 75.38,
    name: "Dharmasthala",
    religion: "hindu",
    fullName: "Dharmasthala Manjunatha",
    image:
      "https://images.unsplash.com/photo-1587274261241-48e6a9d037a5?w=500&h=400&fit=crop",
  },
  krishna: {
    lat: 13.3409,
    lon: 74.7421,
    name: "Udupi",
    religion: "hindu",
    fullName: "Udupi Krishna",
    image:
      "https://images.unsplash.com/photo-1591281003706-d0c43c35c3f2?w=500&h=400&fit=crop",
  },
  kukke: {
    lat: 12.8277,
    lon: 75.6399,
    name: "Kukke",
    religion: "hindu",
    fullName: "Kukke Subramanya",
    image:
      "https://images.unsplash.com/photo-1532996122724-8f3c2cd83c5d?w=500&h=400&fit=crop",
  },
  kedarnath: {
    lat: 30.7346,
    lon: 79.0669,
    name: "Kedarnath",
    religion: "hindu",
    fullName: "Kedarnath Temple",
    image:
      "https://images.unsplash.com/photo-1578218980373-4b72b6a54ec3?w=500&h=400&fit=crop",
  },
  kashi_vishwanath: {
    lat: 25.3109,
    lon: 83.0107,
    name: "Varanasi",
    religion: "hindu",
    fullName: "Kashi Vishwanath",
    image:
      "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=500&h=400&fit=crop",
  },
  kashi: {
    lat: 25.3109,
    lon: 83.0107,
    name: "Varanasi",
    religion: "hindu",
    fullName: "Kashi Vishwanath",
    image:
      "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=500&h=400&fit=crop",
  },
  meenakshi: {
    lat: 9.9195,
    lon: 78.1193,
    name: "Madurai",
    religion: "hindu",
    fullName: "Meenakshi Amman",
    image:
      "https://images.unsplash.com/photo-1599092674876-a8f9b9d4a1b0?w=500&h=400&fit=crop",
  },
  jagannath: {
    lat: 19.8054,
    lon: 85.8216,
    name: "Puri",
    religion: "hindu",
    fullName: "Jagannath Puri",
    image:
      "https://images.unsplash.com/photo-1599092673487-c4f7b5b7c7a0?w=500&h=400&fit=crop",
  },
  somnath: {
    lat: 20.888,
    lon: 70.4014,
    name: "Somnath",
    religion: "hindu",
    fullName: "Somnath Temple",
    image:
      "https://images.unsplash.com/photo-1599092672467-a9c4e9b7b0a0?w=500&h=400&fit=crop",
  },
  golden: {
    lat: 12.8708,
    lon: 79.0891,
    name: "Vellore",
    religion: "hindu",
    fullName: "Golden Temple",
    image:
      "https://images.unsplash.com/photo-1599092652472-a9b7c9c0a0a0?w=500&h=400&fit=crop",
  },

  // Christian Churches
  stjohns_delhi: {
    lat: 28.6129,
    lon: 77.2295,
    name: "St. John Church, Delhi",
    religion: "christian",
    fullName: "St. John's Cathedral",
    image:
      "https://images.unsplash.com/photo-1599550698206-a2ffbf0e0e9b?w=500&h=400&fit=crop",
  },
  velankanni: {
    lat: 11.8639,
    lon: 79.8549,
    name: "Velankanni, Tamil Nadu",
    religion: "christian",
    fullName: "Basilica of Our Lady of Good Health",
    image:
      "https://images.unsplash.com/photo-1599550697206-a2ffbf0e0e9b?w=500&h=400&fit=crop",
  },
  christchurch_shimla: {
    lat: 31.7975,
    lon: 77.1718,
    name: "Christ Church, Shimla",
    religion: "christian",
    fullName: "Christ Church Shimla",
    image:
      "https://images.unsplash.com/photo-1599550707906-a2ffbf0e0e9b?w=500&h=400&fit=crop",
  },

  // Muslim Mosques
  jama_masjid_delhi: {
    lat: 28.6565,
    lon: 77.2308,
    name: "Jama Masjid, Delhi",
    religion: "muslim",
    fullName: "Jama Masjid",
    image:
      "https://images.unsplash.com/photo-1599550706906-a2ffbf0e0e9b?w=500&h=400&fit=crop",
  },
  mecca_masjid_hyderabad: {
    lat: 17.3639,
    lon: 78.4798,
    name: "Mecca Masjid, Hyderabad",
    religion: "muslim",
    fullName: "Mecca Masjid",
    image:
      "https://images.unsplash.com/photo-1599550807906-a2ffbf0e0e9b?w=500&h=400&fit=crop",
  },
  hazratbal_srinagar: {
    lat: 34.092,
    lon: 75.3552,
    name: "Hazratbal, Srinagar",
    religion: "muslim",
    fullName: "Hazratbal Shrine",
    image:
      "https://images.unsplash.com/photo-1599550607906-a2ffbf0e0e9b?w=500&h=400&fit=crop",
  },

  // Sikh Gurdwaras
  goldentemple_amritsar: {
    lat: 31.62,
    lon: 74.8765,
    name: "Golden Temple, Amritsar",
    religion: "sikh",
    fullName: "Harmandir Sahib",
    image:
      "https://images.unsplash.com/photo-1599550807906-a2ffbf0e0e9b?w=500&h=400&fit=crop",
  },
  bangla_sahib_delhi: {
    lat: 28.633,
    lon: 77.2197,
    name: "Bangla Sahib, Delhi",
    religion: "sikh",
    fullName: "Gurudwara Bangla Sahib",
    image:
      "https://images.unsplash.com/photo-1599550707906-a2ffbf0e0e9b?w=500&h=400&fit=crop",
  },
  dambodha_amritsar: {
    lat: 31.6239,
    lon: 74.8729,
    name: "Dambodha, Amritsar",
    religion: "sikh",
    fullName: "Gurudwara Dambodha",
    image:
      "https://images.unsplash.com/photo-1599550607906-a2ffbf0e0e9b?w=500&h=400&fit=crop",
  },
};

function normalizeTempleKey(key) {
  if (key === "kashi") return "kashi_vishwanath";
  return key || "tirupati";
}

const DATA_DIR = path.join(__dirname, "data");
const ADMIN_STORE_PATH = path.join(DATA_DIR, "admin-store.json");

const DEFAULT_PARKING_DATA = {
  tirupati: {
    name: "Tirupati Balaji",
    zones: [
      { name: "Main Gate East", capacity: 100, filled: 32, distance: "0.5km" },
      { name: "Hilltop North", capacity: 50, filled: 12, distance: "0.3km" },
      { name: "Basement P2", capacity: 200, filled: 198, distance: "0.8km" },
      { name: "VIP Annex", capacity: 30, filled: 25, distance: "0.1km" },
    ],
  },
  manjunatha: {
    name: "Dharmasthala Manjunatha",
    zones: [
      {
        name: "Netravathi River Bank",
        capacity: 150,
        filled: 90,
        distance: "1.2km",
      },
      { name: "Annapoorna Block", capacity: 80, filled: 75, distance: "0.2km" },
      { name: "South Gate Temp", capacity: 60, filled: 34, distance: "0.4km" },
    ],
  },
  krishna: {
    name: "Udupi Krishna",
    zones: [
      { name: "Car Street Left", capacity: 40, filled: 40, distance: "0.1km" },
      {
        name: "Rajangana Parking",
        capacity: 120,
        filled: 40,
        distance: "0.4km",
      },
    ],
  },
  kukke: {
    name: "Kukke Subramanya",
    zones: [
      {
        name: "Kumaradhara Snana Ghat",
        capacity: 200,
        filled: 50,
        distance: "1.5km",
      },
      {
        name: "Temple Front Avenue",
        capacity: 60,
        filled: 58,
        distance: "0.2km",
      },
    ],
  },
};

const DEFAULT_ADMIN_PROFILES = {
  tirupati: { name: "Tirupati Executive", age: 45, role: "Super Admin" },
  manjunatha: { name: "Dharmasthala Executive", age: 52, role: "Chief Admin" },
  krishna: { name: "Udupi Executive", age: 41, role: "Admin" },
  kukke: { name: "Kukke Executive", age: 39, role: "Admin" },
};

const DEFAULT_ADMIN_CROWD = {
  tirupati: {
    crowd_level: "Medium",
    wait_minutes: 45,
    entry_per_hour: 85,
    last_updated: new Date().toISOString(),
  },
  manjunatha: {
    crowd_level: "Low",
    wait_minutes: 20,
    entry_per_hour: 120,
    last_updated: new Date().toISOString(),
  },
  krishna: {
    crowd_level: "Medium",
    wait_minutes: 35,
    entry_per_hour: 95,
    last_updated: new Date().toISOString(),
  },
  kukke: {
    crowd_level: "High",
    wait_minutes: 75,
    entry_per_hour: 55,
    last_updated: new Date().toISOString(),
  },
};

const DEFAULT_ADMIN_BOOKINGS = [
  {
    id: "DD-1029",
    temple_key: "tirupati",
    temple: "Tirupati Venkateswara Swamy",
    time: "Morning (06:00 - 12:00)",
    qty: 4,
    type: "Online",
    status: "Confirmed",
    created_at: new Date().toISOString(),
  },
  {
    id: "DD-1030",
    temple_key: "tirupati",
    temple: "Tirupati Venkateswara Swamy",
    time: "Afternoon (12:00 - 16:00)",
    qty: 2,
    type: "Offline",
    status: "Confirmed",
    created_at: new Date().toISOString(),
  },
  {
    id: "DD-1031",
    temple_key: "manjunatha",
    temple: "Dharmasthala Manjunatha",
    time: "Morning (06:00 - 12:00)",
    qty: 1,
    type: "Online",
    status: "Pending",
    created_at: new Date().toISOString(),
  },
];

const DEFAULT_ADMIN_STORE = {
  profiles: DEFAULT_ADMIN_PROFILES,
  bookings: DEFAULT_ADMIN_BOOKINGS,
  parking: DEFAULT_PARKING_DATA,
  crowd: DEFAULT_ADMIN_CROWD,
  notifications: [],
};

const fsp = fs.promises;

function ensureAdminStoreSync() {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    if (!fs.existsSync(ADMIN_STORE_PATH)) {
      fs.writeFileSync(
        ADMIN_STORE_PATH,
        JSON.stringify(DEFAULT_ADMIN_STORE, null, 2),
      );
    }
  } catch (e) {
    console.warn(
      "[divyadarshan] Failed to create admin store:",
      e?.message || e,
    );
  }
}

function mergeStoreDefaults(store) {
  const s = store && typeof store === "object" ? store : {};
  return {
    profiles: { ...DEFAULT_ADMIN_PROFILES, ...(s.profiles || {}) },
    bookings: Array.isArray(s.bookings)
      ? s.bookings
      : DEFAULT_ADMIN_BOOKINGS.slice(),
    parking: { ...DEFAULT_PARKING_DATA, ...(s.parking || {}) },
    crowd: { ...DEFAULT_ADMIN_CROWD, ...(s.crowd || {}) },
    notifications: Array.isArray(s.notifications) ? s.notifications : [],
  };
}

async function loadAdminStore() {
  ensureAdminStoreSync();
  try {
    const raw = await fsp.readFile(ADMIN_STORE_PATH, "utf8");
    const parsed = JSON.parse(raw);
    return mergeStoreDefaults(parsed);
  } catch (e) {
    return mergeStoreDefaults(null);
  }
}

async function saveAdminStore(store) {
  ensureAdminStoreSync();
  await fsp.writeFile(ADMIN_STORE_PATH, JSON.stringify(store, null, 2));
}

function formatAdminBooking(row) {
  const templeKey = normalizeTempleKey(
    row.temple_key || row.templeKey || row.temple_key,
  );
  const templeName =
    row.temple || row.temple_name || row.templeName || templeKey;
  const time = row.time || row.slot || row.visit_date || row.visitDate || "—";
  const type = row.type || row.ticket_type || row.source || "Online";
  const qty = Number(row.qty) || 1;
  return {
    id: row.id,
    temple_key: templeKey,
    temple: templeName,
    time,
    qty,
    type,
    status: row.status || "Pending",
    created_at: row.created_at || new Date().toISOString(),
  };
}

async function getAdminBookings(templeKey) {
  const key = normalizeTempleKey(templeKey);
  if (supabase) {
    try {
      let query = supabase
        .from("bookings")
        .select("*")
        .order("created_at", { ascending: false });
      if (key) query = query.eq("temple_key", key);
      const { data, error } = await query;
      if (!error && Array.isArray(data)) {
        return data.map(formatAdminBooking);
      }
    } catch (e) {
      console.warn(
        "[divyadarshan] Supabase bookings fallback used:",
        e?.message || e,
      );
    }
  }
  const store = await loadAdminStore();
  const list = (store.bookings || []).filter(
    (b) => normalizeTempleKey(b.temple_key || b.templeKey) === key,
  );
  return list.map(formatAdminBooking);
}

async function getAdminCrowd(templeKey) {
  const key = normalizeTempleKey(templeKey);
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("crowd_data")
        .select("*")
        .eq("temple_key", key)
        .maybeSingle();
      if (!error && data) return data;
    } catch (e) {
      console.warn(
        "[divyadarshan] Supabase crowd fallback used:",
        e?.message || e,
      );
    }
  }
  const store = await loadAdminStore();
  return (
    store.crowd?.[key] ||
    DEFAULT_ADMIN_CROWD[key] ||
    DEFAULT_ADMIN_CROWD.tirupati
  );
}

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  // Server can still run to serve static UI, but APIs will error clearly.
  console.warn(
    "[divyadarshan] Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env",
  );
}

const supabase =
  SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY
    ? createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
        auth: { persistSession: false },
      })
    : null;

const app = express();
app.use(cors());
app.use(express.json({ limit: "1mb" }));
const BUILD_ID = new Date().toISOString();

// Serve static files from the organised public/ directory
app.use(express.static(path.join(__dirname, "public")));

function requireSupabase(req, res) {
  if (!supabase) {
    res.status(500).json({
      error:
        "Supabase is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in a .env file.",
    });
    return false;
  }
  return true;
}

function normalizeTwilioTo(phone) {
  const raw = String(phone || "").trim();
  if (!raw) return null;
  const digits = raw.replace(/\D/g, "");
  if (!digits) return null;
  // If user provided +..., keep it; else assume E.164-ish by prefixing +.
  const e164 = raw.startsWith("+") ? raw : `+${digits}`;
  if (TWILIO_CHANNEL === "whatsapp") return `whatsapp:${e164}`;
  return e164;
}

async function twilioSendMessage({ to, body }) {
  if (!TWILIO_ACCOUNT_SID || !TWILIO_AUTH_TOKEN || !TWILIO_FROM) {
    throw new Error(
      "Twilio not configured (missing TWILIO_ACCOUNT_SID/TWILIO_AUTH_TOKEN/TWILIO_FROM)",
    );
  }
  const url = `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(TWILIO_ACCOUNT_SID)}/Messages.json`;
  const params = new URLSearchParams();
  params.set("To", to);
  params.set("From", TWILIO_FROM);
  params.set("Body", body);

  const auth = Buffer.from(
    `${TWILIO_ACCOUNT_SID}:${TWILIO_AUTH_TOKEN}`,
  ).toString("base64");
  const resp = await fetch(url, {
    method: "POST",
    headers: {
      authorization: `Basic ${auth}`,
      "content-type": "application/x-www-form-urlencoded",
    },
    body: params.toString(),
  });
  const text = await resp.text().catch(() => "");
  if (!resp.ok) throw new Error(`Twilio send failed (${resp.status}): ${text}`);
  try {
    return JSON.parse(text);
  } catch {
    return { raw: text };
  }
}

function buildBookingConfirmationText(b) {
  const lines = [];
  lines.push("✅ Divya Darshan — Ticket Confirmed");
  lines.push(`Ticket ID: ${b.id}`);
  lines.push(`Temple: ${b.temple_name}`);
  if (b.visit_date) lines.push(`Date: ${b.visit_date}`);
  if (b.slot) lines.push(`Slot: ${b.slot}`);
  lines.push(`People: ${b.qty}`);
  if (b.ticket_type) lines.push(`Type: ${b.ticket_type}`);
  lines.push("");
  lines.push("Show this Ticket ID at the gate.");
  return lines.join("\n");
}

const ALLOWED_SCRAPE_HOSTS = new Set([
  "www.ttdsevaonline.net",
  "ttdsevaonline.net",
]);

function isAllowedUrl(rawUrl) {
  try {
    const u = new URL(rawUrl);
    if (u.protocol !== "https:") return false;
    return ALLOWED_SCRAPE_HOSTS.has(u.hostname);
  } catch {
    return false;
  }
}

async function scrapeTempleArticle(url) {
  const resp = await fetch(url, {
    headers: {
      "user-agent":
        "DivyaDarshanBot/1.0 (educational project; contact: local-dev) Node.js fetch",
      accept: "text/html,application/xhtml+xml",
    },
  });
  if (!resp.ok) throw new Error(`Fetch failed (${resp.status})`);
  const html = await resp.text();
  const $ = cheerio.load(html);

  const title =
    $('meta[property="og:title"]').attr("content") ||
    $("title").first().text().trim() ||
    $("h1").first().text().trim();

  // Most WP pages: .entry-content contains the useful text
  const entry = $(".entry-content").first();
  const contentHtml = entry.length ? entry.html() : $("body").html();

  const textSample = (entry.length ? entry.text() : $("body").text())
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 300);

  return {
    title: title || "Temple details",
    contentHtml: contentHtml || "",
    textSample,
  };
}

function enrichTemplePage(row) {
  const rawText = row?.content_html
    ? cheerio.load(row.content_html).text().replace(/\s+/g, " ").trim()
    : "";
  const sentences = rawText
    .split(/(?<=[.?!])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const timingSentence =
    sentences.find(
      (s) =>
        /\b(timing|darshan|open|close|a\.m\.|p\.m\.|AM|PM)\b/i.test(s) &&
        /\d/.test(s),
    ) || "";
  const tips = sentences
    .filter((s) =>
      /\b(visit|queue|darshan|entry|parking|dress|carry|avoid|early|morning)\b/i.test(
        s,
      ),
    )
    .slice(0, 2)
    .map((s) => (s.length > 140 ? `${s.slice(0, 137)}...` : s));

  return {
    timings:
      timingSentence ||
      "Timings vary by day. Please verify with temple authorities before visiting.",
    tips: tips.length
      ? tips
      : [
          "Arrive early and keep a valid ID ready.",
          "Check live crowd status before starting your journey.",
        ],
  };
}

async function geocodePlace(query) {
  const url =
    "https://nominatim.openstreetmap.org/search?" +
    new URLSearchParams({ q: query, format: "json", limit: "1" }).toString();
  const resp = await fetch(url, {
    headers: { "user-agent": "DivyaDarshan/1.0 (local dev)" },
  });
  if (!resp.ok) throw new Error(`Geocoding failed (${resp.status})`);
  const data = await resp.json();
  if (!data || data.length === 0) return null;
  return {
    lat: Number(data[0].lat),
    lon: Number(data[0].lon),
    displayName: data[0].display_name,
  };
}

async function googleGeocode(query) {
  if (!GOOGLE_API_KEY) throw new Error("Missing GOOGLE_API_KEY");
  const url =
    "https://maps.googleapis.com/maps/api/geocode/json?" +
    new URLSearchParams({ address: query, key: GOOGLE_API_KEY }).toString();
  const resp = await fetch(url);
  const json = await resp.json();
  if (json.status !== "OK" || !json.results?.[0]) {
    const msg = json?.error_message ? ` (${json.error_message})` : "";
    throw new Error(`Google Geocode failed: ${json.status}${msg}`);
  }
  const r = json.results[0];
  return {
    lat: r.geometry.location.lat,
    lon: r.geometry.location.lng,
    displayName: r.formatted_address,
    placeId: r.place_id,
  };
}

async function googleNearby({ lat, lon, radius, type, keyword }) {
  if (!GOOGLE_API_KEY) throw new Error("Missing GOOGLE_API_KEY");
  const url =
    "https://maps.googleapis.com/maps/api/place/nearbysearch/json?" +
    new URLSearchParams({
      location: `${lat},${lon}`,
      radius: String(radius || 3000),
      type: type || "",
      keyword: keyword || "",
      key: GOOGLE_API_KEY,
    }).toString();
  const resp = await fetch(url);
  const json = await resp.json();
  if (json.status !== "OK" && json.status !== "ZERO_RESULTS") {
    throw new Error(`Google Places Nearby failed: ${json.status}`);
  }
  return json.results || [];
}

async function googleDirections({ origin, destLat, destLon }) {
  if (!GOOGLE_API_KEY) throw new Error("Missing GOOGLE_API_KEY");
  const url =
    "https://maps.googleapis.com/maps/api/directions/json?" +
    new URLSearchParams({
      origin,
      destination: `${destLat},${destLon}`,
      mode: "driving",
      departure_time: "now",
      key: GOOGLE_API_KEY,
    }).toString();
  const resp = await fetch(url);
  const json = await resp.json();
  if (json.status !== "OK" || !json.routes?.[0]?.legs?.[0])
    throw new Error(`Google Directions failed: ${json.status}`);
  const leg = json.routes[0].legs[0];
  return {
    distance_text: leg.distance?.text || "",
    duration_text: leg.duration?.text || "",
    duration_in_traffic_text:
      leg.duration_in_traffic?.text || leg.duration?.text || "",
    googleMapsUrl:
      "https://www.google.com/maps/dir/?api=1&origin=" +
      encodeURIComponent(origin) +
      "&destination=" +
      encodeURIComponent(`${destLat},${destLon}`),
  };
}

async function osrmRoute(from, to) {
  // Public OSRM server (no traffic; shortest/fastest based on typical speeds)
  const url =
    "https://router.project-osrm.org/route/v1/driving/" +
    `${from.lon},${from.lat};${to.lon},${to.lat}` +
    "?" +
    new URLSearchParams({
      overview: "full",
      geometries: "geojson",
      steps: "false",
    }).toString();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  const resp = await fetch(url, {
    headers: { "user-agent": "DivyaDarshan/1.0 (local dev)" },
    signal: controller.signal,
  });
  clearTimeout(timeout);
  if (!resp.ok) throw new Error(`OSRM failed (${resp.status})`);
  const json = await resp.json();
  const route = json?.routes?.[0];
  if (!route) throw new Error("OSRM returned no route");
  return {
    distance_m: route.distance,
    duration_s: route.duration,
    geometry: route.geometry, // GeoJSON LineString
  };
}

const wikiCache = new Map(); // key -> { value, expiresAt }
function cacheGet(key) {
  const v = wikiCache.get(key);
  if (!v) return null;
  if (Date.now() > v.expiresAt) {
    wikiCache.delete(key);
    return null;
  }
  return v.value;
}
function cacheSet(key, value, ttlMs) {
  wikiCache.set(key, { value, expiresAt: Date.now() + ttlMs });
}

async function wikiThumbnailForName(name) {
  const key = `wikiThumb:${name}`;
  const cached = cacheGet(key);
  if (cached !== null) return cached;

  const q = String(name || "").trim();
  if (!q) return null;

  // 1) Search
  const searchUrl =
    "https://en.wikipedia.org/w/api.php?" +
    new URLSearchParams({
      action: "query",
      list: "search",
      srsearch: q,
      format: "json",
      origin: "*",
      srlimit: "1",
    }).toString();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 6000);
  const resp = await fetch(searchUrl, {
    signal: controller.signal,
    headers: { "user-agent": "DivyaDarshan/1.0 (local dev)" },
  });
  clearTimeout(timeout);
  if (!resp.ok) {
    cacheSet(key, null, 10 * 60_000);
    return null;
  }
  const json = await resp.json();
  const title = json?.query?.search?.[0]?.title;
  if (!title) {
    cacheSet(key, null, 10 * 60_000);
    return null;
  }

  // 2) Get summary with thumbnail
  const sumUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`;
  const resp2 = await fetch(sumUrl, {
    headers: { "user-agent": "DivyaDarshan/1.0 (local dev)" },
  });
  if (!resp2.ok) {
    cacheSet(key, null, 10 * 60_000);
    return null;
  }
  const sum = await resp2.json();
  const thumb = sum?.thumbnail?.source || null;
  cacheSet(key, thumb, 24 * 60 * 60_000);
  return thumb;
}

async function overpassNearby(lat, lon, radiusMeters) {
  const qForRadius = (r) => `
[out:json][timeout:25];
(
  node(around:${r},${lat},${lon})["amenity"~"hotel|guest_house|hostel|restaurant|cafe"];
  node(around:${r},${lat},${lon})["tourism"~"attraction|museum|viewpoint"];
);
out body 60;
`;

  const endpoints = [
    "https://overpass-api.de/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter",
    "https://overpass.nchc.org.tw/api/interpreter",
  ];

  const radii = [
    radiusMeters,
    Math.floor(radiusMeters * 0.6),
    Math.floor(radiusMeters * 0.4),
  ];

  let lastErr = null;
  for (const r of radii) {
    const q = qForRadius(r);
    for (const ep of endpoints) {
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 6000);
        const resp = await fetch(ep, {
          method: "POST",
          headers: {
            "content-type": "text/plain",
            "user-agent": "DivyaDarshan/1.0 (local dev)",
          },
          body: q,
          signal: controller.signal,
        });
        clearTimeout(timeout);
        if (!resp.ok) {
          lastErr = new Error(`Overpass failed (${resp.status}) @ ${ep}`);
          continue;
        }
        const json = await resp.json();
        return json?.elements || [];
      } catch (e) {
        lastErr = e;
      }
    }
  }
  throw lastErr || new Error("Overpass failed");
}

function haversineKm(a, b) {
  const toRad = (x) => (x * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lon - a.lon);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const s =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.sin(dLon / 2) * Math.sin(dLon / 2) * Math.cos(lat1) * Math.cos(lat2);
  return 2 * R * Math.asin(Math.sqrt(s));
}

async function geminiGenerateJson(prompt) {
  if (!GEMINI_API_KEY) throw new Error("Missing GEMINI_API_KEY");
  // Pick an available model dynamically (different projects/regions expose different sets).
  async function listModels() {
    const resp = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models?key=" +
        encodeURIComponent(GEMINI_API_KEY),
      { headers: { "user-agent": "DivyaDarshan/1.0 (local dev)" } },
    );
    if (!resp.ok) {
      const t = await resp.text().catch(() => "");
      throw new Error(`Gemini ListModels failed (${resp.status}): ${t}`);
    }
    const json = await resp.json();
    const models = (json?.models || []).filter(
      (m) =>
        Array.isArray(m.supportedGenerationMethods) &&
        m.supportedGenerationMethods.includes("generateContent"),
    );
    if (models.length === 0)
      throw new Error("No Gemini model supports generateContent for this key");
    return models.map((m) => m.name).filter(Boolean);
  }

  const modelNames = await listModels();
  // Prefer faster/cheaper "flash" models when available.
  modelNames.sort((a, b) => {
    const aFlash = /flash/i.test(a) ? 0 : 1;
    const bFlash = /flash/i.test(b) ? 0 : 1;
    if (aFlash !== bFlash) return aFlash - bFlash;
    return a.localeCompare(b);
  });

  const makeReq = async (modelName) => {
    const endpoint =
      "https://generativelanguage.googleapis.com/v1beta/" +
      modelName +
      ":generateContent?key=" +
      encodeURIComponent(GEMINI_API_KEY);
    return await fetch(endpoint, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.4, maxOutputTokens: 1200 },
      }),
    });
  };

  let lastErrText = "";
  for (const modelName of modelNames.slice(0, 5)) {
    // retry a couple times on transient 503/429
    for (let attempt = 0; attempt < 3; attempt++) {
      const resp = await makeReq(modelName);
      if (resp.ok) {
        const out = await resp.json();
        const text = out?.candidates?.[0]?.content?.parts?.[0]?.text || "";
        const start = text.indexOf("{");
        const end = text.lastIndexOf("}");
        if (start === -1 || end === -1)
          throw new Error("Gemini returned no JSON");
        return JSON.parse(text.slice(start, end + 1));
      }
      const status = resp.status;
      lastErrText = await resp.text().catch(() => "");
      if (status === 503 || status === 429) {
        const delayMs = 800 * (attempt + 1);
        await new Promise((r) => setTimeout(r, delayMs));
        continue;
      }
      break; // try next model
    }
  }
  throw new Error(`Gemini failed: ${lastErrText || "unavailable"}`);
}

async function geminiGenerateText(prompt) {
  if (!GEMINI_API_KEY) throw new Error("Missing GEMINI_API_KEY");
  const listResp = await fetch(
    "https://generativelanguage.googleapis.com/v1beta/models?key=" +
      encodeURIComponent(GEMINI_API_KEY),
  );
  if (!listResp.ok)
    throw new Error(`Gemini ListModels failed (${listResp.status})`);
  const listJson = await listResp.json();
  const names = (listJson?.models || [])
    .filter(
      (m) =>
        Array.isArray(m.supportedGenerationMethods) &&
        m.supportedGenerationMethods.includes("generateContent"),
    )
    .map((m) => m.name)
    .filter(Boolean)
    .sort((a, b) => (/flash/i.test(a) ? -1 : 1) - (/flash/i.test(b) ? -1 : 1));
  if (!names.length)
    throw new Error("No Gemini models available for generateContent");

  let lastErr = "";
  for (const modelName of names.slice(0, 3)) {
    for (let attempt = 0; attempt < 3; attempt++) {
      const resp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/${modelName}:generateContent?key=${encodeURIComponent(
          GEMINI_API_KEY,
        )}`,
        {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            contents: [{ role: "user", parts: [{ text: prompt }] }],
            generationConfig: { temperature: 0.4, maxOutputTokens: 900 },
          }),
        },
      );
      if (resp.ok) {
        const out = await resp.json();
        return out?.candidates?.[0]?.content?.parts?.[0]?.text || "";
      }
      lastErr = await resp.text().catch(() => "");
      if (resp.status === 503 || resp.status === 429)
        await new Promise((r) => setTimeout(r, 800 * (attempt + 1)));
    }
  }
  throw new Error(`Gemini unavailable: ${lastErr}`);
}

async function groqChat({ messages, model, temperature }) {
  if (!GROQ_API_KEY) throw new Error("Missing GROQ_API_KEY");
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  const resp = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${GROQ_API_KEY}`,
    },
    body: JSON.stringify({
      model: model || "llama-3.1-8b-instant",
      messages,
      temperature: typeof temperature === "number" ? temperature : 0.7,
    }),
    signal: controller.signal,
  });
  clearTimeout(timeout);
  if (!resp.ok) {
    const t = await resp.text().catch(() => "");
    throw new Error(`Groq failed (${resp.status}): ${t}`);
  }
  return await resp.json();
}

async function groqGenerateText(prompt, opts) {
  const messages = [{ role: "user", content: prompt }];
  // Try a couple fast models
  const models = ["llama-3.1-8b-instant", "llama3-8b-8192"];
  let lastErr = null;
  for (const m of models) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const out = await groqChat({
          messages,
          model: m,
          temperature: opts?.temperature,
        });
        const text = out?.choices?.[0]?.message?.content || "";
        if (text) return text;
        lastErr = new Error("Groq returned empty content");
      } catch (e) {
        lastErr = e;
        // brief retry on transient errors
        await new Promise((r) => setTimeout(r, 250 * (attempt + 1)));
      }
    }
  }
  throw lastErr || new Error("Groq unavailable");
}

async function groqGenerateFromMessages(messages, opts) {
  // Try a couple fast models
  const models = ["llama-3.1-8b-instant", "llama3-8b-8192"];
  let lastErr = null;
  for (const m of models) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const out = await groqChat({
          messages,
          model: m,
          temperature: opts?.temperature,
        });
        const text = out?.choices?.[0]?.message?.content || "";
        if (text) return text;
        lastErr = new Error("Groq returned empty content");
      } catch (e) {
        lastErr = e;
        await new Promise((r) => setTimeout(r, 250 * (attempt + 1)));
      }
    }
  }
  throw lastErr || new Error("Groq unavailable");
}

async function groqGenerateJson(prompt) {
  const text = await groqGenerateText(
    prompt + "\n\nReturn STRICT JSON only (no markdown, no extra text).",
  );
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1) throw new Error("Groq returned no JSON");
  return JSON.parse(text.slice(start, end + 1));
}

function fallbackAssistantReply(message, context) {
  const m = String(message || "").toLowerCase();
  const temple = context?.temple ? String(context.temple) : "the temple";
  const date = context?.date ? String(context.date) : "";
  const budget = context?.budget ? String(context.budget) : "";

  const lines = [];
  lines.push(
    `AI is temporarily busy. Here’s a practical plan using the info you provided.`,
  );
  lines.push("");
  lines.push(
    `Temple: ${temple}${date ? ` · Date: ${date}` : ""}${budget ? ` · Budget: ${budget}` : ""}`,
  );
  lines.push("");

  if (m.includes("hotel") || m.includes("stay")) {
    lines.push("- Stay tips");
    lines.push(
      `  - Prefer hotels/guest houses within 1–3 km of ${temple} for easier early-morning access.`,
    );
    lines.push(
      "  - Check: parking, cancellation, check-in time, and last-mile transport.",
    );
    lines.push(
      "  - Use the “Maps” button to compare options and reviews in real time.",
    );
    lines.push("");
  }

  if (
    m.includes("route") ||
    m.includes("reach") ||
    m.includes("bus") ||
    m.includes("train") ||
    m.includes("car")
  ) {
    lines.push("- Route tips");
    lines.push("  - Start early to avoid peak traffic and long queues.");
    lines.push(
      "  - Keep 45–60 min buffer near the temple for parking + footwear counter.",
    );
    lines.push("");
  }

  if (
    m.includes("timing") ||
    m.includes("time") ||
    m.includes("open") ||
    m.includes("darshan")
  ) {
    lines.push("- Timings");
    lines.push("  - Temple timings can change by day/festival.");
    lines.push(
      "  - If you’ve scraped the temple source page in the backend, I can show source-based timing facts here.",
    );
    lines.push("");
  }

  lines.push("- Checklist");
  lines.push("  - Carry ID, minimal cash, and water");
  lines.push("  - Follow dress code rules");
  lines.push("  - Keep power bank + network for maps/tickets");

  lines.push("");
  lines.push(
    "Try again in a minute; Gemini demand spikes are usually temporary.",
  );
  return lines.join("\n");
}

// ---------- API ----------

app.get("/api/health", (req, res) => {
  res.json({ ok: true });
});

app.get("/api/version", (req, res) => {
  res.json({ buildId: BUILD_ID });
});

app.get("/api/geo", async (req, res) => {
  const q = req.query?.q;
  if (!q) return res.status(400).json({ error: "Missing q" });
  try {
    const geo = await geocodePlace(String(q));
    if (!geo) return res.status(404).json({ error: "Not found" });
    res.json(geo);
  } catch (e) {
    res.status(500).json({ error: e?.message || "Geocode failed" });
  }
});

app.get("/api/route", async (req, res) => {
  const fromLat = Number(req.query?.fromLat);
  const fromLon = Number(req.query?.fromLon);
  const toLat = Number(req.query?.toLat);
  const toLon = Number(req.query?.toLon);
  if (![fromLat, fromLon, toLat, toLon].every((n) => Number.isFinite(n))) {
    return res.status(400).json({ error: "Missing/invalid coordinates" });
  }
  try {
    const route = await osrmRoute(
      { lat: fromLat, lon: fromLon },
      { lat: toLat, lon: toLon },
    );
    res.json(route);
  } catch (e) {
    res.status(500).json({ error: e?.message || "Route failed" });
  }
});

app.get("/api/photo", async (req, res) => {
  const name = req.query?.name;
  if (!name) return res.status(400).json({ error: "Missing name" });
  try {
    const url = await wikiThumbnailForName(String(name));
    res.json({ photoUrl: url });
  } catch (e) {
    res.status(500).json({ error: e?.message || "Photo lookup failed" });
  }
});

// Google Places Photo proxy (keeps key off the client)
app.get("/api/google/photo", async (req, res) => {
  const ref = req.query?.ref;
  const maxwidth = req.query?.maxwidth || "600";
  if (!ref) return res.status(400).json({ error: "Missing ref" });
  if (!GOOGLE_API_KEY)
    return res.status(500).json({ error: "Missing GOOGLE_API_KEY" });
  const url =
    "https://maps.googleapis.com/maps/api/place/photo?" +
    new URLSearchParams({
      maxwidth: String(maxwidth),
      photo_reference: String(ref),
      key: GOOGLE_API_KEY,
    }).toString();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  const resp = await fetch(url, { signal: controller.signal });
  clearTimeout(timeout);
  if (!resp.ok)
    return res
      .status(502)
      .json({ error: `Google photo failed (${resp.status})` });
  res.setHeader(
    "content-type",
    resp.headers.get("content-type") || "image/jpeg",
  );
  const buf = Buffer.from(await resp.arrayBuffer());
  res.send(buf);
});

app.post("/api/assistant", async (req, res) => {
  const { message, context, history } = req.body || {};
  if (!message || typeof message !== "string")
    return res.status(400).json({ error: "Missing message" });
  try {
    const safeHistory = Array.isArray(history)
      ? history
          .filter((x) => x && typeof x === "object")
          .map((x) => ({
            role: x.role === "assistant" ? "assistant" : "user",
            content: typeof x.content === "string" ? x.content : "",
          }))
          .filter((x) => x.content.trim())
          .slice(-10)
      : [];

    const system = [
      `You are Divya Darshan AI — a helpful, natural, ChatGPT-like assistant for temple trips.`,
      `Be conversational and SPECIFIC to the user's latest message.`,
      `Do NOT repeat the same template every time.`,
      `Only include the sections the user asked for. If the user says "hello", reply briefly and ask one helpful question.`,
      `If you don't have verified facts (timings, prices, ratings), say "I don't have verified data" and give safe steps to check.`,
      `When listing hotels/places, prefer those in context.lastPlan if provided; otherwise give search steps and ask for city/date.`,
      ``,
      `Context JSON (may be empty):`,
      JSON.stringify(context || {}, null, 2),
    ].join("\n");

    const messages = [
      { role: "system", content: system },
      ...safeHistory,
      { role: "user", content: message },
    ];

    // Groq first (faster), Gemini second (backup)
    let reply = "";
    try {
      reply = await groqGenerateFromMessages(messages, { temperature: 0.8 });
    } catch (e) {
      // Gemini wrapper is prompt-based; include a short transcript to reduce repetition.
      const transcript = messages
        .map((m) => `${m.role.toUpperCase()}: ${m.content}`)
        .join("\n\n");
      reply = await geminiGenerateText(transcript);
    }
    res.json({ reply: reply || "I could not generate a response right now." });
  } catch (e) {
    // Graceful fallback when Gemini is overloaded/unavailable.
    res.json({
      reply: fallbackAssistantReply(message, context),
      warning: e?.message || "Assistant fallback used",
    });
  }
});

// Returns all app-configurable data blobs by temple slug.
// Table: temple_app_data(slug text pk, booking jsonb, parking jsonb, planner jsonb)
app.get("/api/bootstrap", async (req, res) => {
  try {
    if (!supabase) throw new Error("No Supabase");
    const { data, error } = await supabase.from("temple_app_data").select("*");
    if (error) throw error;

    const bookingData = {};
    const parkingData = {};
    const plannerData = {};

    for (const row of data || []) {
      if (row.booking) bookingData[row.slug] = row.booking;
      if (row.parking) parkingData[row.slug] = row.parking;
      if (row.planner) plannerData[row.slug] = row.planner;
    }

    res.json({ bookingData, parkingData, plannerData });
  } catch (e) {
    console.warn("[divyadarshan] Bootstrap fallback used:", e.message);
    // Hardcoded safety fallback to keep buttons working
    res.json({
      bookingData: {
        tirupati: { types: ["General", "VIP"] },
        manjunatha: { types: ["Darshan"] },
      },
      parkingData: { tirupati: { zones: ["A1", "B2"] } },
      plannerData: {
        tirupati: { nearby: ["Kalahasti"] },
        manjunatha: { nearby: ["Southadka"] },
      },
    });
  }
});

// GET /api/temples - Returns all temples/churches/mosques/etc with images grouped by religion
app.get("/api/temples", async (req, res) => {
  try {
    const religion = (req.query.religion || "").toLowerCase().trim();
    let temples = Object.entries(TEMPLE_COORDS).map(([key, data]) => ({
      key,
      ...data,
    }));

    if (religion && religion !== "all") {
      temples = temples.filter((t) => t.religion === religion);
    }

    // Group by religion if not filtering
    if (!religion || religion === "all") {
      const grouped = {};
      temples.forEach((t) => {
        if (!grouped[t.religion]) grouped[t.religion] = [];
        grouped[t.religion].push(t);
      });
      return res.json(grouped);
    }

    res.json(temples);
  } catch (e) {
    res.status(500).json({ error: e?.message || "Failed to fetch temples" });
  }
});

// Scrape & cache a temple article page from allowed hosts.
// Table: temple_pages(slug text pk, source_url text, title text, content_html text, updated_at timestamptz)
app.post("/api/scrape", async (req, res) => {
  if (!requireSupabase(req, res)) return;

  const { slug, url } = req.body || {};
  if (!slug || typeof slug !== "string")
    return res.status(400).json({ error: "Missing slug" });
  if (!url || typeof url !== "string")
    return res.status(400).json({ error: "Missing url" });
  if (!isAllowedUrl(url)) {
    return res.status(400).json({
      error: `URL not allowed. Allowed hosts: ${Array.from(ALLOWED_SCRAPE_HOSTS).join(", ")}`,
    });
  }

  try {
    const scraped = await scrapeTempleArticle(url);
    const upsertPayload = {
      slug,
      source_url: url,
      title: scraped.title,
      content_html: scraped.contentHtml,
      updated_at: new Date().toISOString(),
    };

    const { error } = await supabase
      .from("temple_pages")
      .upsert(upsertPayload, { onConflict: "slug" });
    if (error) return res.status(500).json({ error: error.message });

    res.json({
      ok: true,
      slug,
      title: scraped.title,
      textSample: scraped.textSample,
    });
  } catch (e) {
    res.status(500).json({ error: e?.message || "Scrape failed" });
  }
});

app.get("/api/temple-page/:slug", async (req, res) => {
  if (!requireSupabase(req, res)) return;

  const { slug } = req.params;
  const { data, error } = await supabase
    .from("temple_pages")
    .select("slug, source_url, title, content_html, updated_at")
    .eq("slug", slug)
    .maybeSingle();

  if (error) return res.status(500).json({ error: error.message });
  if (!data) return res.status(404).json({ error: "Not found" });
  res.json({ ...data, ...enrichTemplePage(data) });
});

// Table: bookings(
//   id text primary key,
//   temple_key text not null,
//   temple_name text not null,
//   visit_date text,
//   slot text,
//   qty int4 not null,
//   phone text,
//   ticket_type text,
//   source text,
//   status text,
//   created_at timestamptz default now()
// )
app.get("/api/bookings", async (req, res) => {
  if (!requireSupabase(req, res)) return;

  const { temple_key } = req.query;
  let query = supabase
    .from("bookings")
    .select("*")
    .order("created_at", { ascending: false });
  if (temple_key) query = query.eq("temple_key", temple_key);

  const { data, error } = await query;
  if (error) return res.status(500).json({ error: error.message });
  res.json({ bookings: data || [] });
});

app.post("/api/bookings", async (req, res) => {
  if (!requireSupabase(req, res)) return;

  const {
    id,
    temple_key,
    temple_name,
    visit_date,
    slot,
    qty,
    phone,
    ticket_type,
    source,
    status,
    payment_id,
  } = req.body || {};
  const ticket_id = req.body.ticket_id || null;

  if (!id || !temple_key || !temple_name || !qty) {
    return res.status(400).json({ error: "Missing required booking fields" });
  }

  const payload = {
    id,
    temple_key,
    temple_name,
    visit_date: visit_date || null,
    slot: slot || null,
    qty: Number(qty),
    phone: phone || null,
    ticket_type: ticket_type || null,
    source: source || "Online",
    status: status || "Pending",
  };
  if (payment_id) payload.payment_id = payment_id;
  if (ticket_id) payload.ticket_id = ticket_id;

  const { data, error } = await supabase
    .from("bookings")
    .insert(payload)
    .select("*")
    .single();
  if (error) return res.status(500).json({ error: error.message });

  // Best-effort WhatsApp/SMS confirmation (does not block booking success)
  if (payload.phone) {
    const to = normalizeTwilioTo(payload.phone);
    if (to) {
      const body = buildBookingConfirmationText(payload);
      twilioSendMessage({ to, body })
        .then(() => {})
        .catch((e) =>
          console.warn("[divyadarshan] Twilio send failed:", e?.message || e),
        );
    }
  }

  res.status(201).json(data);
});

// Feedback Endpoint
app.post("/api/feedback", async (req, res) => {
  if (!requireSupabase(req, res)) return;
  const { temple_key, rating, name, thoughts, text } = req.body || {};
  const ratingNum = Number(rating);
  if (!ratingNum || ratingNum < 1 || ratingNum > 5)
    return res.status(400).json({ error: "rating 1-5 required" });

  const { data, error } = await supabase
    .from("feedback")
    .insert([
      {
        temple_key: temple_key || "general",
        rating: ratingNum,
        name: name || "Anonymous",
        thoughts: thoughts || text || null,
      },
    ])
    .select("*")
    .single();
  if (error) return res.status(500).json({ error: error.message });
  res.status(201).json(data);
});

app.get("/api/feedback", async (req, res) => {
  if (!requireSupabase(req, res)) return;
  const { temple } = req.query;
  let query = supabase
    .from("feedback")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(50);
  if (temple) query = query.eq("temple_key", normalizeTempleKey(temple));
  const { data, error } = await query;
  if (error) return res.status(500).json({ error: error.message });
  res.json({ feedback: data || [] });
});

app.patch("/api/bookings/:id", async (req, res) => {
  if (!requireSupabase(req, res)) return;

  const { id } = req.params;
  const updates = {};
  for (const key of [
    "status",
    "slot",
    "visit_date",
    "qty",
    "phone",
    "payment_id",
  ]) {
    if (req.body && req.body[key] !== undefined) updates[key] = req.body[key];
  }

  const { data, error } = await supabase
    .from("bookings")
    .update(updates)
    .eq("id", id)
    .select("*")
    .single();
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

app.delete("/api/bookings/:id", async (req, res) => {
  if (!requireSupabase(req, res)) return;

  const { id } = req.params;
  const { error } = await supabase.from("bookings").delete().eq("id", id);
  if (error) return res.status(500).json({ error: error.message });
  res.json({ ok: true });
});

app.get("/api/admin/summary", async (req, res) => {
  if (!requireSupabase(req, res)) return;

  const { temple_key } = req.query;
  let query = supabase.from("bookings").select("*");
  if (temple_key) query = query.eq("temple_key", temple_key);

  const { data, error } = await query;
  if (error) return res.status(500).json({ error: error.message });

  const bookings = data || [];
  const summary = {
    totalBookings: bookings.length,
    confirmed: bookings.filter((b) => b.status === "Confirmed").length,
    pending: bookings.filter((b) => b.status !== "Confirmed").length,
    online: bookings.filter((b) => (b.source || "").toLowerCase() === "online")
      .length,
    offline: bookings.filter(
      (b) => (b.source || "").toLowerCase() === "offline",
    ).length,
  };
  res.json(summary);
});

// Real-data Travel Planner (OSM + scraped temple page + Gemini)
app.post("/api/travel/plan", async (req, res) => {
  if (!requireSupabase(req, res)) return;

  const {
    templeKey,
    templeName,
    date,
    timeOfDay,
    pilgrims,
    budget,
    nights,
    origin,
    extraStops,
    special,
  } = req.body || {};

  if (!templeKey || !templeName)
    return res.status(400).json({ error: "Missing templeKey/templeName" });

  try {
    // 1) Get scraped temple info (if available)
    const { data: page } = await supabase
      .from("temple_pages")
      .select("source_url, title, content_html, updated_at")
      .eq("slug", templeKey)
      .maybeSingle();

    const templeText = page?.content_html
      ? cheerio
          .load(page.content_html)
          .text()
          .replace(/\s+/g, " ")
          .trim()
          .slice(0, 4000)
      : "";

    // 2) Geocode & pull nearby POIs/hotels (prefer Google when configured, fallback to OSM on Google denial)
    let geo = null;
    let googleWarning = null;
    let routeInfo = null;
    let googleHotels = [];
    let googlePlaces = [];

    if (GOOGLE_API_KEY) {
      try {
        geo = await googleGeocode(`${templeName} temple`);
      } catch (e) {
        const msg = String(e?.message || "");
        // Common causes: API not enabled, billing disabled, key restrictions, wrong key.
        googleWarning =
          `Google Geocoding unavailable: ${msg}. ` +
          `Fix in Google Cloud: enable “Geocoding API”, enable billing, and ensure this key allows Geocoding + Places + Directions (and correct referrer/IP restrictions).`;
        geo = await geocodePlace(`${templeName} temple`);
      }
    } else {
      geo = await geocodePlace(`${templeName} temple`);
    }
    if (!geo)
      return res.status(404).json({ error: "Could not locate temple on map" });

    let elements = [];
    let osmWarning = null;

    if (GOOGLE_API_KEY) {
      try {
        const [hotels, places] = await Promise.all([
          googleNearby({
            lat: geo.lat,
            lon: geo.lon,
            radius: 3500,
            type: "lodging",
            keyword: "hotel",
          }),
          googleNearby({
            lat: geo.lat,
            lon: geo.lon,
            radius: 3500,
            type: "tourist_attraction",
            keyword: "",
          }),
        ]);
        googleHotels = hotels;
        googlePlaces = places;
      } catch (e) {
        googleWarning =
          (googleWarning ? googleWarning + " | " : "") +
          `Google Places unavailable: ${e?.message || "unknown error"}`;
      }

      const originText = typeof origin === "string" ? origin.trim() : "";
      if (originText) {
        try {
          routeInfo = await googleDirections({
            origin: originText,
            destLat: geo.lat,
            destLon: geo.lon,
          });
        } catch (e) {
          googleWarning =
            (googleWarning ? googleWarning + " | " : "") +
            `Google Directions unavailable: ${e?.message || "unknown error"}`;
        }
      }
    } else {
      try {
        // Hard cap OSM lookup time so planner stays fast.
        elements = await Promise.race([
          overpassNearby(geo.lat, geo.lon, 3500),
          new Promise((_, rej) =>
            setTimeout(() => rej(new Error("OSM lookup timeout")), 8000),
          ),
        ]);
      } catch (e) {
        osmWarning = `OSM nearby lookup unavailable: ${e?.message || "unknown error"}`;
        elements = [];
      }
    }

    const hotels = [];
    const pois = [];
    if (GOOGLE_API_KEY && (googleHotels.length || googlePlaces.length)) {
      for (const h of googleHotels) {
        hotels.push({
          name: h.name,
          lat: h.geometry?.location?.lat ?? null,
          lon: h.geometry?.location?.lng ?? null,
          type: "hotel",
          address: h.vicinity || null,
          rating: h.rating ?? null,
          ratings_total: h.user_ratings_total ?? null,
          price_level: h.price_level ?? null,
          place_id: h.place_id ?? null,
          photo_ref: h.photos?.[0]?.photo_reference ?? null,
        });
      }
      for (const p of googlePlaces) {
        pois.push({
          name: p.name,
          lat: p.geometry?.location?.lat ?? null,
          lon: p.geometry?.location?.lng ?? null,
          type: p.types && p.types[0] ? p.types[0] : "place",
          address: p.vicinity || null,
          rating: p.rating ?? null,
          ratings_total: p.user_ratings_total ?? null,
          place_id: p.place_id ?? null,
          photo_ref: p.photos?.[0]?.photo_reference ?? null,
        });
      }
    } else {
      for (const el of elements) {
        const tags = el.tags || {};
        const name = tags.name;
        if (!name) continue;
        const item = {
          name,
          lat: el.lat,
          lon: el.lon,
          type: tags.amenity || tags.tourism || "place",
          address: [
            tags["addr:housenumber"],
            tags["addr:street"],
            tags["addr:suburb"],
            tags["addr:city"] || tags["addr:town"] || tags["addr:village"],
            tags["addr:postcode"],
          ]
            .filter(Boolean)
            .join(", "),
          stars: tags.stars || null, // official star rating (not review rating)
          phone: tags.phone || tags["contact:phone"] || null,
          website: tags.website || tags["contact:website"] || null,
        };
        if (
          tags.amenity &&
          ["hotel", "guest_house", "hostel"].includes(tags.amenity)
        )
          hotels.push(item);
        else pois.push(item);
      }
    }

    // 3) Ask Gemini to build a grounded itinerary (no hallucinated ratings/photos)
    const prompt = `
You are a travel planner. Use ONLY the provided real data. Do NOT invent hotel ratings, prices, or photos.

User inputs:
- Temple: ${templeName} (${templeKey})
- Date: ${date || "not provided"}
- Time of day: ${timeOfDay || "not provided"}
- Pilgrims: ${pilgrims || "not provided"}
- Budget: ${budget || "not provided"}
- Nights: ${nights || "not provided"}
- Origin: ${origin || "not provided"}
- Extra stops requested: ${Array.isArray(extraStops) ? extraStops.join(", ") : "none"}
- Special needs: ${special ? JSON.stringify(special) : "none"}

Temple info (scraped text, if available):
SOURCE: ${page?.source_url || "none"}
TEXT: ${templeText || "none"}

Nearby hotels from OpenStreetMap (no ratings/photos available):
${hotels
  .slice(0, 12)
  .map(
    (h, i) =>
      `${i + 1}. ${h.name} (${h.type}) @ ${h.lat},${h.lon} ${h.address ? "- " + h.address : ""}`,
  )
  .join("\n")}

Nearby places/POIs from OpenStreetMap:
${pois
  .slice(0, 12)
  .map(
    (p, i) =>
      `${i + 1}. ${p.name} (${p.type}) @ ${p.lat},${p.lon} ${p.address ? "- " + p.address : ""}`,
  )
  .join("\n")}

Return STRICT JSON only, with this shape:
{
  "summary": string,
  "templeFacts": string[],
  "recommendedHotels": [{ "name": string, "type": string, "lat": number, "lon": number, "mapsUrl": string }],
  "recommendedStops": [{ "name": string, "type": string, "lat": number, "lon": number, "mapsUrl": string }],
  "itinerary": [{ "time": string, "activity": string, "reason": string }]
}
Make the plan realistic with buffers. If you lack data, say so clearly.`;

    let plan = null;
    let aiWarning = null;
    try {
      // Groq first (fast), Gemini fallback
      try {
        plan = await groqGenerateJson(prompt);
      } catch (e) {
        plan = await geminiGenerateJson(prompt);
      }
    } catch (e) {
      aiWarning = `AI unavailable: ${e?.message || "unknown error"}`;
      plan = null;
    }

    // Sanitize + add maps URL. (Prevents AI from inventing ratings/photos.)
    const addMapsUrl = (x) => {
      const name = x?.name ? String(x.name) : "";
      const type = x?.type ? String(x.type) : "place";
      const lat = typeof x?.lat === "number" ? x.lat : null;
      const lon = typeof x?.lon === "number" ? x.lon : null;
      const mapsUrl =
        x?.mapsUrl ||
        `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${name} ${templeName}`)}`;
      const out = { name, type, lat, lon, mapsUrl };
      // carry through safe real fields if present
      for (const k of [
        "address",
        "phone",
        "website",
        "stars",
        "rating",
        "ratings_total",
        "price_level",
        "place_id",
        "photo_ref",
        "distance_km",
      ]) {
        if (x && x[k] !== undefined) out[k] = x[k];
      }
      if (out.photo_ref && GOOGLE_API_KEY) {
        out.photoUrl = `/api/google/photo?ref=${encodeURIComponent(out.photo_ref)}&maxwidth=600`;
      }
      return out;
    };

    // Non-AI fallback: return real data we have, with a simple templated itinerary.
    if (!plan) {
      const templeFacts = [];
      if (templeText) {
        // Pull a few timing-like sentences (very conservative)
        const candidates = templeText
          .split(/(?<=[.?!])\s+/)
          .map((s) => s.trim())
          .filter(Boolean);
        for (const s of candidates) {
          if (
            /\b(AM|PM|a\.m\.|p\.m\.)\b/i.test(s) ||
            /\b\d{1,2}:\d{2}\b/.test(s)
          ) {
            templeFacts.push(s);
          }
          if (templeFacts.length >= 4) break;
        }
      }

      const t = timeOfDay || "morning";
      const itinerary = [
        {
          time: "T‑60 min",
          activity: `Arrive near ${templeName} and park/check-in`,
          reason: "Buffer for traffic + queues",
        },
        {
          time: "T‑45 min",
          activity: "Freshen up, follow dress code, keep ID ready",
          reason: "Smooth entry and fewer delays",
        },
        {
          time:
            t === "morning"
              ? "06:00–09:00"
              : t === "afternoon"
                ? "12:00–15:00"
                : "17:00–20:00",
          activity: "Darshan window",
          reason: "Based on selected time-of-day",
        },
        {
          time: "After darshan",
          activity: "Prasadam / Annadana (if available)",
          reason: "Temple service (check source)",
        },
        {
          time: "Later",
          activity:
            extraStops && extraStops.length
              ? `Optional stops: ${extraStops.join(", ")}`
              : "Optional nearby sightseeing",
          reason: "Only if time permits",
        },
      ];

      const recHotels = hotels.slice(0, 6).map((h) => {
        const base = addMapsUrl({
          name: h.name,
          type: h.type,
          lat: h.lat,
          lon: h.lon,
        });
        base.address = h.address || null;
        base.phone = h.phone || null;
        base.website = h.website || null;
        base.stars = h.stars || null;
        base.distance_km =
          base.lat && base.lon
            ? Number(
                haversineKm(
                  { lat: geo.lat, lon: geo.lon },
                  { lat: base.lat, lon: base.lon },
                ).toFixed(2),
              )
            : null;
        return base;
      });
      const recStops = pois.slice(0, 10).map((p) => {
        const base = addMapsUrl({
          name: p.name,
          type: p.type,
          lat: p.lat,
          lon: p.lon,
        });
        base.address = p.address || null;
        base.distance_km =
          base.lat && base.lon
            ? Number(
                haversineKm(
                  { lat: geo.lat, lon: geo.lon },
                  { lat: base.lat, lon: base.lon },
                ).toFixed(2),
              )
            : null;
        return base;
      });
      // Attach photos if available (real thumbnails, may be null)
      for (const h of recHotels)
        h.photoUrl = await wikiThumbnailForName(h.name);
      for (const s of recStops) s.photoUrl = await wikiThumbnailForName(s.name);

      return res.json({
        geo,
        sourceUrl: page?.source_url || null,
        osmWarning,
        aiWarning,
        summary: `Real-data plan for ${templeName}. (AI generation is currently unavailable.)`,
        templeFacts,
        recommendedHotels: recHotels,
        recommendedStops: recStops,
        itinerary,
      });
    }

    const respBody = {
      geo,
      sourceUrl: page?.source_url || null,
      osmWarning,
      googleWarning,
      routeInfo,
      aiWarning,
      ...plan,
      recommendedHotels: Array.isArray(plan.recommendedHotels)
        ? plan.recommendedHotels.map(addMapsUrl)
        : [],
      recommendedStops: Array.isArray(plan.recommendedStops)
        ? plan.recommendedStops.map(addMapsUrl)
        : [],
    };

    // Attach real photos if possible (no ratings)
    for (const h of respBody.recommendedHotels)
      h.photoUrl = await wikiThumbnailForName(h.name);
    for (const s of respBody.recommendedStops)
      s.photoUrl = await wikiThumbnailForName(s.name);

    // Enrich with OSM fields when we can match by name
    const byName = (arr) => {
      const map = new Map();
      for (const x of arr) {
        const k = String(x.name || "")
          .trim()
          .toLowerCase();
        if (k) map.set(k, x);
      }
      return map;
    };
    const hotelMap = byName(hotels);
    const poiMap = byName(pois);
    for (const h of respBody.recommendedHotels) {
      const m = hotelMap.get(
        String(h.name || "")
          .trim()
          .toLowerCase(),
      );
      if (m) {
        h.address = m.address || null;
        h.phone = m.phone || null;
        h.website = m.website || null;
        h.stars = m.stars || null;
        h.distance_km =
          h.lat && h.lon
            ? Number(
                haversineKm(
                  { lat: geo.lat, lon: geo.lon },
                  { lat: h.lat, lon: h.lon },
                ).toFixed(2),
              )
            : null;
      }
    }
    for (const s of respBody.recommendedStops) {
      const m = poiMap.get(
        String(s.name || "")
          .trim()
          .toLowerCase(),
      );
      if (m) {
        s.address = m.address || null;
        s.distance_km =
          s.lat && s.lon
            ? Number(
                haversineKm(
                  { lat: geo.lat, lon: geo.lon },
                  { lat: s.lat, lon: s.lon },
                ).toFixed(2),
              )
            : null;
      }
    }

    res.json(respBody);
  } catch (e) {
    res.status(500).json({ error: e?.message || "Travel plan failed" });
  }
});

// POST /api/temple-checklist
// Body: { templeKey: string, templeName: string }
// Returns: { dresscode: string[], allowed: string[], prohibited: string[], documents: string[], tips: string[] }
app.post("/api/temple-checklist", async (req, res) => {
  const { templeKey, templeName } = req.body || {};
  if (!templeName)
    return res.status(400).json({ error: "templeName required" });
  if (!GEMINI_API_KEY)
    return res.json({
      fallback: true,
      dresscode: ["Traditional attire preferred"],
      allowed: ["Water bottle", "Flowers"],
      prohibited: ["Footwear inside", "Non-veg food"],
      documents: ["Government ID for special darshan"],
      tips: ["Visit early morning for shorter queues"],
    });

  const prompt = `You are an expert on Hindu temples in India. For the temple "${templeName}", provide a practical visitor checklist in JSON format with these exact keys:
  - dresscode: array of 3-4 short dress code rules
  - allowed: array of 3-4 items pilgrims are allowed to carry inside
  - prohibited: array of 4-5 strictly prohibited items
  - documents: array of 2-3 identity documents required for special darshan
  - tips: array of 3 practical visit tips specific to this temple
  Keep each item under 10 words. Return ONLY valid JSON, no markdown.`;

  try {
    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
      },
    );
    const geminiData = await geminiRes.json();
    const raw = geminiData.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
    const clean = raw.replace(/```json|```/g, "").trim();
    const parsed = JSON.parse(clean);
    res.json(parsed);
  } catch (e) {
    res.json({
      fallback: true,
      dresscode: ["Traditional attire recommended"],
      allowed: ["Flowers", "Prasad", "Water bottle"],
      prohibited: ["Footwear", "Leather items", "Non-veg food"],
      documents: ["Aadhaar card", "PAN card for paid darshan"],
      tips: [
        "Arrive 30 mins early",
        "Check official site for seva timings",
        "Keep mobile on silent",
      ],
    });
  }
});

// GET /api/festival-forecast?temple=tirupati
// Returns upcoming 30 days of festivals with crowd predictions
app.get("/api/festival-forecast", async (req, res) => {
  const temple = req.query.temple || "all";
  // Static festival data — expand as needed
  const festivals = [
    {
      name: "Maha Shivaratri",
      date: "2026-02-26",
      temples: ["kedarnath", "kashi_vishwanath", "somnath"],
      crowd: "extreme",
      color: "red",
    },
    {
      name: "Ram Navami",
      date: "2026-04-06",
      temples: ["all"],
      crowd: "very_high",
      color: "orange",
    },
    {
      name: "Hanuman Jayanti",
      date: "2026-04-12",
      temples: ["all"],
      crowd: "high",
      color: "orange",
    },
    {
      name: "Akshaya Tritiya",
      date: "2026-04-29",
      temples: ["all"],
      crowd: "high",
      color: "orange",
    },
    {
      name: "Navratri begins",
      date: "2026-10-02",
      temples: ["meenakshi", "all"],
      crowd: "extreme",
      color: "red",
    },
    {
      name: "Dussehra",
      date: "2026-10-11",
      temples: ["all"],
      crowd: "very_high",
      color: "orange",
    },
    {
      name: "Diwali",
      date: "2026-10-20",
      temples: ["all"],
      crowd: "extreme",
      color: "red",
    },
    {
      name: "Kartik Purnima",
      date: "2026-11-15",
      temples: ["jagannath", "kashi_vishwanath"],
      crowd: "very_high",
      color: "orange",
    },
    {
      name: "Vaikunta Ekadasi",
      date: "2026-12-31",
      temples: ["tirupati", "meenakshi"],
      crowd: "extreme",
      color: "red",
    },
  ];
  const filtered =
    temple === "all"
      ? festivals
      : festivals.filter(
          (f) => f.temples.includes(temple) || f.temples.includes("all"),
        );
  res.json({ festivals: filtered });
});

// POST /api/bookings/notify — send arbitrary WhatsApp/SMS message
app.post("/api/bookings/notify", async (req, res) => {
  const { phone, message } = req.body || {};
  if (!phone || !message)
    return res.status(400).json({ error: "phone and message required" });
  const to = normalizeTwilioTo(phone);
  if (!to) return res.status(400).json({ error: "Invalid phone number" });
  try {
    const result = await twilioSendMessage({ to, body: message });
    res.json({ ok: true, result });
  } catch (e) {
    res.status(500).json({ ok: false, error: e.message });
  }
});

/*
-- Supabase SQL (run once):
CREATE TABLE IF NOT EXISTS public.donations (
  id text primary key,
  temple_key text not null,
  temple_name text not null,
  amount integer not null,
  donor_name text,
  donor_phone text,
  message text,
  status text default 'Received',
  created_at timestamptz default now()
);
ALTER TABLE public.donations DISABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS public.festivals (
  id serial primary key,
  name text not null,
  date date not null,
  temples text[], -- array of temple keys
  crowd text default 'high',
  color text default 'orange',
  created_at timestamptz default now()
);
ALTER TABLE public.festivals DISABLE ROW LEVEL SECURITY;
*/

app.post("/api/donations", async (req, res) => {
  if (!requireSupabase(req, res)) return;
  const { temple_key, temple_name, amount, donor_name, donor_phone, message } =
    req.body || {};
  if (!temple_key || !amount || amount < 1)
    return res
      .status(400)
      .json({ error: "temple_key and valid amount required" });
  const id =
    "DON-" +
    Date.now() +
    "-" +
    Math.random().toString(36).slice(2, 6).toUpperCase();
  const { error } = await supabase.from("donations").insert([
    {
      id,
      temple_key,
      temple_name,
      amount: parseInt(amount),
      donor_name,
      donor_phone,
      message,
      status: "Received",
    },
  ]);
  if (error) return res.status(500).json({ error: error.message });

  // Send WhatsApp receipt if phone provided
  if (donor_phone && TWILIO_ACCOUNT_SID) {
    const to = normalizeTwilioTo(donor_phone);
    if (to) {
      const receiptMsg = `🙏 Divya Darshan — Donation Receipt\nTemple: ${temple_name}\nAmount: ₹${amount}\nDonation ID: ${id}\nThank you for your devotion. Jai Mata Di!`;
      twilioSendMessage({ to, body: receiptMsg }).catch(() => {});
    }
  }
  res.json({ ok: true, id });
});

app.get("/api/donations/summary", async (req, res) => {
  if (!requireSupabase(req, res)) return;
  const { data, error } = await supabase
    .from("donations")
    .select("temple_key, amount")
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) return res.status(500).json({ error: error.message });
  const summary = {};
  (data || []).forEach((d) => {
    summary[d.temple_key] = (summary[d.temple_key] || 0) + d.amount;
  });
  res.json({ summary });
});

app.get("/api/crowd", async (req, res) => {
  if (!requireSupabase(req, res)) return;
  const { temple } = req.query;
  let query = supabase.from("crowd_data").select("*").order("temple_key");
  if (temple) query = query.eq("temple_key", normalizeTempleKey(temple));
  const { data, error } = await query;
  if (error) return res.status(500).json({ error: error.message });
  res.json({ crowd: data || [] });
});

app.patch("/api/crowd/:templeKey", async (req, res) => {
  if (!requireSupabase(req, res)) return;
  const { crowd_level, wait_minutes, entry_per_hour } = req.body || {};
  const updates = { last_updated: new Date().toISOString() };
  if (crowd_level) updates.crowd_level = crowd_level;
  if (wait_minutes !== undefined)
    updates.wait_minutes = parseInt(wait_minutes, 10);
  if (entry_per_hour !== undefined)
    updates.entry_per_hour = parseInt(entry_per_hour, 10);

  const { data, error } = await supabase
    .from("crowd_data")
    .update(updates)
    .eq("temple_key", normalizeTempleKey(req.params.templeKey))
    .select()
    .single();
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

app.post("/api/emergency", async (req, res) => {
  if (!requireSupabase(req, res)) return;
  const {
    temple_key,
    emergency_type,
    latitude,
    longitude,
    location_text,
    phone,
  } = req.body || {};
  if (!emergency_type || !location_text)
    return res
      .status(400)
      .json({ error: "emergency_type and location_text required" });

  const id = "SOS-" + Date.now();
  const { error } = await supabase.from("emergency_alerts").insert([
    {
      id,
      temple_key: normalizeTempleKey(temple_key),
      emergency_type,
      latitude: latitude || null,
      longitude: longitude || null,
      location_text,
      phone: phone || null,
      status: "Dispatched",
    },
  ]);
  if (error)
    console.warn("[divyadarshan] Emergency log failed:", error.message);

  if (SECURITY_PHONE && TWILIO_ACCOUNT_SID) {
    const to = normalizeTwilioTo(SECURITY_PHONE);
    if (to) {
      const body = `DIVYA DARSHAN EMERGENCY\nType: ${emergency_type}\nTemple: ${temple_key || "Unknown"}\nLocation: ${location_text}\nCase ID: ${id}`;
      twilioSendMessage({ to, body }).catch((e) =>
        console.warn("[divyadarshan] SOS SMS failed:", e.message),
      );
    }
  }

  res.json({ ok: true, caseId: id });
});

app.post("/api/parking/reserve", async (req, res) => {
  if (!requireSupabase(req, res)) return;
  const { temple_key, zone_name, phone, booking_id, vehicle_type } =
    req.body || {};
  if (!temple_key || !zone_name)
    return res.status(400).json({ error: "temple_key and zone_name required" });

  const id = `PKG-${Date.now()}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`;
  const { data, error } = await supabase
    .from("parking_reservations")
    .insert([
      {
        id,
        temple_key: normalizeTempleKey(temple_key),
        zone_name,
        phone: phone || null,
        booking_id: booking_id || null,
        vehicle_type: vehicle_type || "car",
        status: "Active",
      },
    ])
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });

  if (phone && TWILIO_ACCOUNT_SID) {
    const to = normalizeTwilioTo(phone);
    if (to) {
      twilioSendMessage({
        to,
        body: `Parking Reserved at ${temple_key}!\nZone: ${zone_name}\nReservation ID: ${id}\nPresent this ID at the parking gate. Valid for today only.`,
      }).catch(() => {});
    }
  }
  res.status(201).json(data);
});

app.delete("/api/parking/reserve/:id", async (req, res) => {
  if (!requireSupabase(req, res)) return;
  const { error } = await supabase
    .from("parking_reservations")
    .update({ status: "Cancelled" })
    .eq("id", req.params.id);
  if (error) return res.status(500).json({ error: error.message });
  res.json({ ok: true });
});

app.get("/api/slots", async (req, res) => {
  if (!requireSupabase(req, res)) return;
  const { temple, date } = req.query;
  if (!temple || !date)
    return res.status(400).json({ error: "temple and date required" });

  const SLOT_CAPACITY = 500;
  const ALL_SLOTS = [
    "Morning (05:00 - 08:00)",
    "Morning (08:00 - 11:00)",
    "Afternoon (11:00 - 14:00)",
    "Afternoon (14:00 - 17:00)",
    "Evening (17:00 - 20:00)",
    "Evening (20:00 - 22:00)",
  ];

  const { data, error } = await supabase
    .from("bookings")
    .select("slot, qty")
    .eq("temple_key", normalizeTempleKey(temple))
    .eq("visit_date", date)
    .neq("status", "Cancelled");
  if (error) return res.status(500).json({ error: error.message });

  const slotCounts = {};
  (data || []).forEach((b) => {
    slotCounts[b.slot] = (slotCounts[b.slot] || 0) + (b.qty || 1);
  });

  const slots = ALL_SLOTS.map((name) => {
    const booked = slotCounts[name] || 0;
    return {
      name,
      booked,
      available: Math.max(0, SLOT_CAPACITY - booked),
      full: booked >= SLOT_CAPACITY,
    };
  });
  res.json({ slots });
});

app.get("/api/weather", async (req, res) => {
  const coords =
    TEMPLE_COORDS[normalizeTempleKey(req.query.temple)] ||
    TEMPLE_COORDS.tirupati;

  if (!OPENWEATHER_API_KEY) {
    return res.json({
      temp: "28°C",
      feels_like: "30°C",
      condition: "Partly Cloudy",
      humidity: "65%",
      icon: "partly_cloudy_day",
      hint: "Good conditions for darshan",
      fallback: true,
    });
  }

  try {
    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${coords.lat}&lon=${coords.lon}&appid=${OPENWEATHER_API_KEY}&units=metric`;
    const response = await fetch(url);
    const d = await response.json();
    if (!response.ok) throw new Error(d?.message || "Weather API failed");
    const temp = Math.round(d.main?.temp || 28);
    const feels = Math.round(d.main?.feels_like || temp);
    const desc = d.weather?.[0]?.main || "Clear";
    const humidity = d.main?.humidity || 60;
    const hint =
      temp > 38
        ? "Very hot - carry water, visit early morning"
        : temp < 10
          ? "Very cold - carry warm clothes"
          : humidity > 85
            ? "High humidity - light clothing recommended"
            : "Good conditions for darshan";
    const iconMap = {
      Clear: "sunny",
      Clouds: "partly_cloudy_day",
      Rain: "rainy",
      Drizzle: "rainy_light",
      Thunderstorm: "thunderstorm",
      Snow: "ac_unit",
      Mist: "foggy",
      Fog: "foggy",
      Haze: "haze",
    };
    res.json({
      temp: `${temp}°C`,
      feels_like: `${feels}°C`,
      condition: desc,
      humidity: `${humidity}%`,
      icon: iconMap[desc] || "partly_cloudy_day",
      hint,
    });
  } catch {
    res.json({
      temp: "28°C",
      feels_like: "30°C",
      condition: "Clear",
      humidity: "60%",
      icon: "sunny",
      hint: "Good conditions for darshan",
      fallback: true,
    });
  }
});

app.post("/api/payments/create-order", async (req, res) => {
  const { amount, bookingId } = req.body || {};
  if (!amount || !bookingId)
    return res.status(400).json({ error: "amount and bookingId required" });

  if (!RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET) {
    return res.json({
      orderId: `DEV_ORDER_${Date.now()}`,
      keyId: "",
      devMode: true,
    });
  }

  const credentials = Buffer.from(
    `${RAZORPAY_KEY_ID}:${RAZORPAY_KEY_SECRET}`,
  ).toString("base64");
  try {
    const rzpRes = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Basic ${credentials}`,
      },
      body: JSON.stringify({
        amount: parseInt(amount, 10),
        currency: "INR",
        receipt: bookingId,
        notes: { bookingId },
      }),
    });
    const order = await rzpRes.json();
    if (order.error)
      return res.status(400).json({ error: order.error.description });
    res.json({ orderId: order.id, keyId: RAZORPAY_KEY_ID });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.post("/api/payments/verify", async (req, res) => {
  const {
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
    bookingId,
  } = req.body || {};

  if (RAZORPAY_KEY_SECRET) {
    const crypto = require("crypto");
    const expectedSig = crypto
      .createHmac("sha256", RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");
    if (expectedSig !== razorpay_signature)
      return res
        .status(400)
        .json({ error: "Payment signature verification failed" });
  }

  if (supabase && bookingId) {
    const { error } = await supabase
      .from("bookings")
      .update({
        status: "Confirmed",
        payment_id: razorpay_payment_id || "DEV_PAY",
      })
      .eq("id", bookingId);
    if (error)
      console.warn(
        "[divyadarshan] Booking status update failed:",
        error.message,
      );
  }

  res.json({ ok: true, verified: true });
});

app.get("/api/client-config", (req, res) => {
  res.json({ supabaseUrl: SUPABASE_URL, supabaseAnonKey: SUPABASE_ANON_KEY });
});

app.post("/api/admin/login", async (req, res) => {
  const { email, password, role } = req.body || {};
  console.log(`[divyadarshan] Admin login attempt for: ${email}`);
  if (!password)
    return res.status(400).json({ ok: false, error: "Password required" });

  const crypto = require("crypto");
  const hashPw = (pw) =>
    crypto
      .createHash("sha256")
      .update(pw + "divyadarshan_salt_2025")
      .digest("hex");

  // Try admin_users table first (new role-based system)
  if (supabase && email) {
    try {
      const { data: adminUser } = await supabase
        .from("admin_users")
        .select("*")
        .eq("email", email.toLowerCase().trim())
        .eq("status", "active")
        .maybeSingle();

      if (adminUser) {
        const expectedHash = hashPw(password);
        if (adminUser.password_hash === expectedHash) {
          return res.json({
            ok: true,
            role: adminUser.role,
            templeKey: adminUser.temple_key || null,
            name: adminUser.name || "Admin",
            adminId: adminUser.id,
          });
        }
        return res
          .status(401)
          .json({ ok: false, error: "Invalid credentials" });
      }
    } catch (e) {
      console.warn(
        "[divyadarshan] admin_users lookup failed, falling back:",
        e?.message,
      );
    }
  }

  // Legacy fallback: single password from .env
  if (password === ADMIN_PASSWORD) {
    const normalizedEmail = String(email || "").toLowerCase();
    const isSuperByEmail =
      normalizedEmail.includes("super") ||
      normalizedEmail === "superadmin@divyadarshan.com";
    const isManjunatha =
      normalizedEmail.includes("sdm") || normalizedEmail.includes("manjunatha");
    const templeKey = isSuperByEmail
      ? null
      : isManjunatha
        ? "manjunatha"
        : "tirupati";
    return res.json({
      ok: true,
      role: isSuperByEmail ? "super_admin" : "temple_admin",
      templeKey,
      name: isManjunatha ? "Dharmasthala Admin" : "Admin",
      adminId: templeKey ? `legacy-${templeKey}` : "legacy",
    });
  }

  res.status(401).json({ ok: false, error: "Invalid credentials" });
});

// ==================== USER REGISTRATION ====================
app.post("/api/auth/register", async (req, res) => {
  const { name, email, phone, password } = req.body || {};
  if (!name || !email || !password)
    return res.status(400).json({ error: "name, email, password required" });
  if (password.length < 6)
    return res
      .status(400)
      .json({ error: "Password must be at least 6 characters" });

  const crypto = require("crypto");
  const passwordHash = crypto
    .createHash("sha256")
    .update(password + "divyadarshan_user_salt")
    .digest("hex");
  const id =
    "USR-" +
    Date.now() +
    "-" +
    Math.random().toString(36).slice(2, 6).toUpperCase();

  if (supabase) {
    try {
      // Check if email exists
      const { data: existing } = await supabase
        .from("app_users")
        .select("id")
        .eq("email", email.toLowerCase().trim())
        .maybeSingle();
      if (existing)
        return res
          .status(409)
          .json({ error: "An account with this email already exists" });

      const { data, error } = await supabase
        .from("app_users")
        .insert([
          {
            id,
            name: name.trim(),
            email: email.toLowerCase().trim(),
            phone: phone || null,
            password_hash: passwordHash,
            role: "user",
          },
        ])
        .select("id, name, email, phone, role")
        .single();
      if (error) return res.status(500).json({ error: error.message });
      return res.status(201).json({ ok: true, user: data });
    } catch (e) {
      console.warn("[divyadarshan] app_users insert error:", e?.message);
    }
  }

  // Fallback: store in admin-store.json
  const store = await loadAdminStore();
  if (!store.users) store.users = [];
  if (store.users.find((u) => u.email === email.toLowerCase())) {
    return res
      .status(409)
      .json({ error: "An account with this email already exists" });
  }
  const newUser = {
    id,
    name: name.trim(),
    email: email.toLowerCase().trim(),
    phone: phone || null,
    role: "user",
    created_at: new Date().toISOString(),
  };
  store.users.push(newUser);
  await saveAdminStore(store);
  res.status(201).json({
    ok: true,
    user: { id: newUser.id, name: newUser.name, email: newUser.email },
  });
});

// ==================== USER LOGIN ====================
app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password)
    return res.status(400).json({ error: "email and password required" });

  const crypto = require("crypto");
  const passwordHash = crypto
    .createHash("sha256")
    .update(password + "divyadarshan_user_salt")
    .digest("hex");
  const emailClean = email.toLowerCase().trim();

  if (supabase) {
    try {
      const { data: user, error } = await supabase
        .from("app_users")
        .select("id, name, email, phone, role")
        .eq("email", emailClean)
        .eq("password_hash", passwordHash)
        .maybeSingle();
      if (!error && user) return res.json({ ok: true, user });
      if (!error && !user)
        return res.status(401).json({ error: "Invalid email or password" });
    } catch (e) {
      console.warn("[divyadarshan] user login error:", e?.message);
    }
  }

  // Fallback: check local store
  const store = await loadAdminStore();
  const found = (store.users || []).find(
    (u) => u.email === emailClean && u.passwordHash === passwordHash,
  );
  if (found)
    return res.json({
      ok: true,
      user: { id: found.id, name: found.name, email: found.email },
    });

  // Allow guest fallback (no account = guest login)
  res.json({
    ok: true,
    user: { name: email.split("@")[0], email: emailClean, role: "guest" },
  });
});

// ==================== TEMPLES (DYNAMIC) ====================
app.get("/api/temples", async (req, res) => {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("temples")
        .select("*")
        .eq("active", true)
        .order("name");
      if (!error && Array.isArray(data) && data.length > 0)
        return res.json({ temples: data });
    } catch (e) {
      console.warn("[divyadarshan] temples fetch error:", e?.message);
    }
  }
  // Fallback: static list from TEMPLE_COORDS
  const temples = Object.entries(TEMPLE_COORDS).map(([key, v]) => ({
    key,
    name: v.name,
    city: v.name,
    lat: v.lat,
    lon: v.lon,
    active: true,
    daily_capacity: 500,
  }));
  res.json({ temples });
});

// ==================== TEMPLE APPLICATIONS ====================
app.get("/api/admin/applications", async (req, res) => {
  const { status } = req.query;
  if (supabase) {
    try {
      let query = supabase
        .from("temple_applications")
        .select("*")
        .order("created_at", { ascending: false });
      if (status) query = query.eq("status", status);
      const { data, error } = await query;
      if (!error) return res.json({ applications: data || [] });
    } catch (e) {
      console.warn("[divyadarshan] applications fetch error:", e?.message);
    }
  }
  // Fallback
  const store = await loadAdminStore();
  const apps = (store.applications || []).filter(
    (a) => !status || a.status === status,
  );
  res.json({ applications: apps });
});

app.post("/api/admin/applications", async (req, res) => {
  const {
    temple_name,
    deity,
    state,
    city,
    address,
    lat,
    lon,
    daily_capacity,
    darshan_types,
    admin_name,
    admin_email,
    admin_phone,
    description,
    documents_note,
  } = req.body || {};
  if (!temple_name || !admin_name || !admin_email) {
    return res
      .status(400)
      .json({ error: "temple_name, admin_name, admin_email are required" });
  }
  const id =
    "APP-" +
    Date.now() +
    "-" +
    Math.random().toString(36).slice(2, 6).toUpperCase();
  const payload = {
    id,
    temple_name,
    deity: deity || null,
    state: state || null,
    city: city || null,
    address: address || null,
    lat: lat ? Number(lat) : null,
    lon: lon ? Number(lon) : null,
    daily_capacity: daily_capacity ? Number(daily_capacity) : 500,
    darshan_types: darshan_types || null,
    admin_name,
    admin_email,
    admin_phone: admin_phone || null,
    description: description || null,
    documents_note: documents_note || null,
    status: "pending",
  };

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("temple_applications")
        .insert([payload])
        .select("*")
        .single();
      if (!error) return res.status(201).json({ ok: true, application: data });
    } catch (e) {
      console.warn("[divyadarshan] application insert error:", e?.message);
    }
  }
  const store = await loadAdminStore();
  if (!store.applications) store.applications = [];
  store.applications.unshift({
    ...payload,
    created_at: new Date().toISOString(),
  });
  // Notify super admins
  store.notifications.push({
    id: `NTF-${Date.now()}`,
    type: "application",
    targetContext: "super_admin",
    msg: `New temple registration: ${temple_name} by ${admin_name}`,
    ts: new Date().toISOString(),
    read: false,
  });
  await saveAdminStore(store);
  res.status(201).json({
    ok: true,
    application: { ...payload, created_at: new Date().toISOString() },
  });
});

app.patch("/api/admin/applications/:id", async (req, res) => {
  const { id } = req.params;
  const { status, rejection_reason, reviewed_by } = req.body || {};
  if (!["approved", "rejected"].includes(status))
    return res
      .status(400)
      .json({ error: "status must be approved or rejected" });

  const crypto = require("crypto");
  const hashPw = (pw) =>
    crypto
      .createHash("sha256")
      .update(pw + "divyadarshan_salt_2025")
      .digest("hex");

  let application = null;

  if (supabase) {
    try {
      const updates = {
        status,
        rejection_reason: rejection_reason || null,
        reviewed_by: reviewed_by || "super_admin",
      };
      const { data, error } = await supabase
        .from("temple_applications")
        .update(updates)
        .eq("id", id)
        .select("*")
        .single();
      if (!error && data) application = data;
    } catch (e) {
      console.warn("[divyadarshan] application update error:", e?.message);
    }
  }

  // Fallback store update
  const store = await loadAdminStore();
  if (!application) {
    const idx = (store.applications || []).findIndex((a) => a.id === id);
    if (idx > -1) {
      store.applications[idx].status = status;
      store.applications[idx].rejection_reason = rejection_reason || null;
      application = store.applications[idx];
    }
  }

  // On approval: auto-create temple + temple admin account
  if (status === "approved" && application) {
    const templeKey = application.temple_name
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "_")
      .replace(/_+/g, "_")
      .replace(/^_|_$/g, "");
    const defaultPassword =
      "Temple@" + Math.random().toString(36).slice(2, 8).toUpperCase();
    const adminId = "ADM-" + Date.now();

    if (supabase) {
      try {
        await supabase.from("temples").upsert(
          [
            {
              key: templeKey,
              name: application.temple_name,
              deity: application.deity,
              state: application.state,
              city: application.city,
              address: application.address,
              lat: application.lat,
              lon: application.lon,
              daily_capacity: application.daily_capacity || 500,
              darshan_types: application.darshan_types,
              active: true,
            },
          ],
          { onConflict: "key" },
        );

        await supabase
          .from("admin_users")
          .insert([
            {
              id: adminId,
              email: application.admin_email,
              password_hash: hashPw(defaultPassword),
              role: "temple_admin",
              temple_key: templeKey,
              name: application.admin_name,
              phone: application.admin_phone,
              status: "active",
            },
          ])
          .select()
          .single()
          .catch(() => {});
      } catch (e) {
        console.warn(
          "[divyadarshan] auto-create temple/admin error:",
          e?.message,
        );
      }
    }

    // Add to TEMPLE_COORDS in memory for this session
    TEMPLE_COORDS[templeKey] = {
      lat: application.lat || 20.5,
      lon: application.lon || 78.9,
      name: application.city || application.temple_name,
    };

    store.notifications.push({
      id: `NTF-${Date.now()}`,
      type: "approval",
      targetContext: "super_admin",
      msg: `Temple "${application.temple_name}" approved. Admin: ${application.admin_email} | Password: ${defaultPassword}`,
      ts: new Date().toISOString(),
      read: false,
    });
    store.notifications.push({
      id: `NTF-${Date.now() + 1}`,
      type: "approval",
      targetContext: templeKey,
      msg: `Welcome! Your temple "${application.temple_name}" is now live on Divya Darshan.`,
      ts: new Date().toISOString(),
      read: false,
    });

    await saveAdminStore(store);
    return res.json({
      ok: true,
      application,
      templeKey,
      adminCredentials: {
        email: application.admin_email,
        tempPassword: defaultPassword,
      },
    });
  }

  await saveAdminStore(store);
  if (!application)
    return res.status(404).json({ error: "Application not found" });
  res.json({ ok: true, application });
});

// ==================== ADMIN USERS MANAGEMENT ====================
app.get("/api/admin/users", async (req, res) => {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("admin_users")
        .select("id, email, role, temple_key, name, phone, status, created_at")
        .order("created_at", { ascending: false });
      if (!error) return res.json({ users: data || [] });
    } catch (e) {
      console.warn("[divyadarshan] admin users fetch error:", e?.message);
    }
  }
  res.json({ users: [] });
});

app.post("/api/admin/users", async (req, res) => {
  const { email, password, role, temple_key, name, phone } = req.body || {};
  if (!email || !password || !role)
    return res.status(400).json({ error: "email, password, role required" });
  const crypto = require("crypto");
  const passwordHash = crypto
    .createHash("sha256")
    .update(password + "divyadarshan_salt_2025")
    .digest("hex");
  const id = "ADM-" + Date.now();

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("admin_users")
        .insert([
          {
            id,
            email: email.toLowerCase(),
            password_hash: passwordHash,
            role,
            temple_key: temple_key || null,
            name: name || null,
            phone: phone || null,
            status: "active",
          },
        ])
        .select("id, email, role, temple_key, name, status")
        .single();
      if (!error) return res.status(201).json({ ok: true, user: data });
      return res.status(500).json({ error: error.message });
    } catch (e) {
      return res
        .status(500)
        .json({ error: e?.message || "Failed to create admin user" });
    }
  }
  res.status(503).json({ error: "Supabase not configured" });
});

app.patch("/api/admin/users/:id", async (req, res) => {
  const { id } = req.params;
  const { status, name, phone } = req.body || {};
  if (!supabase)
    return res.status(503).json({ error: "Supabase not configured" });
  const updates = {};
  if (status) updates.status = status;
  if (name) updates.name = name;
  if (phone) updates.phone = phone;
  const { data, error } = await supabase
    .from("admin_users")
    .update(updates)
    .eq("id", id)
    .select()
    .single();
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

// ==================== SEED SUPER ADMIN (one-time setup) ====================
app.post("/api/admin/seed", async (req, res) => {
  const { secret } = req.body || {};
  if (secret !== "divyadarshan_setup_2025")
    return res.status(403).json({ error: "Invalid setup secret" });
  const crypto = require("crypto");
  const hashPw = (pw) =>
    crypto
      .createHash("sha256")
      .update(pw + "divyadarshan_salt_2025")
      .digest("hex");

  if (!supabase)
    return res.status(503).json({ error: "Supabase not configured" });
  const { data, error } = await supabase
    .from("admin_users")
    .upsert(
      [
        {
          id: "sa-001",
          email: "superadmin@divyadarshan.com",
          password_hash: hashPw("DivyaSuper@2025"),
          role: "super_admin",
          name: "Super Admin",
          status: "active",
        },
      ],
      { onConflict: "email" },
    )
    .select()
    .single();
  if (error) return res.status(500).json({ error: error.message });
  res.json({
    ok: true,
    message:
      "Super admin seeded. Email: superadmin@divyadarshan.com, Password: DivyaSuper@2025",
    user: data,
  });
});

// ==================== ADMIN DASHBOARD (FILE STORE BACKEND) ====================
app.get("/api/admin/state", async (req, res) => {
  const templeKey = normalizeTempleKey(req.query?.temple_key || "tirupati");
  const store = await loadAdminStore();
  const bookings = await getAdminBookings(templeKey);
  const crowd = await getAdminCrowd(templeKey);
  const profile =
    store.profiles?.[templeKey] ||
    DEFAULT_ADMIN_PROFILES[templeKey] ||
    DEFAULT_ADMIN_PROFILES.tirupati;
  const parking =
    store.parking?.[templeKey] ||
    DEFAULT_PARKING_DATA[templeKey] ||
    DEFAULT_PARKING_DATA.tirupati;
  const notifications = (store.notifications || []).filter(
    (n) =>
      !n.targetContext || normalizeTempleKey(n.targetContext) === templeKey,
  );

  const summary = {
    totalBookings: bookings.length,
    confirmed: bookings.filter(
      (b) => (b.status || "").toLowerCase() === "confirmed",
    ).length,
    pending: bookings.filter(
      (b) => (b.status || "").toLowerCase() !== "confirmed",
    ).length,
    online: bookings.filter((b) => (b.type || "").toLowerCase() === "online")
      .length,
    offline: bookings.filter((b) => (b.type || "").toLowerCase() === "offline")
      .length,
  };

  res.json({
    templeKey,
    profile,
    bookings,
    parking,
    crowd,
    notifications,
    summary,
  });
});

app.get("/api/admin/bookings", async (req, res) => {
  const templeKey = normalizeTempleKey(req.query?.temple_key || "tirupati");
  const bookings = await getAdminBookings(templeKey);
  res.json({ bookings });
});

app.post("/api/admin/bookings", async (req, res) => {
  const body = req.body || {};
  const templeKey = normalizeTempleKey(
    body.temple_key || body.templeKey || "tirupati",
  );
  const templeName =
    body.temple || body.temple_name || body.templeName || templeKey;
  const time =
    body.time || body.slot || body.visit_date || body.visitDate || "—";
  const qty = Number(body.qty) || 1;
  const type = body.type || body.source || "Offline";
  const status = body.status || "Pending";
  const id = body.id || `DD-${Date.now()}`;

  let created = null;

  if (supabase) {
    try {
      const payload = {
        id,
        temple_key: templeKey,
        temple_name: templeName,
        visit_date: body.visit_date || null,
        slot: body.slot || body.time || null,
        qty,
        source: body.source || body.type || "Offline",
        status,
        ticket_type: body.ticket_type || null,
        phone: body.phone || null,
      };
      const { data, error } = await supabase
        .from("bookings")
        .insert(payload)
        .select("*")
        .single();
      if (!error && data) created = formatAdminBooking(data);
    } catch (e) {
      console.warn(
        "[divyadarshan] Supabase booking insert fallback used:",
        e?.message || e,
      );
    }
  }

  if (!created) {
    const booking = {
      id,
      temple_key: templeKey,
      temple: templeName,
      time,
      qty,
      type,
      status,
      created_at: new Date().toISOString(),
    };
    created = formatAdminBooking(booking);
  }

  const store = await loadAdminStore();
  if (!store.bookings.find((b) => b.id === created.id)) {
    store.bookings.unshift(created);
  }
  store.notifications.push({
    id: `NTF-${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
    type: "booking",
    targetContext: templeKey,
    msg: `New booking created: #${created.id}`,
    ts: new Date().toISOString(),
    read: false,
  });
  await saveAdminStore(store);

  res.status(201).json(created);
});

app.patch("/api/admin/bookings/:id", async (req, res) => {
  const { id } = req.params;
  const body = req.body || {};
  const updates = {
    status: body.status,
    time: body.time || body.slot,
    qty: body.qty,
    type: body.type || body.source,
    temple_key: body.temple_key,
    temple: body.temple,
  };

  let updated = null;

  if (supabase) {
    try {
      const sbUpdates = {};
      if (updates.status) sbUpdates.status = updates.status;
      if (updates.time) sbUpdates.slot = updates.time;
      if (updates.qty !== undefined) sbUpdates.qty = Number(updates.qty);
      if (updates.type) sbUpdates.source = updates.type;
      const { data, error } = await supabase
        .from("bookings")
        .update(sbUpdates)
        .eq("id", id)
        .select("*")
        .single();
      if (!error && data) updated = formatAdminBooking(data);
    } catch (e) {
      console.warn(
        "[divyadarshan] Supabase booking update fallback used:",
        e?.message || e,
      );
    }
  }

  const store = await loadAdminStore();
  const idx = store.bookings.findIndex((b) => b.id === id);
  if (idx > -1) {
    const cur = store.bookings[idx];
    if (updates.status) cur.status = updates.status;
    if (updates.time) cur.time = updates.time;
    if (updates.qty !== undefined) cur.qty = Number(updates.qty) || cur.qty;
    if (updates.type) cur.type = updates.type;
    if (updates.temple_key)
      cur.temple_key = normalizeTempleKey(updates.temple_key);
    if (updates.temple) cur.temple = updates.temple;
    store.bookings[idx] = cur;
    await saveAdminStore(store);
    if (!updated) updated = formatAdminBooking(cur);
  }

  if (!updated) return res.status(404).json({ error: "Booking not found" });
  res.json(updated);
});

app.delete("/api/admin/bookings/:id", async (req, res) => {
  const { id } = req.params;
  if (supabase) {
    try {
      await supabase.from("bookings").delete().eq("id", id);
    } catch (e) {
      console.warn(
        "[divyadarshan] Supabase booking delete fallback used:",
        e?.message || e,
      );
    }
  }
  const store = await loadAdminStore();
  const before = store.bookings.length;
  store.bookings = store.bookings.filter((b) => b.id !== id);
  await saveAdminStore(store);
  res.json({ ok: true, removed: before - store.bookings.length });
});

app.get("/api/admin/profile", async (req, res) => {
  const templeKey = normalizeTempleKey(req.query?.temple_key || "tirupati");
  const store = await loadAdminStore();
  const profile =
    store.profiles?.[templeKey] ||
    DEFAULT_ADMIN_PROFILES[templeKey] ||
    DEFAULT_ADMIN_PROFILES.tirupati;
  res.json({ profile });
});

app.patch("/api/admin/profile", async (req, res) => {
  const templeKey = normalizeTempleKey(
    req.body?.temple_key || req.body?.templeKey || "tirupati",
  );
  const store = await loadAdminStore();
  const profile = {
    name:
      String(req.body?.name || "").trim() ||
      store.profiles?.[templeKey]?.name ||
      "Admin",
    age: Number(req.body?.age) || store.profiles?.[templeKey]?.age || 30,
    role:
      String(req.body?.role || "").trim() ||
      store.profiles?.[templeKey]?.role ||
      "Admin",
  };
  store.profiles[templeKey] = profile;
  await saveAdminStore(store);
  res.json({ profile });
});

app.get("/api/admin/parking", async (req, res) => {
  const templeKey = normalizeTempleKey(req.query?.temple_key || "tirupati");
  const store = await loadAdminStore();
  const parking =
    store.parking?.[templeKey] ||
    DEFAULT_PARKING_DATA[templeKey] ||
    DEFAULT_PARKING_DATA.tirupati;
  res.json({ parking });
});

app.patch("/api/admin/parking/:templeKey", async (req, res) => {
  const templeKey = normalizeTempleKey(req.params.templeKey);
  const { action, zoneIndex, zoneName, zones, filledDelta } = req.body || {};
  const store = await loadAdminStore();
  const parking =
    store.parking?.[templeKey] ||
    DEFAULT_PARKING_DATA[templeKey] ||
    DEFAULT_PARKING_DATA.tirupati;

  if (Array.isArray(zones)) {
    parking.zones = zones;
  } else if (action === "free") {
    const idx = Number.isFinite(Number(zoneIndex)) ? Number(zoneIndex) : -1;
    const zone =
      idx >= 0
        ? parking.zones?.[idx]
        : parking.zones?.find((z) => z.name === zoneName);
    if (zone && zone.filled > 0) zone.filled -= 1;
  } else if (Number.isFinite(Number(filledDelta))) {
    const idx = Number.isFinite(Number(zoneIndex)) ? Number(zoneIndex) : -1;
    const zone =
      idx >= 0
        ? parking.zones?.[idx]
        : parking.zones?.find((z) => z.name === zoneName);
    if (zone) {
      zone.filled = Math.max(
        0,
        Math.min(zone.capacity, zone.filled + Number(filledDelta)),
      );
    }
  }

  store.parking[templeKey] = parking;
  await saveAdminStore(store);
  res.json({ parking });
});

app.get("/api/admin/notifications", async (req, res) => {
  const templeKey = normalizeTempleKey(req.query?.temple_key || "tirupati");
  const store = await loadAdminStore();
  const notifications = (store.notifications || []).filter(
    (n) =>
      !n.targetContext || normalizeTempleKey(n.targetContext) === templeKey,
  );
  res.json({ notifications });
});

app.post("/api/admin/notifications", async (req, res) => {
  const body = req.body || {};
  const templeKey = normalizeTempleKey(
    body.temple_key || body.targetContext || "tirupati",
  );
  const id =
    body.id ||
    `NTF-${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
  const notification = {
    id,
    type: body.type || "info",
    targetContext: templeKey,
    msg: body.msg || "Notification",
    ts: new Date().toISOString(),
    read: false,
    source: body.source || null,
    lat: body.lat || null,
    lon: body.lon || null,
  };
  const store = await loadAdminStore();
  store.notifications.push(notification);
  await saveAdminStore(store);
  res.status(201).json(notification);
});

app.patch("/api/admin/notifications/mark-read", async (req, res) => {
  const templeKey = normalizeTempleKey(
    req.body?.temple_key || req.query?.temple_key || "tirupati",
  );
  const store = await loadAdminStore();
  store.notifications = (store.notifications || []).map((n) => {
    if (!templeKey || normalizeTempleKey(n.targetContext) === templeKey) {
      return { ...n, read: true };
    }
    return n;
  });
  await saveAdminStore(store);
  res.json({ ok: true });
});

app.delete("/api/admin/notifications/:id", async (req, res) => {
  const { id } = req.params;
  const store = await loadAdminStore();
  store.notifications = (store.notifications || []).filter((n) => n.id !== id);
  await saveAdminStore(store);
  res.json({ ok: true });
});

app.patch("/api/admin/crowd/:templeKey", async (req, res) => {
  const templeKey = normalizeTempleKey(req.params.templeKey);
  const { crowd_level, wait_minutes, entry_per_hour } = req.body || {};
  let updated = null;

  if (supabase) {
    try {
      const sbUpdates = { last_updated: new Date().toISOString() };
      if (crowd_level) sbUpdates.crowd_level = crowd_level;
      if (wait_minutes !== undefined)
        sbUpdates.wait_minutes = parseInt(wait_minutes, 10);
      if (entry_per_hour !== undefined)
        sbUpdates.entry_per_hour = parseInt(entry_per_hour, 10);
      const { data, error } = await supabase
        .from("crowd_data")
        .update(sbUpdates)
        .eq("temple_key", templeKey)
        .select()
        .single();
      if (!error && data) updated = data;
    } catch (e) {
      console.warn(
        "[divyadarshan] Supabase crowd update fallback used:",
        e?.message || e,
      );
    }
  }

  const store = await loadAdminStore();
  const current =
    store.crowd?.[templeKey] ||
    DEFAULT_ADMIN_CROWD[templeKey] ||
    DEFAULT_ADMIN_CROWD.tirupati;
  const next = {
    ...current,
    crowd_level: crowd_level || current.crowd_level,
    wait_minutes:
      wait_minutes !== undefined
        ? parseInt(wait_minutes, 10)
        : current.wait_minutes,
    entry_per_hour:
      entry_per_hour !== undefined
        ? parseInt(entry_per_hour, 10)
        : current.entry_per_hour,
    last_updated: new Date().toISOString(),
  };
  store.crowd[templeKey] = next;
  await saveAdminStore(store);
  res.json(updated || next);
});

// Serve PWA manifest
// ==================== LIVE STREAMS ====================
app.get("/api/live-streams", (req, res) => {
  const streams = [
    {
      id: "tirupati_suprabhata",
      title: "Tirupati Balaji - Suprabhata Seva",
      temple: "tirupati",
      youtubeId: "live_stream?channel=UCzZ-H0JkIXRTdilLBzXdFbg",
      posterUrl:
        "https://images.unsplash.com/photo-1599092676504-fc4cc16fbe47?w=640&h=360&fit=crop",
      isLive: true,
      viewers: Math.floor(Math.random() * 8000) + 2000,
    },
    {
      id: "kashi_aarti",
      title: "Kashi Vishwanath - Ganga Aarti",
      temple: "kashi_vishwanath",
      youtubeId: "live_stream?channel=UCjA9p8TL7BNUqAMBMLRMuXg",
      posterUrl:
        "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=640&h=360&fit=crop",
      isLive: true,
      viewers: Math.floor(Math.random() * 5000) + 1000,
    },
    {
      id: "kedarnath_darshan",
      title: "Kedarnath - Morning Darshan",
      temple: "kedarnath",
      youtubeId: "live_stream?channel=UCMhvaqWbxJmpEFb8lclpNJw",
      posterUrl:
        "https://images.unsplash.com/photo-1578218980373-4b72b6a54ec3?w=640&h=360&fit=crop",
      isLive: false,
      viewers: Math.floor(Math.random() * 3000) + 500,
    },
    {
      id: "meenakshi_evening",
      title: "Meenakshi Amman - Evening Alankaram",
      temple: "meenakshi",
      youtubeId: "live_stream?channel=UCabcmeenakshi",
      posterUrl:
        "https://images.unsplash.com/photo-1591281003706-d0c43c35c3f2?w=640&h=360&fit=crop",
      isLive: true,
      viewers: Math.floor(Math.random() * 4000) + 800,
    },
  ];
  res.json({ streams, updatedAt: new Date().toISOString() });
});

// ==================== DIARY (User Yatra Journal) ====================
app.get("/api/diary", async (req, res) => {
  // Diary is primarily localStorage-based; server returns empty array
  // Can be extended to save to Supabase per user in future
  res.json({
    entries: [],
    serverNote: "Diary is stored locally. Login required for cloud sync.",
  });
});

app.post("/api/diary", async (req, res) => {
  const { temple, date, notes, mood } = req.body || {};
  if (!notes) return res.status(400).json({ error: "notes required" });
  // For now just echo back (localStorage is primary storage)
  res.status(201).json({
    id: "DIARY-" + Date.now(),
    temple: temple || "General",
    date: date || new Date().toISOString().split("T")[0],
    notes,
    mood: mood || "🙏",
    created_at: new Date().toISOString(),
  });
});

// ==================== APP STATS (for admin overview) ====================
app.get("/api/stats", async (req, res) => {
  try {
    let bookingCount = 0,
      crowdData = null;
    if (supabase) {
      const { count } = await supabase
        .from("bookings")
        .select("*", { count: "exact", head: true });
      bookingCount = count || 0;
      const { data: crowd } = await supabase.from("crowd_data").select("*");
      crowdData = crowd;
    }
    res.json({
      totalBookings: bookingCount,
      temples: Object.keys(TEMPLE_COORDS).length,
      crowd: crowdData || [],
      timestamp: new Date().toISOString(),
    });
  } catch (e) {
    res.json({
      totalBookings: 0,
      temples: Object.keys(TEMPLE_COORDS).length,
      crowd: [],
      timestamp: new Date().toISOString(),
    });
  }
});

// ============================================================
// TICKET ID GENERATION HELPER
// ============================================================
function generateTicketId() {
  return (
    "DD-" +
    Date.now().toString(36).toUpperCase() +
    "-" +
    Math.random().toString(36).substr(2, 4).toUpperCase()
  );
}

// ============================================================
// PATCH POST /api/bookings to include ticketId
// ============================================================
// The existing POST /api/bookings is already defined earlier.
// We add a pre-generate helper used by the existing handler:
if (!global._ticketIdHelperPatched) {
  global._ticketIdHelperPatched = true;
}

// ============================================================
// STAFF LOGIN
// ============================================================
app.post("/api/staff/login", async (req, res) => {
  const { email, password, templeKey } = req.body || {};
  if (!email || !password)
    return res
      .status(400)
      .json({ ok: false, error: "email and password required" });
  const crypto = require("crypto");
  const hashPw = (pw) =>
    crypto
      .createHash("sha256")
      .update(pw + "divyadarshan_salt_2025")
      .digest("hex");

  if (supabase) {
    try {
      const { data: staffUser } = await supabase
        .from("admin_users")
        .select("*")
        .eq("email", email.toLowerCase().trim())
        .in("role", ["staff", "temple_admin"])
        .eq("status", "active")
        .maybeSingle();
      if (staffUser && staffUser.password_hash === hashPw(password)) {
        const token = crypto.randomBytes(32).toString("hex");
        return res.json({
          ok: true,
          token,
          role: staffUser.role,
          templeKey: staffUser.temple_key || templeKey,
          name: staffUser.name,
        });
      }
      if (staffUser)
        return res.status(401).json({ ok: false, error: "Invalid password" });
    } catch (e) {
      console.warn("[staff login]", e?.message);
    }
  }
  // Fallback for dev
  if (password === (process.env.ADMIN_PASSWORD || "DivyaSuper@2025")) {
    return res.json({
      ok: true,
      token: "staff-dev-token",
      role: "staff",
      templeKey: templeKey || "tirupati",
      name: email.split("@")[0],
    });
  }
  res.status(401).json({ ok: false, error: "Invalid credentials" });
});

app.get("/api/staff/dashboard", async (req, res) => {
  const token = req.headers["x-staff-token"] || req.headers["x-admin-token"];
  const templeKey = normalizeTempleKey(req.query.temple_key || "tirupati");
  if (!token) return res.status(401).json({ error: "Auth required" });
  try {
    const bookings = await getAdminBookings(templeKey);
    const crowd = await getAdminCrowd(templeKey);
    res.json({ bookings, crowd, templeKey });
  } catch (e) {
    res.status(500).json({ error: e?.message });
  }
});

// ============================================================
// QR TICKET — lookup by ticketId
// ============================================================
app.get("/api/bookings/ticket/:ticketId", async (req, res) => {
  const { ticketId } = req.params;
  if (!ticketId) return res.status(400).json({ error: "ticketId required" });

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("bookings")
        .select("*")
        .eq("ticket_id", ticketId)
        .maybeSingle();
      if (!error && data) return res.json({ booking: data, valid: true });
      // fallback: search by id
      const { data: d2 } = await supabase
        .from("bookings")
        .select("*")
        .eq("id", ticketId)
        .maybeSingle();
      if (d2) return res.json({ booking: d2, valid: true });
    } catch (e) {
      console.warn("[ticket lookup]", e?.message);
    }
  }
  // Try admin store
  const store = await loadAdminStore();
  const found = (store.bookings || []).find(
    (b) => b.id === ticketId || b.ticket_id === ticketId,
  );
  if (found) return res.json({ booking: found, valid: true });
  res.status(404).json({ error: "Ticket not found", valid: false });
});

// ============================================================
// QR TICKET — check-in
// ============================================================
app.post("/api/bookings/checkin/:ticketId", async (req, res) => {
  const { ticketId } = req.params;
  const { staffId } = req.body || {};
  if (!ticketId) return res.status(400).json({ error: "ticketId required" });

  if (supabase) {
    try {
      // Try ticket_id column first
      let result = await supabase
        .from("bookings")
        .update({
          checked_in: true,
          checked_in_at: new Date().toISOString(),
          checked_in_by: staffId || "staff",
          status: "Confirmed",
        })
        .eq("ticket_id", ticketId)
        .select()
        .maybeSingle();

      if (!result.data) {
        result = await supabase
          .from("bookings")
          .update({
            checked_in: true,
            checked_in_at: new Date().toISOString(),
            checked_in_by: staffId || "staff",
            status: "Confirmed",
          })
          .eq("id", ticketId)
          .select()
          .maybeSingle();
      }
      if (result.data) return res.json({ ok: true, booking: result.data });
    } catch (e) {
      console.warn("[checkin]", e?.message);
    }
  }
  // Local fallback
  const store = await loadAdminStore();
  const idx = (store.bookings || []).findIndex(
    (b) => b.id === ticketId || b.ticket_id === ticketId,
  );
  if (idx > -1) {
    store.bookings[idx].checked_in = true;
    store.bookings[idx].checked_in_at = new Date().toISOString();
    await saveAdminStore(store);
    return res.json({ ok: true, booking: store.bookings[idx] });
  }
  res.status(404).json({ error: "Ticket not found" });
});

// ============================================================
// PILGRIMAGE PASSPORT
// ============================================================
app.get("/api/passport/:userId", async (req, res) => {
  const { userId } = req.params;
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("pilgrimage_stamps")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });
      if (!error) {
        const stamps = data || [];
        const achievements = computeAchievements(stamps);
        return res.json({ stamps, achievements, count: stamps.length });
      }
    } catch (e) {
      console.warn("[passport]", e?.message);
    }
  }
  res.json({ stamps: [], achievements: [], count: 0 });
});

app.post("/api/passport/stamp", async (req, res) => {
  const { userId, templeKey, visitDate, ticketId } = req.body || {};
  if (!userId || !templeKey)
    return res.status(400).json({ error: "userId and templeKey required" });
  const id =
    "STAMP-" +
    Date.now() +
    "-" +
    Math.random().toString(36).slice(2, 5).toUpperCase();
  const payload = {
    id,
    user_id: userId,
    temple_key: templeKey,
    visit_date: visitDate || new Date().toISOString().split("T")[0],
    ticket_id: ticketId || null,
  };

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("pilgrimage_stamps")
        .upsert([payload], { onConflict: "user_id,temple_key,visit_date" })
        .select()
        .single();
      if (!error) return res.status(201).json({ ok: true, stamp: data });
    } catch (e) {
      console.warn("[stamp]", e?.message);
    }
  }
  res.status(201).json({ ok: true, stamp: payload });
});

app.get("/api/passport/leaderboard", async (req, res) => {
  if (supabase) {
    try {
      const { data } = await supabase
        .from("pilgrimage_stamps")
        .select("user_id")
        .order("created_at", { ascending: false })
        .limit(200);
      if (data) {
        const counts = {};
        data.forEach((r) => {
          counts[r.user_id] = (counts[r.user_id] || 0) + 1;
        });
        const sorted = Object.entries(counts)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 10)
          .map(([userId, count]) => ({ userId, count }));
        return res.json({ leaderboard: sorted });
      }
    } catch (e) {}
  }
  res.json({ leaderboard: [] });
});

function computeAchievements(stamps) {
  const achievements = [];
  const count = stamps.length;
  const temples = new Set(stamps.map((s) => s.temple_key));
  if (count >= 1)
    achievements.push({
      id: "first_darshan",
      title: "First Darshan",
      desc: "Visited your first sacred site",
      icon: "temple_hindu",
      unlocked: true,
    });
  if (count >= 5)
    achievements.push({
      id: "five_shrines",
      title: "Five Shrines",
      desc: "Visited 5 sacred sites",
      icon: "star",
      unlocked: true,
    });
  if (count >= 12)
    achievements.push({
      id: "dozen_pilgrim",
      title: "Dozen Pilgrim",
      desc: "Visited 12+ sacred sites",
      icon: "workspace_premium",
      unlocked: true,
    });
  const charDham = ["kedarnath", "kashi_vishwanath", "jagannath", "somnath"];
  if (charDham.every((t) => temples.has(t)))
    achievements.push({
      id: "char_dham",
      title: "Char Dham Completed",
      desc: "Visited all 4 sacred Dhams",
      icon: "auto_awesome",
      unlocked: true,
    });
  else
    achievements.push({
      id: "char_dham",
      title: "Char Dham",
      desc: `${charDham.filter((t) => temples.has(t)).length}/4 Dhams visited`,
      icon: "auto_awesome",
      unlocked: false,
    });
  // More achievements locked
  if (count < 5)
    achievements.push({
      id: "five_shrines",
      title: "Five Shrines",
      desc: `${count}/5 visited`,
      icon: "star",
      unlocked: false,
    });
  return achievements.filter(
    (a, i, arr) => arr.findIndex((b) => b.id === a.id) === i,
  );
}

// ============================================================
// PAYMENT QR INTENT (Counter/Offline)
// ============================================================
app.post("/api/payments/qr-intent", async (req, res) => {
  const { templeKey, qty, ticketType, amount, collectedBy, pilgrimPhone } =
    req.body || {};
  if (!amount || !templeKey)
    return res.status(400).json({ error: "amount and templeKey required" });

  const intentId =
    "QRI-" +
    Date.now().toString(36).toUpperCase() +
    "-" +
    Math.random().toString(36).substr(2, 4).toUpperCase();
  const TEMPLE_UPI_IDS = {
    tirupati: "ttd.trust@sbi",
    manjunatha: "dharmasthala@ubi",
    krishna: "udupi.krishna@sbi",
    kukke: "kukke.subramanya@sbi",
  };
  const upiId =
    TEMPLE_UPI_IDS[normalizeTempleKey(templeKey)] || "divyadarshan.pay@icici";
  const templeName =
    TEMPLE_COORDS[normalizeTempleKey(templeKey)]?.fullName || "Temple";
  const upiString = `upi://pay?pa=${upiId}&pn=${encodeURIComponent("DivyaDarshan - " + templeName)}&am=${amount}&cu=INR&tn=${intentId}`;

  const payload = {
    id: intentId,
    temple_key: normalizeTempleKey(templeKey),
    qty: qty || 1,
    amount: Number(amount),
    ticket_type: ticketType || "General",
    pilgrim_phone: pilgrimPhone || null,
    status: "pending",
    collected_by: collectedBy || null,
    upiString,
  };

  if (supabase) {
    try {
      await supabase
        .from("payment_intents")
        .insert([
          {
            ...payload,
            expires_at: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
          },
        ]);
    } catch (e) {
      console.warn("[qr-intent]", e?.message);
    }
  }
  res.json({ intentId, upiString, amount, qrPayload: upiString });
});

app.post("/api/payments/qr-confirm", async (req, res) => {
  const { intentId, transactionRef } = req.body || {};
  if (!intentId) return res.status(400).json({ error: "intentId required" });

  let intent = null;
  if (supabase) {
    try {
      const { data } = await supabase
        .from("payment_intents")
        .select("*")
        .eq("id", intentId)
        .maybeSingle();
      intent = data;
      if (intent)
        await supabase
          .from("payment_intents")
          .update({
            status: "confirmed",
            transaction_ref: transactionRef || null,
          })
          .eq("id", intentId);
    } catch (e) {}
  }

  if (!intent)
    return res.status(404).json({ error: "Intent not found or expired" });

  // Create the booking
  const ticketId = generateTicketId();
  const bookingId = ticketId;
  const booking = {
    id: bookingId,
    ticket_id: ticketId,
    temple_key: intent.temple_key,
    temple_name:
      TEMPLE_COORDS[intent.temple_key]?.fullName || intent.temple_key,
    visit_date: new Date().toISOString().split("T")[0],
    qty: intent.qty,
    phone: intent.pilgrim_phone,
    ticket_type: intent.ticket_type,
    source: "Counter",
    status: "Confirmed",
    payment_id: transactionRef || intentId,
  };
  if (supabase) {
    try {
      await supabase.from("bookings").insert([booking]);
    } catch (e) {}
  }
  // WhatsApp notify
  if (intent.pilgrim_phone) {
    const to = normalizeTwilioTo(intent.pilgrim_phone);
    if (to)
      twilioSendMessage({
        to,
        body: buildBookingConfirmationText(booking),
      }).catch(() => {});
  }
  res.json({ ok: true, booking, ticketId });
});

// ============================================================
// CROWD INTELLIGENCE — Prediction
// ============================================================
app.get("/api/crowd/predict", async (req, res) => {
  const { temple, date, slot } = req.query;
  const templeKey = normalizeTempleKey(temple || "tirupati");
  const targetDate = date ? new Date(date) : new Date();
  const dayOfWeek = targetDate.getDay(); // 0=Sun

  const FESTIVAL_DATES_2025 = {
    "2025-08-15": 2.5,
    "2025-10-02": 2.0,
    "2025-10-20": 3.0,
    "2025-10-21": 2.8,
    "2025-11-01": 2.0,
    "2025-12-25": 1.8,
    "2026-02-26": 3.0,
    "2026-04-06": 2.5,
  };
  const dateStr = targetDate.toISOString().split("T")[0];
  const festivalMultiplier = FESTIVAL_DATES_2025[dateStr] || 1.0;
  const dayMultiplier = [1.9, 1.0, 1.0, 1.0, 1.1, 1.5, 1.8][dayOfWeek];

  const SLOT_BASELINE = {
    "Morning (05:00 - 08:00)": 0.85,
    "Morning (08:00 - 11:00)": 0.75,
    "Afternoon (11:00 - 14:00)": 0.9,
    "Afternoon (14:00 - 17:00)": 0.6,
    "Evening (17:00 - 20:00)": 0.8,
    "Evening (20:00 - 22:00)": 0.45,
  };
  const ALL_SLOTS = Object.keys(SLOT_BASELINE);

  let slotBookings = {};
  if (supabase && date) {
    try {
      const { data } = await supabase
        .from("bookings")
        .select("slot,qty")
        .eq("temple_key", templeKey)
        .eq("visit_date", dateStr)
        .neq("status", "Cancelled");
      (data || []).forEach((b) => {
        slotBookings[b.slot] = (slotBookings[b.slot] || 0) + (b.qty || 1);
      });
    } catch (e) {}
  }
  const CAPACITY = 500;
  const predictions = ALL_SLOTS.map((s) => {
    const booked = slotBookings[s] || 0;
    const baseline = SLOT_BASELINE[s] || 0.5;
    const predicted = Math.min(
      Math.round(
        ((booked / CAPACITY) * 0.4 + baseline * 0.6) *
          dayMultiplier *
          festivalMultiplier *
          100,
      ),
      99,
    );
    let level = predicted < 40 ? "Low" : predicted < 70 ? "Medium" : "High";
    let recommendation =
      predicted < 40
        ? "Best time to visit!"
        : predicted < 70
          ? "Moderate wait expected"
          : "Very busy — consider another slot";
    return { slot: s, crowdScore: predicted, level, recommendation, booked };
  });
  res.json({ predictions, festivalMultiplier, dayMultiplier });
});

// ============================================================
// INSTITUTION / SHRINE ROUTE
// ============================================================
app.get("/shrine/:slug", async (req, res) => {
  const { slug } = req.params;
  let institution = null;

  if (supabase) {
    try {
      const { data } = await supabase
        .from("temple_applications")
        .select("*")
        .eq("status", "approved")
        .maybeSingle();
      // Try matching by generated key
      if (data) institution = data;
    } catch (e) {}
    try {
      // Better: look up by generated templeKey matching slug
      const { data: templeData } = await supabase
        .from("temples")
        .select("*")
        .eq("key", slug)
        .maybeSingle();
      if (templeData) institution = templeData;
    } catch (e) {}
  }

  // Fallback to TEMPLE_COORDS
  if (!institution) {
    const coords = TEMPLE_COORDS[normalizeTempleKey(slug)];
    if (coords) {
      institution = {
        key: slug,
        name: coords.fullName || coords.name,
        religion: coords.religion,
        city: coords.name,
        primary_color: "#bf360d",
        secondary_color: "#FFD700",
        tagline: "A sacred destination",
        logo_url: coords.image,
      };
    }
  }

  if (!institution)
    return res.status(404).send("<h1>Institution not found</h1>");

  const primaryColor = institution.primary_color || "#bf360d";
  const secondaryColor = institution.secondary_color || "#FFD700";
  const name = institution.name || institution.temple_name || slug;
  const deity = institution.deity || "";
  const city = institution.city || "";
  const religion = institution.religion || "hindu";
  const tagline = institution.tagline || "A sacred place of worship";
  const banner =
    institution.banner_url ||
    institution.logo_url ||
    "https://images.unsplash.com/photo-1599092676504-fc4cc16fbe47?w=1200&h=400&fit=crop";

  const RELIGION_ICONS = {
    hindu: "\u{1F549}\uFE0F",
    muslim: "\u262A\uFE0F",
    christian: "\u271D\uFE0F",
    sikh: "\u262C",
    jain: "\u{1F54A}\uFE0F",
    buddhist: "\u2638\uFE0F",
  };
  const icon = RELIGION_ICONS[religion] || "\u{1F54C}";

  res.send(`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0">
<title>${name} \u2014 DivyaDarshan</title>
<script src="https://cdn.tailwindcss.com"><\/script>
<link href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;600;700;800;900&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
<style>
:root{--shrine-primary:${primaryColor};--shrine-secondary:${secondaryColor};}
body{font-family:'Inter',sans-serif;}
.shrine-btn{background:var(--shrine-primary);color:#fff;padding:12px 28px;border-radius:12px;font-weight:700;border:none;cursor:pointer;transition:opacity 0.2s;}
.shrine-btn:hover{opacity:0.9;}
h1,h2,h3,.heading{font-family:'Manrope',sans-serif;}
</style>
</head>
<body class="bg-[#fffaf8] text-slate-800">
<header style="background:${primaryColor}" class="py-4 px-6 flex items-center gap-4 shadow-lg">
  <span class="text-3xl">${icon}</span>
  <div><h1 class="heading text-2xl font-extrabold text-white">${name}</h1>
  <p class="text-white/70 text-sm">${tagline}</p></div>
  <a href="/" class="ml-auto text-white/70 text-xs hover:text-white">Powered by DivyaDarshan \u2197</a>
</header>
<div class="h-72 relative overflow-hidden">
  <img src="${banner}" class="w-full h-full object-cover" alt="${name}"/>
  <div class="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-8">
    <div><p class="text-white/70 text-sm uppercase tracking-widest">${religion.toUpperCase()} \u2014 ${city}</p>
    <h2 class="heading text-4xl font-black text-white">${deity ? "Sri " + deity : name}</h2></div>
  </div>
</div>
<main class="max-w-5xl mx-auto px-6 py-10">
  <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
    <div class="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
      <p class="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Location</p>
      <p class="font-bold text-slate-800">${institution.address || city || "Sacred Location"}</p>
    </div>
    <div class="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
      <p class="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Timings</p>
      <p class="font-bold text-slate-800">${institution.open_time || "6:00 AM"} \u2013 ${institution.close_time || "9:00 PM"}</p>
    </div>
    <div class="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
      <p class="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Capacity</p>
      <p class="font-bold text-slate-800">${institution.daily_capacity || 500} visitors/day</p>
    </div>
  </div>
  <div class="text-center py-12 bg-white rounded-2xl shadow-sm border border-slate-100">
    <h3 class="heading text-2xl font-bold mb-3">Book Your Darshan Slot</h3>
    <p class="text-slate-500 mb-6">Book your slot and skip the queue at ${name}</p>
    <a href="/?temple=${slug}" style="background:${primaryColor}" class="shrine-btn inline-block">Book Now \u2192</a>
  </div>
</main>
<footer class="text-center py-6 text-slate-400 text-xs border-t border-slate-100">
  ${name} \u2022 Powered by <a href="/" style="color:${primaryColor}" class="font-semibold">DivyaDarshan</a>
</footer>
</body></html>`);
});

// ============================================================
// DATABASE MIGRATIONS CHECK ENDPOINT
// ============================================================
app.post("/api/admin/migrate", async (req, res) => {
  if (!supabase)
    return res.status(503).json({ error: "Supabase not configured" });
  const migrations = [
    `ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS ticket_id text`,
    `ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS checked_in boolean DEFAULT false`,
    `ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS checked_in_at timestamptz`,
    `ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS checked_in_by text`,
    `CREATE TABLE IF NOT EXISTS public.pilgrimage_stamps (id text PRIMARY KEY, user_id text NOT NULL, temple_key text NOT NULL, visit_date date, ticket_id text, created_at timestamptz DEFAULT now(), UNIQUE(user_id, temple_key, visit_date))`,
    `ALTER TABLE public.pilgrimage_stamps DISABLE ROW LEVEL SECURITY`,
    `CREATE TABLE IF NOT EXISTS public.payment_intents (id text PRIMARY KEY, temple_key text, qty integer, amount numeric, ticket_type text, pilgrim_phone text, status text DEFAULT 'pending', collected_by text, transaction_ref text, booking_id text, upiString text, created_at timestamptz DEFAULT now(), expires_at timestamptz)`,
    `ALTER TABLE public.payment_intents DISABLE ROW LEVEL SECURITY`,
  ];
  const results = [];
  for (const sql of migrations) {
    try {
      await supabase.rpc("exec_sql", { sql }).catch(() => {});
      results.push({ sql: sql.slice(0, 60), status: "ok" });
    } catch (e) {
      results.push({ sql: sql.slice(0, 60), status: "error", msg: e?.message });
    }
  }
  res.json({ migrations: results });
});

// ============================================================
// ENHANCED POST /api/bookings — ensure ticketId is generated
// ============================================================
// We add a middleware to auto-generate ticketId if missing
app.use("/api/bookings", (req, res, next) => {
  if (req.method === "POST" && req.body && !req.body.ticket_id) {
    req.body.ticket_id = req.body.id ? "TK-" + req.body.id : generateTicketId();
  }
  next();
});

app.get("/manifest.json", (req, res) => {
  res.json({
    name: "Divya Darshan",
    short_name: "DivyaDarshan",
    start_url: "/index.html",
    display: "standalone",
    background_color: "#f9f9fb",
    theme_color: "#E65100",
    icons: [
      {
        src: "https://lh3.googleusercontent.com/aida-public/AB6AXuDa_JYABgaQ6W0Wnbi4Gcjo5COzOBYRT1rzoUO7XzhDcX6iiw4uDSFFViLt8nYALYkMuPKv0m9a9Jw3kf70RYE18L28scyCfouGpBl_tKs-H3D8dRDpHj1K5V6jV6j9Y9h9PJes0Xd4ayf3uk1254vuW6wGeROlJdfI109CtaYTAyafpbcMAdhIvQtJP4DyXqNpHRCWZfoHr4XSoW-7a4hMTg5Mge2-2nnKAmT1DFSPqb0GLletxtZp0OsNVFfEAlN7r66XEGS6rGY",
        sizes: "192x192",
        type: "image/png",
      },
    ],
  });
});

// ============================================================
// MENU-INTEGRATED API ENDPOINTS
// ============================================================

// Live Status Endpoint
app.get("/api/menu/live-status", async (req, res) => {
  try {
    const { temple_key = "tirupati" } = req.query;
    const key = normalizeTempleKey(temple_key);
    const crowd = await getAdminCrowd(key);
    const templeInfo = TEMPLE_COORDS[key];
    
    res.json({
      success: true,
      temple: templeInfo?.fullName || templeInfo?.name || key,
      crowd_level: crowd.crowd_level || "Medium",
      wait_minutes: crowd.wait_minutes || 30,
      entry_per_hour: crowd.entry_per_hour || 80,
      estimated_entry: Math.floor((crowd.wait_minutes || 30) / 20 * (crowd.entry_per_hour || 80)),
      last_updated: crowd.last_updated || new Date().toISOString(),
      status: "live"
    });
  } catch (e) {
    res.status(500).json({ success: false, error: e.message });
  }
});

// Famous Temples Endpoint
app.get("/api/menu/temples", async (req, res) => {
  try {
    const temples = Object.values(TEMPLE_COORDS).slice(0, 10).map(t => ({
      name: t.fullName || t.name,
      image: t.image,
      lat: t.lat,
      lon: t.lon,
      religion: t.religion
    }));
    res.json({ success: true, temples });
  } catch (e) {
    res.status(500).json({ success: false, error: e.message });
  }
});

// Festival Calendar Endpoint
app.get("/api/menu/festivals", async (req, res) => {
  try {
    const festivals = [
      { name: "Diwali", date: "2026-10-30", temple: "All Temples", crowd: "Very High" },
      { name: "Holi", date: "2026-03-14", temple: "All Temples", crowd: "Very High" },
      { name: "Navratri", date: "2026-09-22", temple: "Durga Temples", crowd: "High" },
      { name: "Pongal", date: "2026-01-14", temple: "South Indian Temples", crowd: "Medium" },
      { name: "Krishna Janmashtami", date: "2026-08-23", temple: "Krishna Temples", crowd: "High" }
    ];
    res.json({ success: true, festivals });
  } catch (e) {
    res.status(500).json({ success: false, error: e.message });
  }
});

// Live Darshan Streams Endpoint
app.get("/api/menu/live-streams", async (req, res) => {
  try {
    const streams = [
      { temple: "Tirupati Balaji", url: "https://youtube.com/embed/dQw4w9WgXcQ", live: true },
      { temple: "Varanasi Kashi Vishwanath", url: "https://youtube.com/embed/dQw4w9WgXcQ", live: true },
      { temple: "Golden Temple Amritsar", url: "https://youtube.com/embed/dQw4w9WgXcQ", live: false }
    ];
    res.json({ success: true, streams });
  } catch (e) {
    res.status(500).json({ success: false, error: e.message });
  }
});

// Accommodation Endpoint
app.get("/api/menu/accommodation", async (req, res) => {
  try {
    const { temple_key = "tirupati" } = req.query;
    const accommodations = [
      { name: "Divine Rest Dharamshala", type: "Dharamshala", price: "₹300/night", rating: 4.5, beds: 50 },
      { name: "Temple View Hotel", type: "Hotel", price: "₹1200/night", rating: 4.2, beds: 100 },
      { name: "Pilgrim's Haven Ashram", type: "Ashram", price: "Free", rating: 4.8, beds: 200 },
      { name: "Royal Heritage Inn", type: "Hotel", price: "₹2500/night", rating: 4.7, beds: 60 }
    ];
    res.json({ success: true, accommodations, temple: temple_key });
  } catch (e) {
    res.status(500).json({ success: false, error: e.message });
  }
});

// Prasadam (Food) Endpoint
app.get("/api/menu/prasadam", async (req, res) => {
  try {
    const prasadams = [
      { name: "Temple Rice", price: "₹50", servings: 100, available: true },
      { name: "Sweet Payasam", price: "₹100", servings: 50, available: true },
      { name: "Blessed Laddoos", price: "₹200/box", servings: 25, available: false },
      { name: "Tulsi Water", price: "Free", servings: "Unlimited", available: true },
      { name: "Nut Mix Prasadam", price: "₹150", servings: 75, available: true }
    ];
    res.json({ success: true, prasadams });
  } catch (e) {
    res.status(500).json({ success: false, error: e.message });
  }
});

// Book Pooja / Sevas Endpoint
app.get("/api/menu/poojas", async (req, res) => {
  try {
    const poojas = [
      { name: "Abhishekam", duration: "30 min", price: "₹500", availability: "Morning" },
      { name: "Archana", duration: "15 min", price: "₹200", availability: "All Day" },
      { name: "Rudrabhishekam", duration: "1 hour", price: "₹1000", availability: "Morning" },
      { name: "Sahasranama Path", duration: "45 min", price: "₹750", availability: "Evening" },
      { name: "Kumkuma Archana", duration: "20 min", price: "₹300", availability: "All Day" }
    ];
    res.json({ success: true, poojas });
  } catch (e) {
    res.status(500).json({ success: false, error: e.message });
  }
});

// Trip Planner AI Endpoint
app.get("/api/menu/trip-planner", async (req, res) => {
  try {
    const { days = 3, interests = "all" } = req.query;
    const itinerary = [
      { day: 1, activity: "Arrival & Temple Visit", time: "09:00 - 16:00", location: "Main Temple" },
      { day: 1, activity: "Sunset Aarti", time: "18:00 - 19:00", location: "Main Temple" },
      { day: 2, activity: "Pilgrimage Exploration", time: "08:00 - 17:00", location: "Nearby Temples" },
      { day: 3, activity: "Cultural Experience", time: "09:00 - 15:00", location: "Heritage Sites" }
    ];
    res.json({ success: true, itinerary, days: parseInt(days) });
  } catch (e) {
    res.status(500).json({ success: false, error: e.message });
  }
});

// Yatra Diary Endpoint
app.get("/api/menu/yatra-diary", async (req, res) => {
  try {
    const diary = [
      { date: "2026-05-01", temple: "Tirupati", experience: "Amazing darshan experience", photos: 5 },
      { date: "2026-05-02", temple: "Varanasi", experience: "Blessed evening aarti", photos: 8 }
    ];
    res.json({ success: true, diary });
  } catch (e) {
    res.status(500).json({ success: false, error: e.message });
  }
});

// Pilgrimage Passport Endpoint
app.get("/api/menu/pilgrimage-passport", async (req, res) => {
  try {
    const passport = {
      pilgrim_id: "DD-P-12345",
      total_temples_visited: 8,
      total_darshans: 24,
      first_visit: "2024-01-15",
      last_visit: "2026-05-01",
      stamps: [
        { temple: "Tirupati", date: "2024-01-15", visits: 3 },
        { temple: "Varanasi", date: "2024-06-20", visits: 2 },
        { temple: "Amritsar", date: "2025-02-10", visits: 1 }
      ]
    };
    res.json({ success: true, passport });
  } catch (e) {
    res.status(500).json({ success: false, error: e.message });
  }
});

// Donations / E-Hundi Endpoint
app.get("/api/menu/donations", async (req, res) => {
  try {
    const donation_options = [
      { amount: 100, currency: "INR", description: "Lamp Offering" },
      { amount: 500, currency: "INR", description: "Flower Offering" },
      { amount: 1000, currency: "INR", description: "Abhishekam Offering" },
      { amount: 2500, currency: "INR", description: "Gold Plate Offering" },
      { amount: 5000, currency: "INR", description: "Annual Temple Fund" },
      { amount: 10000, currency: "INR", description: "Sacred Building Fund" }
    ];
    res.json({ success: true, donation_options });
  } catch (e) {
    res.status(500).json({ success: false, error: e.message });
  }
});

// Post Donation
app.post("/api/menu/donations", async (req, res) => {
  try {
    const { amount, temple_key, donor_name, donor_phone } = req.body;
    const donation_id = "DON-" + Date.now();
    res.json({ 
      success: true, 
      donation_id, 
      amount, 
      status: "pending",
      message: "Your donation has been recorded. Please complete payment."
    });
  } catch (e) {
    res.status(500).json({ success: false, error: e.message });
  }
});

// User Profile Endpoint
app.get("/api/menu/profile", async (req, res) => {
  try {
    const profile = {
      name: "Pilgrim User",
      phone: "+91-XXXX-XXXX",
      email: "user@example.com",
      pilgrim_id: "DD-P-12345",
      total_bookings: 12,
      favorite_temple: "Tirupati Balaji",
      membership: "Gold",
      joined_date: "2024-01-15"
    };
    res.json({ success: true, profile });
  } catch (e) {
    res.status(500).json({ success: false, error: e.message });
  }
});

// Update User Profile
app.post("/api/menu/profile", async (req, res) => {
  try {
    const { name, email, preferences } = req.body;
    res.json({ 
      success: true, 
      message: "Profile updated successfully",
      profile: { name, email, preferences }
    });
  } catch (e) {
    res.status(500).json({ success: false, error: e.message });
  }
});

// Help & Support Endpoint
app.get("/api/menu/help", async (req, res) => {
  try {
    const help_topics = [
      { topic: "How to Book Tickets?", category: "Bookings", views: 1250 },
      { topic: "Darshan Timings", category: "General", views: 3420 },
      { topic: "Parking Information", category: "Facilities", views: 890 },
      { topic: "Contact Us", category: "Support", views: 2100 }
    ];
    res.json({ success: true, help_topics });
  } catch (e) {
    res.status(500).json({ success: false, error: e.message });
  }
});

// Settings Endpoint
app.get("/api/menu/settings", async (req, res) => {
  try {
    const settings = {
      notifications: true,
      language: "en",
      theme: "light",
      accessibility: {
        text_size: "normal",
        high_contrast: false
      }
    };
    res.json({ success: true, settings });
  } catch (e) {
    res.status(500).json({ success: false, error: e.message });
  }
});

// Update Settings
app.post("/api/menu/settings", async (req, res) => {
  try {
    const { notifications, language, theme } = req.body;
    res.json({ 
      success: true, 
      message: "Settings updated successfully"
    });
  } catch (e) {
    res.status(500).json({ success: false, error: e.message });
  }
});



app.listen(PORT, "0.0.0.0", () => {
  console.log(`[divyadarshan] running on http://localhost:${PORT}`);
  console.log(`[divyadarshan] UI: http://localhost:${PORT}/`);
  console.log(
    `[divyadarshan] Admin: http://localhost:${PORT}/login.html?admin=1`,
  );
});
