import { promises as fs } from "fs";
import path from "path";
import { Redis } from "@upstash/redis";

export interface Subscriber {
  email: string;
  subscribedAt: string;
  remindersSent: string[];
  unsubscribedAt?: string | null;
  calendarEventIds?: Record<string, string>;
}

const REDIS_KEY = "ekadashi:subscribers";
const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "subscribers.json");

function useRedis(): boolean {
  return Boolean(
    process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN,
  );
}

function getRedis(): Redis {
  return new Redis({
    url: process.env.UPSTASH_REDIS_REST_URL!,
    token: process.env.UPSTASH_REDIS_REST_TOKEN!,
  });
}

async function ensureDataFile(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(DATA_FILE);
  } catch {
    await fs.writeFile(DATA_FILE, "[]", "utf-8");
  }
}

async function readFromFile(): Promise<Subscriber[]> {
  await ensureDataFile();
  const raw = await fs.readFile(DATA_FILE, "utf-8");
  return JSON.parse(raw) as Subscriber[];
}

async function writeToFile(subscribers: Subscriber[]): Promise<void> {
  await ensureDataFile();
  await fs.writeFile(DATA_FILE, JSON.stringify(subscribers, null, 2), "utf-8");
}

async function readSubscribers(): Promise<Subscriber[]> {
  if (useRedis()) {
    const redis = getRedis();
    const data = await redis.get<Subscriber[]>(REDIS_KEY);
    return data ?? [];
  }
  return readFromFile();
}

async function writeSubscribers(subscribers: Subscriber[]): Promise<void> {
  if (useRedis()) {
    const redis = getRedis();
    await redis.set(REDIS_KEY, subscribers);
    return;
  }
  await writeToFile(subscribers);
}

export async function getSubscribers(): Promise<Subscriber[]> {
  return readSubscribers();
}

export async function getActiveSubscribers(): Promise<Subscriber[]> {
  const subscribers = await readSubscribers();
  return subscribers.filter((s) => !s.unsubscribedAt);
}

export async function getSubscriberByEmail(
  email: string,
): Promise<Subscriber | null> {
  const normalized = email.trim().toLowerCase();
  const subscribers = await readSubscribers();
  return subscribers.find((s) => s.email === normalized) ?? null;
}

export async function addSubscriber(email: string): Promise<{
  subscriber: Subscriber;
  isNew: boolean;
  reactivated: boolean;
}> {
  const subscribers = await readSubscribers();
  const normalized = email.trim().toLowerCase();
  const existing = subscribers.find((s) => s.email === normalized);

  if (existing) {
    if (existing.unsubscribedAt) {
      existing.unsubscribedAt = null;
      existing.subscribedAt = new Date().toISOString();
      existing.remindersSent = [];
      existing.calendarEventIds = {};
      await writeSubscribers(subscribers);
      return { subscriber: existing, isNew: false, reactivated: true };
    }
    return { subscriber: existing, isNew: false, reactivated: false };
  }

  const subscriber: Subscriber = {
    email: normalized,
    subscribedAt: new Date().toISOString(),
    remindersSent: [],
    unsubscribedAt: null,
    calendarEventIds: {},
  };

  subscribers.push(subscriber);
  await writeSubscribers(subscribers);
  return { subscriber, isNew: true, reactivated: false };
}

export async function setCalendarEventIds(
  email: string,
  eventIds: Record<string, string>,
): Promise<void> {
  const subscribers = await readSubscribers();
  const normalized = email.trim().toLowerCase();
  const subscriber = subscribers.find((s) => s.email === normalized);
  if (!subscriber) return;

  subscriber.calendarEventIds = {
    ...subscriber.calendarEventIds,
    ...eventIds,
  };
  await writeSubscribers(subscribers);
}

export async function unsubscribeEmail(
  email: string,
): Promise<{
  success: boolean;
  reason?: string;
  already?: boolean;
  calendarEventIds?: Record<string, string>;
}> {
  const subscribers = await readSubscribers();
  const normalized = email.trim().toLowerCase();
  const subscriber = subscribers.find((s) => s.email === normalized);

  if (!subscriber) {
    return { success: false, reason: "This email is not subscribed." };
  }

  const eventIds = subscriber.calendarEventIds ?? {};

  if (subscriber.unsubscribedAt) {
    return { success: true, already: true, calendarEventIds: eventIds };
  }

  subscriber.unsubscribedAt = new Date().toISOString();
  subscriber.calendarEventIds = {};
  await writeSubscribers(subscribers);
  return { success: true, already: false, calendarEventIds: eventIds };
}

export async function markReminderSent(
  email: string,
  ekadashiDateKey: string,
): Promise<void> {
  const subscribers = await readSubscribers();
  const normalized = email.trim().toLowerCase();
  const subscriber = subscribers.find((s) => s.email === normalized);
  if (!subscriber || subscriber.unsubscribedAt) return;

  if (!subscriber.remindersSent.includes(ekadashiDateKey)) {
    subscriber.remindersSent.push(ekadashiDateKey);
    await writeSubscribers(subscribers);
  }
}

export function getStorageMode(): "redis" | "file" {
  return useRedis() ? "redis" : "file";
}
