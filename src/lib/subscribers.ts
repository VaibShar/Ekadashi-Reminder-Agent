import { promises as fs } from "fs";
import path from "path";
import { Redis } from "@upstash/redis";

export interface Subscriber {
  email: string;
  subscribedAt: string;
  remindersSent: string[];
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

export async function addSubscriber(email: string): Promise<Subscriber> {
  const subscribers = await readSubscribers();
  const normalized = email.trim().toLowerCase();
  const existing = subscribers.find((s) => s.email === normalized);

  if (existing) {
    return existing;
  }

  const subscriber: Subscriber = {
    email: normalized,
    subscribedAt: new Date().toISOString(),
    remindersSent: [],
  };

  subscribers.push(subscriber);
  await writeSubscribers(subscribers);
  return subscriber;
}

export async function markReminderSent(
  email: string,
  ekadashiDateKey: string,
): Promise<void> {
  const subscribers = await readSubscribers();
  const normalized = email.trim().toLowerCase();
  const subscriber = subscribers.find((s) => s.email === normalized);
  if (!subscriber) return;

  if (!subscriber.remindersSent.includes(ekadashiDateKey)) {
    subscriber.remindersSent.push(ekadashiDateKey);
    await writeSubscribers(subscribers);
  }
}

export function getStorageMode(): "redis" | "file" {
  return useRedis() ? "redis" : "file";
}
