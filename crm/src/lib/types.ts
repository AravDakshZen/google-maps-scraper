export type LeadStage =
  | "scraped"
  | "qualified"
  | "outreach_sent"
  | "replied"
  | "proposal_sent"
  | "won"
  | "lost";

export type WebsiteStatus =
  | "none"
  | "social_only"
  | "broken"
  | "live"
  | "unchecked";

export type OutreachChannel = "whatsapp" | "call" | "email";

export interface LeadAuditDetails {
  httpStatus?: number;
  hasSsl?: boolean;
  mobileFriendly?: boolean;
  responseTimeMs?: number;
  pageTitle?: string;
  auditedAt?: string;
  reason?: string;
}

export interface Lead {
  _id?: string;
  placeId: string;
  cid: string;
  dedupKey: string;
  title: string;
  category: string;
  address: string;
  area: string;
  phone: string;
  normalizedPhone: string;
  isMobile: boolean;
  whatsappReady: boolean;
  website: string;
  websiteStatus: WebsiteStatus;
  auditDetails?: LeadAuditDetails;
  emails: string[];
  socialLinks: string[];
  reviewCount: number;
  reviewRating: number;
  latitude: number | null;
  longitude: number | null;
  link: string;
  openHours: string;
  thumbnail: string;
  descriptions: string;
  score: number;
  stage: LeadStage;
  dealValue: number;
  assignedTo: string;
  tags: string[];
  notes: string;
  dnd: boolean;
  lastContactedAt?: string;
  nextFollowUpAt?: string;
  sourceJobId?: string;
  sourceFile?: string;
  clientId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface OutreachLog {
  _id?: string;
  leadId: string;
  leadTitle: string;
  channel: OutreachChannel;
  direction: "outbound" | "inbound";
  status: "sent" | "delivered" | "replied" | "completed" | "no_answer" | "callback" | "gatekeeper" | "interested" | "not_interested" | "wrong_number";
  message: string;
  durationSeconds?: number;
  templateId?: string;
  sequenceId?: string;
  createdBy: string;
  createdAt: string;
}

export interface SequenceStep {
  stepNumber: number;
  dayOffset: number;
  channel: OutreachChannel;
  templateId: string;
  title: string;
  instruction: string;
}

export interface Sequence {
  _id?: string;
  name: string;
  description: string;
  active: boolean;
  steps: SequenceStep[];
  createdAt: string;
}

export interface SequenceEnrollment {
  _id?: string;
  sequenceId: string;
  sequenceName: string;
  leadId: string;
  leadTitle: string;
  leadPhone: string;
  currentStep: number;
  status: "active" | "paused" | "completed";
  nextRunAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface PitchTemplate {
  _id?: string;
  name: string;
  channel: OutreachChannel;
  subject?: string;
  body: string;
  categoryHint?: string;
  createdAt: string;
}

export interface CrmTask {
  _id?: string;
  leadId?: string;
  clientId?: string;
  title: string;
  relatedName: string;
  type: "call" | "whatsapp" | "email" | "meeting" | "renewal" | "deliverable";
  dueAt: string;
  priority: "low" | "medium" | "high";
  assignedTo: string;
  completed: boolean;
  notes?: string;
  createdAt: string;
}

export interface Activity {
  _id?: string;
  leadId?: string;
  clientId?: string;
  type: string;
  summary: string;
  actor: string;
  createdAt: string;
}

export interface ProposalItem {
  name: string;
  description: string;
  qty: number;
  unitPrice: number;
}

export interface Proposal {
  _id?: string;
  proposalNumber: string;
  leadId?: string;
  clientId?: string;
  businessName: string;
  contactPhone: string;
  contactEmail: string;
  address: string;
  items: ProposalItem[];
  gstPercent: number;
  subtotal: number;
  gstAmount: number;
  totalAmount: number;
  advancePaid: number;
  status: "draft" | "sent" | "approved" | "paid" | "rejected";
  validUntil: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface ClientMilestone {
  title: string;
  status: "pending" | "in_progress" | "done";
  dueDate?: string;
}

export interface ClientRenewal {
  _id?: string;
  type: "domain" | "hosting" | "ssl" | "amc";
  provider: string;
  itemName: string;
  expiresAt: string;
  amount: number;
  autoRemind: boolean;
}

export interface Client {
  _id?: string;
  leadId?: string;
  businessName: string;
  contactPerson: string;
  phone: string;
  email: string;
  address: string;
  category: string;
  gstin: string;
  domainName: string;
  registrar: string;
  hostingProvider: string;
  credentialNotes: string;
  projectScope: string;
  packageValue: number;
  advancePaid: number;
  balanceDue: number;
  monthlyRetainer: number;
  assignedDeveloper: string;
  accountManager: string;
  projectStatus: "onboarding" | "design" | "development" | "review" | "live" | "maintenance";
  milestones: ClientMilestone[];
  renewals: ClientRenewal[];
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface TeamMember {
  _id?: string;
  name: string;
  role: "admin" | "sales" | "caller" | "developer";
  email: string;
  phone: string;
  territory: string;
  categories: string[];
  dailyTarget: number;
  active: boolean;
  createdAt: string;
}

export interface ScrapeJobRecord {
  _id?: string;
  name: string;
  mode: "grid" | "webrunner";
  bbox: string;
  cellKm: number;
  keywords: string[];
  depth: number;
  concurrency: number;
  status: "running" | "completed" | "failed" | "stopped";
  outputFile: string;
  rowsScraped: number;
  importedCount: number;
  pid?: number;
  error?: string;
  createdAt: string;
  finishedAt?: string;
}

export interface CrmSettings {
  _id?: string;
  key: "global";
  dailyWhatsappLimit: number;
  dailyEmailLimit: number;
  dailyCallTarget: number;
  minDelaySeconds: number;
  webhookUrl: string;
  webhookEvents: string[];
  companyName: string;
  companyPhone: string;
  companyEmail: string;
  defaultGstPercent: number;
}

export interface LeadList {
  _id?: string;
  name: string;
  type: "people" | "companies";
  leadIds: string[];
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface EnrichmentJob {
  _id?: string;
  name: string;
  objectType: "Contacts" | "Companies";
  enrichmentType: "job_changes" | "missing_emails";
  waterfall: boolean;
  filters?: string;
  frequency: "Daily" | "Weekly" | "Monthly";
  recordLimit: number;
  active: boolean;
  creditsPerRun?: number;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface DataIssueReport {
  _id?: string;
  leadId: string;
  leadTitle: string;
  companyInaccurate: boolean;
  correctCompany?: string;
  jobTitleInaccurate: boolean;
  correctJobTitle?: string;
  notes?: string;
  createdBy: string;
  createdAt: string;
}
