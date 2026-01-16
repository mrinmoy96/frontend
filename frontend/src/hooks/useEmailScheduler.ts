// src/hooks/useEmailScheduler.ts
import { useState, useCallback } from 'react';
import { useEmailStore } from '@/store/emailStore';
import { ScheduleConfig } from '@/types';

export const useEmailScheduler = () => {
  const { scheduleEmails } = useEmailStore();
  const [isScheduling, setIsScheduling] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState(0);

  const steps = [
    'Uploading recipients',
    'Validating emails',
    'Creating schedule',
    'Saving to database',
    'Scheduling jobs'
  ];

  const schedule = useCallback(async (
    recipients: string[],
    subject: string,
    body: string,
    scheduleConfig: ScheduleConfig,
    templateId?: string
  ) => {
    setIsScheduling(true);
    setProgress(0);
    setCurrentStep(0);

    try {
      // Simulate progress
      const updateProgress = () => {
        setProgress(prev => {
          const newProgress = prev + 20;
          if (newProgress >= 100) {
            setIsScheduling(false);
            return 100;
          }
          return newProgress;
        });
        
        setCurrentStep(prev => {
          if (prev < steps.length - 1) {
            return prev + 1;
          }
          return prev;
        });
      };

      // Step 1: Validate recipients
      updateProgress();
      
      // Step 2: Prepare data
      const emailData = {
        recipients,
        subject,
        body,
        schedule: scheduleConfig,
        templateId
      };

      updateProgress();

      // Step 3: Schedule emails
      const campaignId = await scheduleEmails(emailData);
      
      updateProgress();

      if (!campaignId) {
        throw new Error('Failed to schedule emails');
      }

      updateProgress();
      updateProgress();

      return { success: true, campaignId };
    } catch (error: any) {
      setIsScheduling(false);
      return { success: false, error: error.message };
    }
  }, [scheduleEmails]);

  return {
    schedule,
    isScheduling,
    progress,
    currentStep,
    steps
  };
};