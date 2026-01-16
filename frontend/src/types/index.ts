// src/types/index.ts
export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  plan: 'free' | 'pro' | 'enterprise';
//   settings: UserSettings;
}

export interface Email {
  id: string;
  recipient: string;
  subject: string;
  body: string;
  scheduledTime: string;
  sentTime?: string;
  status: 'draft' | 'scheduled' | 'sending' | 'sent' | 'failed';
  opens: number;
  clicks: number;
  jobId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Campaign {
  id: string;
  name: string;
  description?: string;
  templateId?: string;
  status: 'draft' | 'scheduled' | 'active' | 'completed' | 'paused';
  emails: Email[];
  schedule: ScheduleConfig;
//   stats: CampaignStats;
  createdAt: string;
  updatedAt: string;
}

export interface ScheduleConfig {
  startTime: string;
  endTime?: string;
  delayBetween: number; // milliseconds
  hourlyLimit: number;
  timezone: string;
  daysOfWeek?: number[];
  excludeWeekends?: boolean;
}

export interface Template {
  id: string;
  name: string;
  subject: string;
  htmlContent: string;
  textContent: string;
  variables: string[];
  thumbnail?: string;
  category: string;
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AnalyticsData {
  totalSent: number;
  delivered: number;
  failed: number;
  openRate: number;
  clickRate: number;
  bounceRate: number;
  unsubscribeRate: number;
  topLocations: Array<{ country: string; count: number }>;
  hourlyData: Array<{ hour: string; count: number }>;
}

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface UploadResponse {
  filename: string;
  size: number;
  recipients: number;
  invalidEmails: string[];
}