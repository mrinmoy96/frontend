// src/services/api/emailService.ts
import { apiClient } from './client';
import { 
  Email, 
  Campaign, 
  ScheduleConfig, 
  ApiResponse,
  UploadResponse 
} from '@/types';

export class EmailService {
  // Schedule emails
  async scheduleEmails(params: {
    recipients: string[];
    subject: string;
    body: string;
    schedule: ScheduleConfig;
    templateId?: string;
  }): Promise<ApiResponse<{ campaignId: string; jobIds: string[] }>> {
    return apiClient.post('/api/emails/schedule', params);
  }

  // Upload recipient list
  async uploadRecipients(file: File): Promise<ApiResponse<UploadResponse>> {
    return apiClient.uploadFile('/api/emails/upload', file);
  }

  // Get scheduled emails
  async getScheduledEmails(params?: {
    page?: number;
    limit?: number;
    status?: string;
    startDate?: string;
    endDate?: string;
  }): Promise<ApiResponse<{ emails: Email[]; total: number }>> {
    return apiClient.get('/api/emails/scheduled', { params });
  }

  // Get sent emails
  async getSentEmails(params?: {
    page?: number;
    limit?: number;
    campaignId?: string;
  }): Promise<ApiResponse<{ emails: Email[]; total: number }>> {
    return apiClient.get('/api/emails/sent', { params });
  }

  // Cancel scheduled email
  async cancelEmail(emailId: string): Promise<ApiResponse> {
    return apiClient.post(`/api/emails/${emailId}/cancel`);
  }

  // Retry failed email
  async retryEmail(emailId: string): Promise<ApiResponse> {
    return apiClient.post(`/api/emails/${emailId}/retry`);
  }

  // Get email analytics
  async getEmailAnalytics(emailId: string): Promise<ApiResponse<any>> {
    return apiClient.get(`/api/emails/${emailId}/analytics`);
  }

  // Campaign management
  async createCampaign(campaign: Partial<Campaign>): Promise<ApiResponse<Campaign>> {
    return apiClient.post('/api/campaigns', campaign);
  }

  async getCampaigns(params?: {
    page?: number;
    limit?: number;
    status?: string;
  }): Promise<ApiResponse<{ campaigns: Campaign[]; total: number }>> {
    return apiClient.get('/api/campaigns', { params });
  }

  async getCampaign(campaignId: string): Promise<ApiResponse<Campaign>> {
    return apiClient.get(`/api/campaigns/${campaignId}`);
  }

  async updateCampaign(campaignId: string, updates: Partial<Campaign>): Promise<ApiResponse> {
    return apiClient.put(`/api/campaigns/${campaignId}`, updates);
  }

  async pauseCampaign(campaignId: string): Promise<ApiResponse> {
    return apiClient.post(`/api/campaigns/${campaignId}/pause`);
  }

  async resumeCampaign(campaignId: string): Promise<ApiResponse> {
    return apiClient.post(`/api/campaigns/${campaignId}/resume`);
  }

  // Real-time updates via WebSocket
  subscribeToEmailUpdates(callback: (email: Email) => void): () => void {
    // Implementation for WebSocket subscription
    const ws = new WebSocket(process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:3001');
    
    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'email_update') {
        callback(data.email);
      }
    };

    return () => ws.close();
  }
}

export const emailService = new EmailService();