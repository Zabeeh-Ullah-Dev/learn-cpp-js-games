import fs from 'node:fs';
import path from 'node:path';
import mongoose from 'mongoose';
import { SERVER_CONFIG } from "../config/env.js";
import { normalizeEmail, } from "../services/authService.js";
import { UserAccountModel } from "../models/UserAccount.js";
const DATA_DIR = SERVER_CONFIG.dataDir;
const DATA_FILE = path.resolve(DATA_DIR, 'codeverse-accounts.json');
if (!DATA_FILE.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Resolved data path escaped confined storage directory');
}
let activeMode = 'local-file';
function loadLocalDb() {
    try {
        if (!fs.existsSync(DATA_FILE))
            return { accounts: {} };
        const raw = fs.readFileSync(DATA_FILE, 'utf8');
        const parsed = JSON.parse(raw);
        if (parsed && parsed.accounts && typeof parsed.accounts === 'object') {
            return { accounts: parsed.accounts };
        }
        return { accounts: {} };
    }
    catch {
        return { accounts: {} };
    }
}
function saveLocalDb(db) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    const tempFile = path.resolve(DATA_DIR, `codeverse-accounts.${process.pid}.${Date.now()}.tmp`);
    if (!tempFile.startsWith(DATA_DIR + path.sep)) {
        throw new Error('Temporary file path escaped confined storage directory');
    }
    fs.writeFileSync(tempFile, JSON.stringify(db, null, 2), { encoding: 'utf8', mode: 0o600 });
    fs.renameSync(tempFile, DATA_FILE);
}
/**
 * Connects to MongoDB via Mongoose when MONGODB_URI is configured; otherwise uses
 * confined atomic server-side JSON storage so the MERN Express API runs seamlessly out of the box.
 */
export async function initAccountStorage() {
    const uri = SERVER_CONFIG.mongodbUri;
    if (!uri) {
        activeMode = 'local-file';
        return activeMode;
    }
    try {
        await mongoose.connect(uri, {
            serverSelectionTimeoutMS: 5000,
            maxPoolSize: 10,
        });
        activeMode = 'mongodb';
        console.log('Connected to MongoDB (MERN persistence active)');
    }
    catch (err) {
        console.warn('MongoDB unavailable; falling back to local server storage:', err.message);
        activeMode = 'local-file';
    }
    return activeMode;
}
export async function closeAccountStorage() {
    if (activeMode === 'mongodb' && mongoose.connection.readyState !== 0) {
        await mongoose.disconnect();
    }
}
export function getStorageMode() {
    return activeMode;
}
export async function findAccountByEmail(email) {
    const normalized = normalizeEmail(String(email));
    if (activeMode === 'mongodb') {
        const doc = await UserAccountModel.findOne({ 'profile.email': { $eq: normalized } }).lean();
        if (!doc)
            return null;
        return {
            profile: doc.profile,
            passwordHash: doc.passwordHash,
            learningData: doc.learningData,
        };
    }
    const db = loadLocalDb();
    return (Object.values(db.accounts).find((acc) => normalizeEmail(acc.profile.email) === normalized) ??
        null);
}
export async function findAccountById(userId) {
    const safeId = String(userId);
    if (activeMode === 'mongodb') {
        const doc = await UserAccountModel.findOne({ 'profile.id': { $eq: safeId } }).lean();
        if (!doc)
            return null;
        return {
            profile: doc.profile,
            passwordHash: doc.passwordHash,
            learningData: doc.learningData,
        };
    }
    const db = loadLocalDb();
    return db.accounts[safeId] ?? null;
}
export async function createAccountRecord(record) {
    if (activeMode === 'mongodb') {
        await UserAccountModel.create(record);
        return;
    }
    const db = loadLocalDb();
    db.accounts[record.profile.id] = record;
    saveLocalDb(db);
}
export async function updateAccountProfile(userId, profile) {
    const safeId = String(userId);
    if (activeMode === 'mongodb') {
        const res = await UserAccountModel.updateOne({ 'profile.id': { $eq: safeId } }, { $set: { profile } });
        return res.matchedCount > 0;
    }
    const db = loadLocalDb();
    const acc = db.accounts[safeId];
    if (!acc)
        return false;
    acc.profile = profile;
    saveLocalDb(db);
    return true;
}
export async function updateAccountLearningData(userId, learningData) {
    const safeId = String(userId);
    if (activeMode === 'mongodb') {
        const res = await UserAccountModel.updateOne({ 'profile.id': { $eq: safeId } }, { $set: { learningData } });
        return res.matchedCount > 0;
    }
    const db = loadLocalDb();
    const acc = db.accounts[safeId];
    if (!acc)
        return false;
    acc.learningData = learningData;
    saveLocalDb(db);
    return true;
}
