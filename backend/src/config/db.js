import mongoose from 'mongoose';
import fs from 'node:fs';
import path from 'node:path';
import { env, isMongoConfigured } from './env.js';

const DATA_DIR = path.resolve(process.cwd(), '.data');
const DB_FILE = path.join(DATA_DIR, 'meridian-db.json');

const globalForDb = globalThis;

if (!globalForDb.__meridianDbState) {
  globalForDb.__meridianDbState = {
    mongoosePromise: null,
    localStore: null,
    seeded: false,
  };
}

export function loadLocalStore() {
  if (globalForDb.__meridianDbState.localStore) {
    return globalForDb.__meridianDbState.localStore;
  }
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, 'utf8');
      globalForDb.__meridianDbState.localStore = JSON.parse(raw);
    } else {
      globalForDb.__meridianDbState.localStore = {};
      fs.writeFileSync(DB_FILE, JSON.stringify({}, null, 2), 'utf8');
    }
  } catch {
    globalForDb.__meridianDbState.localStore = {};
  }
  return globalForDb.__meridianDbState.localStore;
}

export function persistLocalStore() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const store = globalForDb.__meridianDbState.localStore || {};
    fs.writeFileSync(DB_FILE, JSON.stringify(store, null, 2), 'utf8');
  } catch (err) {
    console.error('Failed to persist local document store:', err?.message);
  }
}

export async function connectDB() {
  if (!isMongoConfigured()) {
    loadLocalStore();
    return { mode: 'local-store' };
  }

  if (mongoose.connection.readyState === 1) {
    return { mode: 'mongodb' };
  }

  if (!globalForDb.__meridianDbState.mongoosePromise) {
    globalForDb.__meridianDbState.mongoosePromise = mongoose.connect(env.mongodbUri, {
      bufferCommands: false,
      maxPoolSize: 10,
    });
  }

  await globalForDb.__meridianDbState.mongoosePromise;
  return { mode: 'mongodb' };
}
