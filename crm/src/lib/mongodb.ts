import { Db, MongoClient } from "mongodb";
import {
  CrmSettings,
  PitchTemplate,
  Sequence,
  TeamMember,
} from "./types";

const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://localhost:27017/nizhal_crm";
const MONGODB_DB = process.env.MONGODB_DB || "nizhal_crm";

declare global {
  // eslint-disable-next-line no-var
  var _mongoClientPromise: Promise<MongoClient> | undefined;
  // eslint-disable-next-line no-var
  var _crmInitialized: boolean | undefined;
}

function getClientPromise(): Promise<MongoClient> {
  if (!globalThis._mongoClientPromise) {
    const client = new MongoClient(MONGODB_URI);
    globalThis._mongoClientPromise = client.connect();
  }
  return globalThis._mongoClientPromise;
}

export async function getDb(): Promise<Db> {
  const client = await getClientPromise();
  const db = client.db(MONGODB_DB);

  if (!globalThis._crmInitialized) {
    globalThis._crmInitialized = true;
    await ensureIndexesAndDefaults(db).catch((err) => {
      globalThis._crmInitialized = false;
      console.error("MongoDB init error:", err);
    });
  }

  return db;
}

async function ensureIndexesAndDefaults(db: Db): Promise<void> {
  const leads = db.collection("leads");
  await leads.createIndex({ dedupKey: 1 }, { unique: true });
  await leads.createIndex({ placeId: 1 });
  await leads.createIndex({ stage: 1, score: -1 });
  await leads.createIndex({ websiteStatus: 1, isMobile: 1 });
  await leads.createIndex({ category: 1 });
  await leads.createIndex({ assignedTo: 1 });
  await leads.createIndex({ title: "text", address: "text", category: "text" });

  await db.collection("outreach_logs").createIndex({ leadId: 1, createdAt: -1 });
  await db.collection("outreach_logs").createIndex({ createdAt: -1 });
  await db.collection("tasks").createIndex({ completed: 1, dueAt: 1 });
  await db.collection("activities").createIndex({ leadId: 1, createdAt: -1 });
  await db.collection("proposals").createIndex({ createdAt: -1 });
  await db.collection("clients").createIndex({ createdAt: -1 });
  await db.collection("sequence_enrollments").createIndex({ status: 1, nextRunAt: 1 });

  const now = new Date().toISOString();

  // Default global settings
  const settingsCol = db.collection<CrmSettings>("settings");
  const existingSettings = await settingsCol.findOne({ key: "global" });
  if (!existingSettings) {
    await settingsCol.insertOne({
      key: "global",
      dailyWhatsappLimit: 60,
      dailyEmailLimit: 100,
      dailyCallTarget: 40,
      minDelaySeconds: 20,
      webhookUrl: "",
      webhookEvents: ["lead.won", "lead.replied", "proposal.approved", "renewal.due"],
      companyName: "Nizhal Web Studio",
      companyPhone: "+91 98400 00000",
      companyEmail: "hello@nizhalstudio.in",
      defaultGstPercent: 18,
    });
  }

  // Default pitch templates
  const templatesCol = db.collection<PitchTemplate>("templates");
  if ((await templatesCol.countDocuments()) === 0) {
    await templatesCol.insertMany([
      {
        name: "No-Website WhatsApp Intro (Industrial/B2B)",
        channel: "whatsapp",
        categoryHint: "Manufacturer",
        body: "Hi {{business_name}} team! I noticed your {{category}} listing in {{area}} ({{rating}}★, {{review_count}} reviews) on Google Maps doesn't have a website yet. Many industrial buyers search online for quotes before calling.\n\nI built a quick sample website preview for {{business_name}} here: {{demo_url}}\n\nWould you like to look at launching a clean business website + Google Maps optimization this week?",
        createdAt: now,
      },
      {
        name: "Follow-up Nudge (WhatsApp)",
        channel: "whatsapp",
        categoryHint: "All",
        body: "Hi {{business_name}}, just checking in! Did you get a chance to view the sample website preview I made for your business in {{area}}? Happy to customize it with your product photos & GST details: {{demo_url}}",
        createdAt: now,
      },
      {
        name: "Cold Call Script (No Website)",
        channel: "call",
        categoryHint: "All",
        body: "1. Greet: 'Hello, am I speaking with the owner/manager of {{business_name}} in {{area}}?'\n2. Hook: 'I saw your business on Google Maps with {{review_count}} reviews, and noticed there's no website link attached yet.'\n3. Value: 'We help Ambattur businesses launch a fast mobile website + inquiry form in 5 days so B2B buyers can view your catalog & request quotes.'\n4. Ask: 'Can I WhatsApp you a free 1-page sample demo I already prepared for {{business_name}}?'",
        createdAt: now,
      },
      {
        name: "Website Upgrade Email Pitch",
        channel: "email",
        subject: "Sample website preview for {{business_name}} ({{area}})",
        categoryHint: "All",
        body: "Hello {{business_name}} Team,\n\nI came across your {{category}} listing in {{area}} on Google Maps. Since you already have {{review_count}} customer reviews ({{rating}}★), adding a dedicated website linked directly on your Google profile can capture high-intent buyers searching in Chennai.\n\nI put together a quick live preview tailored for {{business_name}}:\n{{demo_url}}\n\nReply here or ping us on WhatsApp if you'd like to customize and publish it.\n\nBest regards,\nNizhal Web Studio",
        createdAt: now,
      },
    ]);
  }

  // Default outreach sequence
  const seqCol = db.collection<Sequence>("sequences");
  if ((await seqCol.countDocuments()) === 0) {
    await seqCol.insertOne({
      name: "Ambattur No-Website 7-Day Blitz",
      description: "Multi-channel WhatsApp + Call + Demo Link sequence for businesses without a website.",
      active: true,
      steps: [
        {
          stepNumber: 1,
          dayOffset: 0,
          channel: "whatsapp",
          templateId: "",
          title: "Send WhatsApp Intro + Demo Link",
          instruction: "Send personalized WhatsApp pitch with the auto-generated demo preview link.",
        },
        {
          stepNumber: 2,
          dayOffset: 2,
          channel: "call",
          templateId: "",
          title: "Discovery Follow-up Call",
          instruction: "Call mobile number, ask if they saw the WhatsApp demo, book 10-min call.",
        },
        {
          stepNumber: 3,
          dayOffset: 5,
          channel: "whatsapp",
          templateId: "",
          title: "Value & Offer Nudge",
          instruction: "Send follow-up message highlighting 5-day launch & starter package.",
        },
        {
          stepNumber: 4,
          dayOffset: 7,
          channel: "email",
          templateId: "",
          title: "Final Check-in",
          instruction: "Send final polite check-in or mark Cold/Lost if unresponsive.",
        },
      ],
      createdAt: now,
    });
  }

  // Default team members
  const teamCol = db.collection<TeamMember>("team_members");
  if ((await teamCol.countDocuments()) === 0) {
    await teamCol.insertMany([
      {
        name: "Aravind (Admin)",
        role: "admin",
        email: "arav@nizhalstudio.in",
        phone: "+91 98400 00001",
        territory: "Ambattur Industrial Estate - All",
        categories: ["Manufacturer", "Engineering", "Industrial"],
        dailyTarget: 25,
        active: true,
        createdAt: now,
      },
      {
        name: "Sales Rep 1",
        role: "caller",
        email: "sales1@nizhalstudio.in",
        phone: "+91 98400 00002",
        territory: "Ambattur - Retail & Clinics",
        categories: ["Restaurant", "Clinic", "Pharmacy", "Hardware store"],
        dailyTarget: 40,
        active: true,
        createdAt: now,
      },
      {
        name: "Web Dev 1",
        role: "developer",
        email: "dev1@nizhalstudio.in",
        phone: "+91 98400 00003",
        territory: "Delivery & Renewals",
        categories: ["All"],
        dailyTarget: 5,
        active: true,
        createdAt: now,
      },
    ]);
  }
}
