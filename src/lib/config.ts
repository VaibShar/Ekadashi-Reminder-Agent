export const APP_NAME = "Vaibhav's Ekadashi Agent";

export const REMINDER_MESSAGE = `Hare Krishna 🙏

Tomorrow is Ekadashi.

Please remember the sacred Ekadashi vrata and engage in Hari Naam.

Sent with devotion by Vaibhav's Personal Agent.`;

export const EKADASHI_CONFIG = {
  lat: Number(process.env.EKADASHI_LAT ?? "28.6139"),
  lon: Number(process.env.EKADASHI_LON ?? "77.2090"),
  tzOffset: Number(process.env.EKADASHI_TZ_OFFSET ?? "330"),
  elevation: 216,
};
