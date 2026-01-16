// src/store/emailStore.ts
import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { Email, Campaign, ScheduleConfig } from '@/types';
import { emailService } from '@/services/api/emailService';

interface EmailState {
  // State
  emails: Email[];
  campaigns: Campaign[];
  selectedEmail: Email | null;
  selectedCampaign: Campaign | null;
  isLoading: boolean;
  error: string | null;
  
  // Filters
  filters: {
    status: string;
    startDate: string | null;
    endDate: string | null;
    search: string;
  };
  
  // Pagination
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  
  // Actions
  setEmails: (emails: Email[]) => void;
  setCampaigns: (campaigns: Campaign[]) => void;
  setSelectedEmail: (email: Email | null) => void;
  setSelectedCampaign: (campaign: Campaign | null) => void;
  setFilters: (filters: Partial<EmailState['filters']>) => void;
  setPagination: (pagination: Partial<EmailState['pagination']>) => void;
  
  // Async Actions
  fetchEmails: (params?: any) => Promise<void>;
  fetchCampaigns: (params?: any) => Promise<void>;
  scheduleEmails: (params: any) => Promise<string | null>;
  cancelEmail: (emailId: string) => Promise<void>;
  retryEmail: (emailId: string) => Promise<void>;
  
  // Real-time updates
  updateEmailInRealTime: (updatedEmail: Email) => void;
}

export const useEmailStore = create<EmailState>()(
  devtools(
    persist(
      (set, get) => ({
        emails: [],
        campaigns: [],
        selectedEmail: null,
        selectedCampaign: null,
        isLoading: false,
        error: null,
        
        filters: {
          status: 'all',
          startDate: null,
          endDate: null,
          search: '',
        },
        
        pagination: {
          page: 1,
          limit: 20,
          total: 0,
          totalPages: 0,
        },
        
        setEmails: (emails) => set({ emails }),
        
        setCampaigns: (campaigns) => set({ campaigns }),
        
        setSelectedEmail: (email) => set({ selectedEmail: email }),
        
        setSelectedCampaign: (campaign) => set({ selectedCampaign: campaign }),
        
        setFilters: (newFilters) => 
          set(state => ({ 
            filters: { ...state.filters, ...newFilters },
            pagination: { ...state.pagination, page: 1 }
          })),
        
        setPagination: (newPagination) =>
          set(state => ({ 
            pagination: { ...state.pagination, ...newPagination }
          })),
        
        fetchEmails: async (params = {}) => {
          set({ isLoading: true, error: null });
          
          try {
            const { filters, pagination } = get();
            const response = await emailService.getScheduledEmails({
              ...params,
              ...filters,
              page: pagination.page,
              limit: pagination.limit,
            });
            
            if (response.success) {
              set({ 
                emails: response.data?.emails || [],
                pagination: {
                  ...pagination,
                  total: response.data?.total || 0,
                  totalPages: Math.ceil((response.data?.total || 0) / pagination.limit)
                }
              });
            } else {
              set({ error: response.error || 'Failed to fetch emails' });
            }
          } catch (error: any) {
            set({ error: error.message });
          } finally {
            set({ isLoading: false });
          }
        },
        
        fetchCampaigns: async (params = {}) => {
          set({ isLoading: true, error: null });
          
          try {
            const { pagination } = get();
            const response = await emailService.getCampaigns({
              ...params,
              page: pagination.page,
              limit: pagination.limit,
            });
            
            if (response.success) {
              set({ 
                campaigns: response.data?.campaigns || [],
                pagination: {
                  ...pagination,
                  total: response.data?.total || 0,
                  totalPages: Math.ceil((response.data?.total || 0) / pagination.limit)
                }
              });
            } else {
              set({ error: response.error || 'Failed to fetch campaigns' });
            }
          } catch (error: any) {
            set({ error: error.message });
          } finally {
            set({ isLoading: false });
          }
        },
        
        scheduleEmails: async (params) => {
          set({ isLoading: true, error: null });
          
          try {
            const response = await emailService.scheduleEmails(params);
            
            if (response.success) {
              // Refresh emails list
              get().fetchEmails();
              return response.data?.campaignId || null;
            } else {
              set({ error: response.error || 'Failed to schedule emails' });
              return null;
            }
          } catch (error: any) {
            set({ error: error.message });
            return null;
          } finally {
            set({ isLoading: false });
          }
        },
        
        cancelEmail: async (emailId: string) => {
          set({ isLoading: true, error: null });
          
          try {
            const response = await emailService.cancelEmail(emailId);
            
            if (response.success) {
              // Update local state
              set(state => ({
                emails: state.emails.map(email =>
                  email.id === emailId 
                    ? { ...email, status: 'cancelled' }
                    : email
                )
              }));
            } else {
              set({ error: response.error || 'Failed to cancel email' });
            }
          } catch (error: any) {
            set({ error: error.message });
          } finally {
            set({ isLoading: false });
          }
        },
        
        retryEmail: async (emailId: string) => {
          set({ isLoading: true, error: null });
          
          try {
            const response = await emailService.retryEmail(emailId);
            
            if (response.success) {
              // Update local state
              set(state => ({
                emails: state.emails.map(email =>
                  email.id === emailId 
                    ? { ...email, status: 'scheduled' }
                    : email
                )
              }));
            } else {
              set({ error: response.error || 'Failed to retry email' });
            }
          } catch (error: any) {
            set({ error: error.message });
          } finally {
            set({ isLoading: false });
          }
        },
        
        updateEmailInRealTime: (updatedEmail: Email) => {
          set(state => ({
            emails: state.emails.map(email =>
              email.id === updatedEmail.id ? updatedEmail : email
            )
          }));
        },
      }),
      {
        name: 'email-store',
        partialize: (state) => ({
          filters: state.filters,
          pagination: state.pagination,
        }),
      }
    )
  )
);