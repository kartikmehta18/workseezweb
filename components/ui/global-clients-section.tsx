import { readdirSync } from "node:fs";
import { join } from "node:path";
import type { MapClient } from "@/components/ui/map";
import GlobalClientsView from "@/components/ui/global-clients-view";

/*
 * "Clients across the world": one pin per client, at the city their profile gives.
 *
 * Photos: save a square image in public/clients/ named after the client, e.g. "Denis Panjuta" →
 * public/clients/denis-panjuta.jpg (.jpg, .jpeg, .png, .webp or .avif). It is picked up on the next
 * build or dev reload; without one, the pin shows the client's initial.
 * Clients whose profile gives only a country are pinned at that country (`place` says just the
 * country). Move them to their city once you know it: set lat/lng and place.
 */

const C = {
  seattle: { lat: 47.61, lng: -122.33, place: "Seattle, United States" },
  sanFrancisco: { lat: 37.77, lng: -122.42, place: "San Francisco, United States" },
  oakland: { lat: 37.8, lng: -122.27, place: "Oakland, United States" },
  saltLakeCity: { lat: 40.76, lng: -111.89, place: "Salt Lake City, United States" },
  scottsdale: { lat: 33.49, lng: -111.93, place: "Scottsdale, United States" },
  chicago: { lat: 41.88, lng: -87.63, place: "Chicago, United States" },
  newYork: { lat: 40.71, lng: -74.01, place: "New York, United States" },
  lima: { lat: -12.05, lng: -77.04, place: "Lima, Peru" },
  london: { lat: 51.51, lng: -0.13, place: "London, United Kingdom" },
  leamingtonSpa: { lat: 52.29, lng: -1.54, place: "Leamington Spa, United Kingdom" },
  lincoln: { lat: 53.23, lng: -0.54, place: "Lincoln, United Kingdom" },
  amsterdam: { lat: 52.37, lng: 4.9, place: "Amsterdam, Netherlands" },
  cologne: { lat: 50.94, lng: 6.96, place: "Cologne, Germany" },
  andorra: { lat: 42.51, lng: 1.52, place: "Andorra la Vella, Andorra" },
  noida: { lat: 28.54, lng: 77.39, place: "Noida, India" },
  // Country only: no city on the public profile.
  unitedStates: { lat: 39.83, lng: -98.58, place: "United States" },
  canada: { lat: 56.13, lng: -106.35, place: "Canada" },
  unitedKingdom: { lat: 51.51, lng: -0.13, place: "United Kingdom" },
  germany: { lat: 51.17, lng: 10.45, place: "Germany" },
  india: { lat: 20.59, lng: 78.96, place: "India" },
};

const clients: MapClient[] = [
  // North America
  { name: "Ananya Ghosh Chowdhury", ...C.seattle, linkedin: "https://www.linkedin.com/in/ananyaghoshchowdhury/", instagram: "https://www.instagram.com/aiboardroom" },
  { name: "Greg Coquillo", ...C.seattle, linkedin: "https://www.linkedin.com/in/greg-coquillo/" },
  { name: "Anjali Viramgama", ...C.seattle, linkedin: "https://www.linkedin.com/in/anjali-viramgama/" },
  { name: "Sumit Gupta", ...C.sanFrancisco, linkedin: "https://www.linkedin.com/in/sumonigupta/", instagram: "https://www.instagram.com/databysumit/" },
  { name: "Ravit Jain", ...C.sanFrancisco, linkedin: "https://www.linkedin.com/in/ravitjain/", instagram: "https://www.instagram.com/theravitshow/" },
  { name: "Jean Lee", ...C.sanFrancisco, linkedin: "https://www.linkedin.com/in/jeanklee/" },
  { name: "Rathnakumar (RK)", ...C.sanFrancisco, linkedin: "https://www.linkedin.com/in/rathanuday/" },
  { name: "Aakash", ...C.oakland, linkedin: "https://www.linkedin.com/in/aayadav/" },
  { name: "Chandu Kongara", ...C.saltLakeCity, linkedin: "https://www.linkedin.com/in/poornachandra-kongara/", instagram: "https://www.instagram.com/chandukongara.ai/" },
  { name: "ZEN EB5 (Bhuplesh)", ...C.scottsdale, linkedin: "https://www.linkedin.com/company/zeneb5" },
  { name: "Sohan Sethi", ...C.chicago, linkedin: "https://www.linkedin.com/in/sohansethi/" },
  { name: "Anurag Karuparti", ...C.newYork, instagram: "https://www.instagram.com/karuparti.ai" },
  { name: "Nikita Chepuri", ...C.newYork, linkedin: "https://www.linkedin.com/in/nikita-chepuri/", instagram: "https://www.instagram.com/nikita.chepuri/" },
  { name: "Gautami Nadkarni", ...C.newYork, linkedin: "https://www.linkedin.com/in/gautaminadkarni/" },
  { name: "Abbas Hashmi", ...C.newYork, linkedin: "https://www.linkedin.com/in/hashmiabbas/" },
  { name: "Nikin Tharan", ...C.unitedStates, linkedin: "https://www.linkedin.com/in/ntharan/" },
  { name: "Raju Dandigam", ...C.unitedStates, linkedin: "https://www.linkedin.com/in/raju-dandigam/" },
  { name: "Shania", ...C.unitedStates, linkedin: "https://www.linkedin.com/in/nsr1012/" },
  { name: "Pavi Theva", ...C.unitedStates, instagram: "https://www.instagram.com/iampavitheva/" }, // country is a guess
  { name: "Aiswarya Venkitesh", ...C.canada, linkedin: "https://www.linkedin.com/in/aiswarya-venkitesh/", instagram: "https://www.instagram.com/aiswaryavenkitesh" },

  // South America
  { name: "Gina Acosta", ...C.lima, linkedin: "https://www.linkedin.com/in/ginacostag/" },

  // Europe
  { name: "Matthew Coombs", ...C.leamingtonSpa, linkedin: "https://www.linkedin.com/in/matthew-coombs-a56714127/" },
  { name: "Prashant Rathi", ...C.london, linkedin: "https://www.linkedin.com/in/prashantrathi1/" },
  { name: "Shalini Goyal", ...C.unitedKingdom, linkedin: "https://www.linkedin.com/in/goyalshalini/", instagram: "https://www.instagram.com/goyalshaliniuk/" },
  { name: "AI Digital", ...C.lincoln, linkedin: "https://www.linkedin.com/company/aidigitaluk" },
  { name: "Abhisek Sahu", ...C.amsterdam, linkedin: "https://www.linkedin.com/in/abhisek-sahu-84a404b1/", instagram: "https://www.instagram.com/dataelevate_engineer/" },
  { name: "Denis Panjuta", ...C.cologne, linkedin: "https://www.linkedin.com/in/denis-panjuta/", instagram: "https://www.instagram.com/denis.panjuta" },
  { name: "Marco Verhoeven", ...C.germany, linkedin: "https://www.linkedin.com/in/marco-verhoeven-hr-software-recruiting-automation-active-sourcing/" },
  { name: "Mannus Weiß", ...C.germany, linkedin: "https://www.linkedin.com/in/mannus-wei%C3%9F/" }, // country is a guess
  { name: "Nick Tudor", ...C.andorra, linkedin: "https://www.linkedin.com/in/ntudor/" },

  // Asia
  { name: "Rocky Bhatia", ...C.noida, linkedin: "https://www.linkedin.com/in/rocky-bhatia-a4801010/" },
  // No location found on these profiles: country is a guess.
  { name: "Anup Karumanchi", ...C.india, linkedin: "https://www.linkedin.com/in/anupkarumanchi/" },
  { name: "Anup Panwar", ...C.india, linkedin: "https://www.linkedin.com/in/anup-panwar-dev/" },
  { name: "Alok Sharan", ...C.india, linkedin: "https://www.linkedin.com/in/alok-sharan/" },
  { name: "Ashish Joshi", ...C.india, linkedin: "https://www.linkedin.com/in/ashish--joshi/" },
  { name: "Vaibhav Aggarwal", ...C.india, linkedin: "https://www.linkedin.com/in/digitalprocessarchitect/" },
  { name: "Umang", ...C.india, linkedin: "https://www.linkedin.com/in/mlwithumang/" },
  { name: "Krishnaveni", ...C.india, linkedin: "https://www.linkedin.com/in/krishnaveni-s-858859146/" },
];

// Arcs between client cities, drawn one after another like the original demo.
const arcs = [
  { start: C.seattle, end: C.newYork },
  { start: C.sanFrancisco, end: C.lima },
  { start: C.newYork, end: C.london },
  { start: C.lima, end: C.andorra },
  { start: C.london, end: C.noida },
  { start: C.chicago, end: C.amsterdam },
  { start: C.cologne, end: C.noida },
  { start: C.saltLakeCity, end: C.cologne },
];

/** "Mannus Weiß" → "mannus-weiss", "ZEN EB5 (Bhuplesh)" → "zen-eb5". */
const slug = (name: string) =>
  name
    .replace(/\(.*?\)/g, "")
    .replace(/ß/g, "ss")
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

// Read once per build (in dev: when this file reloads): photos in public/clients/, matched by name slug.
const photos = new Map<string, string>();
try {
  for (const file of readdirSync(join(process.cwd(), "public", "clients"))) {
    const m = file.match(/^(.+)\.(jpe?g|png|webp|avif)$/i);
    if (m) photos.set(m[1].toLowerCase(), `/clients/${file}`);
  }
} catch {
  // no public/clients folder yet: every pin shows an initial
}

const clientsWithPhotos = clients.map((c) => ({ ...c, avatar: c.avatar ?? photos.get(slug(c.name)) }));
const countryCount = new Set(clients.map((c) => c.place.split(", ").pop())).size;

export default function GlobalClientsSection() {
  return <GlobalClientsView clients={clientsWithPhotos} arcs={arcs} countryCount={countryCount} />;
}

