import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { SecurityPreferences } from '../types/security';

export function useSecurityPreferences(walletAddress?: string) {
  const [preferences, setPreferences] = useState<SecurityPreferences | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!walletAddress) {
      setPreferences(null);
      setLoading(false);
      return;
    }

    fetchPreferences();
  }, [walletAddress]);

  const fetchPreferences = async () => {
    if (!walletAddress) return;

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('security_preferences')
        .select('*')
        .eq('wallet_address', walletAddress)
        .maybeSingle();

      if (error) throw error;

      if (!data) {
        const defaultPrefs = await createDefaultPreferences();
        setPreferences(defaultPrefs);
      } else {
        setPreferences(data as SecurityPreferences);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch preferences');
    } finally {
      setLoading(false);
    }
  };

  const createDefaultPreferences = async (): Promise<SecurityPreferences> => {
    const defaultPrefs = {
      wallet_address: walletAddress!,
      enable_transaction_simulation: true,
      enable_phishing_protection: true,
      enable_approval_monitoring: true,
      auto_revoke_expired_approvals: false,
      spending_limit_enabled: false,
      whitelist_addresses: [],
      notification_preferences: {},
      privacy_mode: false,
    };

    const { data, error } = await supabase
      .from('security_preferences')
      .insert(defaultPrefs)
      .select()
      .single();

    if (error) throw error;
    return data as SecurityPreferences;
  };

  const updatePreferences = async (updates: Partial<SecurityPreferences>) => {
    if (!walletAddress) return;

    try {
      const { data, error } = await supabase
        .from('security_preferences')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('wallet_address', walletAddress)
        .select()
        .single();

      if (error) throw error;
      setPreferences(data as SecurityPreferences);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update preferences');
      throw err;
    }
  };

  return { preferences, loading, error, updatePreferences, refetch: fetchPreferences };
}
