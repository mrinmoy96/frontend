// src/components/features/email/EmailScheduler.tsx
import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { EmailService } from '@/services/api/emailService';
import { useEmailScheduler } from '@/hooks/useEmailScheduler';
import { ScheduleConfigForm } from './ScheduleConfigForm';
import { EmailComposer } from './EmailComposer';
import { RecipientUploader } from './RecipientUploader';
import { PreviewPanel } from './PreviewPanel';
import { ProgressStepper } from '../common/ProgressStepper';
import styles from './EmailScheduler.module.css';

const emailSchema = z.object({
  recipients: z.array(z.string().email()).min(1, 'At least one recipient is required'),
  subject: z.string().min(1, 'Subject is required').max(200),
  body: z.string().min(1, 'Body is required'),
  schedule: z.object({
    startTime: z.string().refine(val => new Date(val) > new Date(), {
      message: 'Start time must be in the future',
    }),
    delayBetween: z.number().min(1000).max(3600000),
    hourlyLimit: z.number().min(1).max(1000),
    timezone: z.string(),
  }),
});

type EmailFormData = z.infer<typeof emailSchema>;

export const EmailScheduler: React.FC = () => {
  const [step, setStep] = useState<'compose' | 'schedule' | 'review'>('compose');
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [recipients, setRecipients] = useState<string[]>([]);
  const [isValidating, setIsValidating] = useState(false);
  const [validationResults, setValidationResults] = useState<{
    valid: string[];
    invalid: string[];
    duplicates: string[];
  }>({ valid: [], invalid: [], duplicates: [] });

  const { schedule, isScheduling, progress, currentStep, steps } = useEmailScheduler();

  const { register, handleSubmit, formState: { errors }, watch, setValue } = useForm<EmailFormData>({
    resolver: zodResolver(emailSchema),
    defaultValues: {
      schedule: {
        startTime: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString().slice(0, 16),
        delayBetween: 5000,
        hourlyLimit: 200,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      },
    },
  });

  const formData = watch();

  // Handle file upload
  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    setUploadedFile(file);
    setIsValidating(true);

    try {
      const response = await EmailService.uploadRecipients(file);
      
      if (response.success) {
        setRecipients(response.data.recipients || []);
        setValidationResults({
          valid: response.data.recipients || [],
          invalid: response.data.invalidEmails || [],
          duplicates: [],
        });
        setValue('recipients', response.data.recipients || []);
      }
    } catch (error) {
      console.error('Upload failed:', error);
    } finally {
      setIsValidating(false);
    }
  }, [setValue]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/csv': ['.csv'],
      'text/plain': ['.txt'],
      'application/vnd.ms-excel': ['.xls'],
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
    },
    maxFiles: 1,
    maxSize: 5242880, // 5MB
  });

  const onSubmit = async (data: EmailFormData) => {
    const result = await schedule(
      data.recipients,
      data.subject,
      data.body,
      data.schedule
    );

    if (result.success) {
      // Show success message
      alert('Emails scheduled successfully!');
      
      // Reset form
      setStep('compose');
      setRecipients([]);
      setUploadedFile(null);
    } else {
      alert(`Failed to schedule emails: ${result.error}`);
    }
  };

  const calculateTimeline = () => {
    if (!formData.schedule?.startTime || !recipients.length) return null;

    const start = new Date(formData.schedule.startTime);
    const totalTime = (recipients.length - 1) * formData.schedule.delayBetween;
    const end = new Date(start.getTime() + totalTime);
    const emailsPerHour = Math.floor(3600000 / formData.schedule.delayBetween);

    return {
      start,
      end,
      totalTime,
      emailsPerHour,
      willFinishToday: end.getDate() === start.getDate(),
    };
  };

  const timeline = calculateTimeline();

  return (
    <div className={styles.emailScheduler}>
      <div className={styles.header}>
        <h1>Schedule Email Campaign</h1>
        <p>Send personalized emails to multiple recipients with custom scheduling</p>
      </div>

      {isScheduling && (
        <div className={styles.progressOverlay}>
          <ProgressStepper
            steps={steps}
            currentStep={currentStep}
            progress={progress}
          />
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className={styles.form}>
        {/* Step Navigation */}
        <div className={styles.stepNavigation}>
          <button
            type="button"
            className={`${styles.step}Button ${step === 'compose' ? styles.active : ''}`}
			onClick={() => setStep('compose')}
		  >Compose Email</button>
	