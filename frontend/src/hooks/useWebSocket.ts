// src/hooks/useWebSocket.ts
import { useEffect, useRef } from 'react';
import { realtimeService } from '@/services/websocket/realtimeService';
import { useEmailStore } from '@/store/emailStore';

export const useWebSocket = () => {
  const { updateEmailInRealTime } = useEmailStore();
  const unsubscribeRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    // Subscribe to email updates
    unsubscribeRef.current = realtimeService.subscribe(
      'email_updates',
      (data: any) => {
        if (data.email) {
          updateEmailInRealTime(data.email);
        }
      }
    );

    // Subscribe to campaign updates
    realtimeService.subscribe('campaign_updates', (data: any) => {
      console.log('Campaign update:', data);
    });

    return () => {
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
      }
    };
  }, [updateEmailInRealTime]);

  const sendMessage = useCallback((channel: string, data: any) => {
    realtimeService.send(channel, data);
  }, []);

  return { sendMessage };
};