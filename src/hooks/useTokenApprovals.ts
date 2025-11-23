import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { TokenApproval } from '../types/security';

export function useTokenApprovals(walletAddress?: string) {
  const [approvals, setApprovals] = useState<TokenApproval[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!walletAddress) {
      setApprovals([]);
      setLoading(false);
      return;
    }

    fetchApprovals();
  }, [walletAddress]);

  const fetchApprovals = async () => {
    if (!walletAddress) return;

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('token_approvals')
        .select('*')
        .eq('wallet_address', walletAddress)
        .eq('is_revoked', false)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setApprovals(data as TokenApproval[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch approvals');
    } finally {
      setLoading(false);
    }
  };

  const revokeApproval = async (approvalId: string) => {
    try {
      const { error } = await supabase
        .from('token_approvals')
        .update({ is_revoked: true })
        .eq('id', approvalId);

      if (error) throw error;
      await fetchApprovals();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to revoke approval');
      throw err;
    }
  };

  const addApproval = async (approval: Omit<TokenApproval, 'id' | 'created_at' | 'last_checked'>) => {
    try {
      const { data, error } = await supabase
        .from('token_approvals')
        .insert(approval)
        .select()
        .single();

      if (error) throw error;
      await fetchApprovals();
      return data;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add approval');
      throw err;
    }
  };

  return { approvals, loading, error, revokeApproval, addApproval, refetch: fetchApprovals };
}
