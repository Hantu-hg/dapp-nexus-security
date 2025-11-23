export interface TokenApproval {
  id: string;
  wallet_address: string;
  token_address: string;
  spender_address: string;
  token_symbol: string;
  allowance_amount: string;
  chain_id: number;
  is_unlimited: boolean;
  expires_at?: string;
  is_revoked: boolean;
  last_checked: string;
  created_at: string;
}

export interface TransactionHistory {
  id: string;
  wallet_address: string;
  transaction_hash: string;
  transaction_type: string;
  from_address: string;
  to_address: string;
  value: string;
  gas_used?: string;
  gas_price?: string;
  chain_id: number;
  status: string;
  risk_level: 'low' | 'medium' | 'high';
  is_flagged: boolean;
  block_number?: number;
  timestamp: string;
  created_at: string;
}

export interface ScamReport {
  id: string;
  reporter_wallet: string;
  reported_address: string;
  report_type: 'phishing' | 'honeypot' | 'rugpull' | 'scam';
  description: string;
  chain_id: number;
  severity: 'low' | 'medium' | 'high' | 'critical';
  is_verified: boolean;
  verified_by?: string;
  votes_up: number;
  votes_down: number;
  created_at: string;
}

export interface SecurityAlert {
  id: string;
  wallet_address: string;
  alert_type: string;
  alert_level: 'info' | 'warning' | 'danger';
  title: string;
  message: string;
  related_transaction?: string;
  is_read: boolean;
  is_dismissed: boolean;
  created_at: string;
}

export interface SecurityPreferences {
  id: string;
  wallet_address: string;
  enable_transaction_simulation: boolean;
  enable_phishing_protection: boolean;
  enable_approval_monitoring: boolean;
  auto_revoke_expired_approvals: boolean;
  spending_limit_enabled: boolean;
  spending_limit_amount?: string;
  spending_limit_period?: string;
  whitelist_addresses: string[];
  notification_preferences: Record<string, boolean>;
  privacy_mode: boolean;
  updated_at: string;
  created_at: string;
}

export interface ContractSecurityInfo {
  id: string;
  contract_address: string;
  chain_id: number;
  is_verified: boolean;
  is_honeypot: boolean;
  audit_status?: string;
  audit_reports?: any;
  risk_score: number;
  deployment_date?: string;
  transaction_count: number;
  last_updated: string;
  created_at: string;
}

export interface MultisigWallet {
  id: string;
  wallet_address: string;
  name: string;
  chain_id: number;
  threshold: number;
  owner_addresses: string[];
  created_by: string;
  created_at: string;
}

export interface MultisigTransaction {
  id: string;
  multisig_wallet_id: string;
  transaction_hash?: string;
  to_address: string;
  value: string;
  data?: string;
  operation: number;
  safe_tx_hash: string;
  status: 'pending' | 'executed' | 'rejected';
  confirmations_required: number;
  confirmations_count: number;
  created_by: string;
  executed_at?: string;
  created_at: string;
}
