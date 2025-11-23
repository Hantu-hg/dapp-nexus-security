import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { SecurityAlert } from '../types/security';

export function useSecurityAlerts(walletAddress?: string) {
  const [alerts, setAlerts] = useState<SecurityAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!walletAddress) {
      setAlerts([]);
      setLoading(false);
      return;
    }

    fetchAlerts();

    const channel = supabase
      .channel('security_alerts')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'security_alerts',
          filter: `wallet_address=eq.${walletAddress}`,
        },
        () => {
          fetchAlerts();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [walletAddress]);

  const fetchAlerts = async () => {
    if (!walletAddress) return;

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('security_alerts')
        .select('*')
        .eq('wallet_address', walletAddress)
        .eq('is_dismissed', false)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setAlerts(data as SecurityAlert[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch alerts');
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (alertId: string) => {
    try {
      const { error } = await supabase
        .from('security_alerts')
        .update({ is_read: true })
        .eq('id', alertId);

      if (error) throw error;
      await fetchAlerts();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to mark alert as read');
      throw err;
    }
  };

  const dismissAlert = async (alertId: string) => {
    try {
      const { error } = await supabase
        .from('security_alerts')
        .update({ is_dismissed: true })
        .eq('id', alertId);

      if (error) throw error;
      await fetchAlerts();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to dismiss alert');
      throw err;
    }
  };

  const createAlert = async (alert: Omit<SecurityAlert, 'id' | 'created_at' | 'is_read' | 'is_dismissed'>) => {
    try {
      const { data, error } = await supabase
        .from('security_alerts')
        .insert(alert)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create alert');
      throw err;
    }
  };

  const unreadCount = alerts.filter(a => !a.is_read).length;

  return {
    alerts,
    loading,
    error,
    unreadCount,
    markAsRead,
    dismissAlert,
    createAlert,
    refetch: fetchAlerts
  };
}
