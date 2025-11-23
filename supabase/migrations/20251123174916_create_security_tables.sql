/*
  # Security and Safety Features Database Schema

  ## Overview
  This migration creates the database schema for dApp Nexus security features including:
  - User wallet tracking and activity monitoring
  - Token approval management
  - Transaction history and audit trails
  - Phishing/scam reporting system
  - Security alerts and notifications
  - Multi-signature wallet management
  - Security preferences and settings

  ## New Tables

  ### `user_wallets`
  - `id` (uuid, primary key)
  - `user_id` (uuid, references auth.users)
  - `wallet_address` (text, unique)
  - `wallet_type` (text) - metamask, walletconnect, hardware, etc.
  - `ens_name` (text, nullable)
  - `is_primary` (boolean)
  - `last_activity` (timestamptz)
  - `created_at` (timestamptz)

  ### `token_approvals`
  - `id` (uuid, primary key)
  - `wallet_address` (text)
  - `token_address` (text)
  - `spender_address` (text)
  - `token_symbol` (text)
  - `allowance_amount` (text)
  - `chain_id` (integer)
  - `is_unlimited` (boolean)
  - `expires_at` (timestamptz, nullable)
  - `is_revoked` (boolean)
  - `last_checked` (timestamptz)
  - `created_at` (timestamptz)

  ### `transaction_history`
  - `id` (uuid, primary key)
  - `wallet_address` (text)
  - `transaction_hash` (text, unique)
  - `transaction_type` (text)
  - `from_address` (text)
  - `to_address` (text)
  - `value` (text)
  - `gas_used` (text)
  - `gas_price` (text)
  - `chain_id` (integer)
  - `status` (text)
  - `risk_level` (text) - low, medium, high
  - `is_flagged` (boolean)
  - `block_number` (bigint)
  - `timestamp` (timestamptz)
  - `created_at` (timestamptz)

  ### `scam_reports`
  - `id` (uuid, primary key)
  - `reporter_wallet` (text)
  - `reported_address` (text)
  - `report_type` (text) - phishing, honeypot, rugpull, scam
  - `description` (text)
  - `chain_id` (integer)
  - `severity` (text) - low, medium, high, critical
  - `is_verified` (boolean)
  - `verified_by` (uuid, nullable)
  - `votes_up` (integer)
  - `votes_down` (integer)
  - `created_at` (timestamptz)

  ### `security_alerts`
  - `id` (uuid, primary key)
  - `wallet_address` (text)
  - `alert_type` (text) - suspicious_approval, large_transfer, contract_interaction, etc.
  - `alert_level` (text) - info, warning, danger
  - `title` (text)
  - `message` (text)
  - `related_transaction` (text, nullable)
  - `is_read` (boolean)
  - `is_dismissed` (boolean)
  - `created_at` (timestamptz)

  ### `multisig_wallets`
  - `id` (uuid, primary key)
  - `wallet_address` (text, unique)
  - `name` (text)
  - `chain_id` (integer)
  - `threshold` (integer)
  - `owner_addresses` (jsonb)
  - `created_by` (text)
  - `created_at` (timestamptz)

  ### `multisig_transactions`
  - `id` (uuid, primary key)
  - `multisig_wallet_id` (uuid, references multisig_wallets)
  - `transaction_hash` (text, nullable)
  - `to_address` (text)
  - `value` (text)
  - `data` (text)
  - `operation` (integer)
  - `safe_tx_hash` (text)
  - `status` (text) - pending, executed, rejected
  - `confirmations_required` (integer)
  - `confirmations_count` (integer)
  - `created_by` (text)
  - `executed_at` (timestamptz, nullable)
  - `created_at` (timestamptz)

  ### `multisig_confirmations`
  - `id` (uuid, primary key)
  - `multisig_transaction_id` (uuid, references multisig_transactions)
  - `signer_address` (text)
  - `signature` (text)
  - `signed_at` (timestamptz)

  ### `security_preferences`
  - `id` (uuid, primary key)
  - `wallet_address` (text, unique)
  - `enable_transaction_simulation` (boolean)
  - `enable_phishing_protection` (boolean)
  - `enable_approval_monitoring` (boolean)
  - `auto_revoke_expired_approvals` (boolean)
  - `spending_limit_enabled` (boolean)
  - `spending_limit_amount` (text, nullable)
  - `spending_limit_period` (text, nullable)
  - `whitelist_addresses` (jsonb)
  - `notification_preferences` (jsonb)
  - `privacy_mode` (boolean)
  - `updated_at` (timestamptz)
  - `created_at` (timestamptz)

  ### `contract_security_cache`
  - `id` (uuid, primary key)
  - `contract_address` (text)
  - `chain_id` (integer)
  - `is_verified` (boolean)
  - `is_honeypot` (boolean)
  - `audit_status` (text, nullable)
  - `audit_reports` (jsonb, nullable)
  - `risk_score` (integer)
  - `deployment_date` (timestamptz, nullable)
  - `transaction_count` (bigint)
  - `last_updated` (timestamptz)
  - `created_at` (timestamptz)

  ## Security
  - Enable RLS on all tables
  - Add policies for authenticated users to manage their own data
  - Add policies for reading public scam reports
  - Add policies for multisig wallet operations
*/

-- Create user_wallets table
CREATE TABLE IF NOT EXISTS user_wallets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  wallet_address text NOT NULL,
  wallet_type text NOT NULL,
  ens_name text,
  is_primary boolean DEFAULT false,
  last_activity timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now(),
  UNIQUE(wallet_address)
);

-- Create token_approvals table
CREATE TABLE IF NOT EXISTS token_approvals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_address text NOT NULL,
  token_address text NOT NULL,
  spender_address text NOT NULL,
  token_symbol text,
  allowance_amount text NOT NULL,
  chain_id integer NOT NULL,
  is_unlimited boolean DEFAULT false,
  expires_at timestamptz,
  is_revoked boolean DEFAULT false,
  last_checked timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

-- Create transaction_history table
CREATE TABLE IF NOT EXISTS transaction_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_address text NOT NULL,
  transaction_hash text NOT NULL UNIQUE,
  transaction_type text NOT NULL,
  from_address text NOT NULL,
  to_address text NOT NULL,
  value text NOT NULL,
  gas_used text,
  gas_price text,
  chain_id integer NOT NULL,
  status text NOT NULL,
  risk_level text DEFAULT 'low',
  is_flagged boolean DEFAULT false,
  block_number bigint,
  timestamp timestamptz NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create scam_reports table
CREATE TABLE IF NOT EXISTS scam_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_wallet text NOT NULL,
  reported_address text NOT NULL,
  report_type text NOT NULL,
  description text NOT NULL,
  chain_id integer NOT NULL,
  severity text DEFAULT 'medium',
  is_verified boolean DEFAULT false,
  verified_by uuid,
  votes_up integer DEFAULT 0,
  votes_down integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Create security_alerts table
CREATE TABLE IF NOT EXISTS security_alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_address text NOT NULL,
  alert_type text NOT NULL,
  alert_level text NOT NULL,
  title text NOT NULL,
  message text NOT NULL,
  related_transaction text,
  is_read boolean DEFAULT false,
  is_dismissed boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Create multisig_wallets table
CREATE TABLE IF NOT EXISTS multisig_wallets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_address text NOT NULL UNIQUE,
  name text NOT NULL,
  chain_id integer NOT NULL,
  threshold integer NOT NULL,
  owner_addresses jsonb NOT NULL,
  created_by text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create multisig_transactions table
CREATE TABLE IF NOT EXISTS multisig_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  multisig_wallet_id uuid REFERENCES multisig_wallets(id) ON DELETE CASCADE,
  transaction_hash text,
  to_address text NOT NULL,
  value text NOT NULL,
  data text,
  operation integer DEFAULT 0,
  safe_tx_hash text NOT NULL,
  status text DEFAULT 'pending',
  confirmations_required integer NOT NULL,
  confirmations_count integer DEFAULT 0,
  created_by text NOT NULL,
  executed_at timestamptz,
  created_at timestamptz DEFAULT now()
);

-- Create multisig_confirmations table
CREATE TABLE IF NOT EXISTS multisig_confirmations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  multisig_transaction_id uuid REFERENCES multisig_transactions(id) ON DELETE CASCADE,
  signer_address text NOT NULL,
  signature text NOT NULL,
  signed_at timestamptz DEFAULT now(),
  UNIQUE(multisig_transaction_id, signer_address)
);

-- Create security_preferences table
CREATE TABLE IF NOT EXISTS security_preferences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_address text NOT NULL UNIQUE,
  enable_transaction_simulation boolean DEFAULT true,
  enable_phishing_protection boolean DEFAULT true,
  enable_approval_monitoring boolean DEFAULT true,
  auto_revoke_expired_approvals boolean DEFAULT false,
  spending_limit_enabled boolean DEFAULT false,
  spending_limit_amount text,
  spending_limit_period text,
  whitelist_addresses jsonb DEFAULT '[]'::jsonb,
  notification_preferences jsonb DEFAULT '{}'::jsonb,
  privacy_mode boolean DEFAULT false,
  updated_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

-- Create contract_security_cache table
CREATE TABLE IF NOT EXISTS contract_security_cache (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  contract_address text NOT NULL,
  chain_id integer NOT NULL,
  is_verified boolean DEFAULT false,
  is_honeypot boolean DEFAULT false,
  audit_status text,
  audit_reports jsonb,
  risk_score integer DEFAULT 50,
  deployment_date timestamptz,
  transaction_count bigint DEFAULT 0,
  last_updated timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now(),
  UNIQUE(contract_address, chain_id)
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_user_wallets_user_id ON user_wallets(user_id);
CREATE INDEX IF NOT EXISTS idx_user_wallets_wallet_address ON user_wallets(wallet_address);
CREATE INDEX IF NOT EXISTS idx_token_approvals_wallet ON token_approvals(wallet_address);
CREATE INDEX IF NOT EXISTS idx_token_approvals_spender ON token_approvals(spender_address);
CREATE INDEX IF NOT EXISTS idx_transaction_history_wallet ON transaction_history(wallet_address);
CREATE INDEX IF NOT EXISTS idx_transaction_history_hash ON transaction_history(transaction_hash);
CREATE INDEX IF NOT EXISTS idx_scam_reports_address ON scam_reports(reported_address);
CREATE INDEX IF NOT EXISTS idx_security_alerts_wallet ON security_alerts(wallet_address);
CREATE INDEX IF NOT EXISTS idx_multisig_transactions_wallet ON multisig_transactions(multisig_wallet_id);
CREATE INDEX IF NOT EXISTS idx_contract_security_address ON contract_security_cache(contract_address, chain_id);

-- Enable Row Level Security
ALTER TABLE user_wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE token_approvals ENABLE ROW LEVEL SECURITY;
ALTER TABLE transaction_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE scam_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE security_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE multisig_wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE multisig_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE multisig_confirmations ENABLE ROW LEVEL SECURITY;
ALTER TABLE security_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE contract_security_cache ENABLE ROW LEVEL SECURITY;

-- RLS Policies for user_wallets
CREATE POLICY "Users can view their own wallets"
  ON user_wallets FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own wallets"
  ON user_wallets FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own wallets"
  ON user_wallets FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own wallets"
  ON user_wallets FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- RLS Policies for token_approvals (public read for wallet owners)
CREATE POLICY "Anyone can view token approvals"
  ON token_approvals FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can insert token approvals"
  ON token_approvals FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Users can update token approvals"
  ON token_approvals FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- RLS Policies for transaction_history
CREATE POLICY "Users can view transaction history"
  ON transaction_history FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can insert transaction history"
  ON transaction_history FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- RLS Policies for scam_reports (public read)
CREATE POLICY "Anyone can view scam reports"
  ON scam_reports FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can create scam reports"
  ON scam_reports FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Users can update their own scam reports"
  ON scam_reports FOR UPDATE
  TO authenticated
  USING (reporter_wallet = (SELECT wallet_address FROM user_wallets WHERE user_id = auth.uid() LIMIT 1))
  WITH CHECK (reporter_wallet = (SELECT wallet_address FROM user_wallets WHERE user_id = auth.uid() LIMIT 1));

-- RLS Policies for security_alerts
CREATE POLICY "Users can view alerts for their wallets"
  ON security_alerts FOR SELECT
  TO authenticated
  USING (wallet_address IN (SELECT wallet_address FROM user_wallets WHERE user_id = auth.uid()));

CREATE POLICY "System can insert security alerts"
  ON security_alerts FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Users can update alerts for their wallets"
  ON security_alerts FOR UPDATE
  TO authenticated
  USING (wallet_address IN (SELECT wallet_address FROM user_wallets WHERE user_id = auth.uid()))
  WITH CHECK (wallet_address IN (SELECT wallet_address FROM user_wallets WHERE user_id = auth.uid()));

-- RLS Policies for multisig_wallets
CREATE POLICY "Users can view multisig wallets they own"
  ON multisig_wallets FOR SELECT
  TO authenticated
  USING (
    created_by IN (SELECT wallet_address FROM user_wallets WHERE user_id = auth.uid())
    OR owner_addresses ?| ARRAY(SELECT wallet_address FROM user_wallets WHERE user_id = auth.uid())::text[]
  );

CREATE POLICY "Users can create multisig wallets"
  ON multisig_wallets FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- RLS Policies for multisig_transactions
CREATE POLICY "Multisig owners can view transactions"
  ON multisig_transactions FOR SELECT
  TO authenticated
  USING (
    multisig_wallet_id IN (
      SELECT id FROM multisig_wallets WHERE
        created_by IN (SELECT wallet_address FROM user_wallets WHERE user_id = auth.uid())
        OR owner_addresses ?| ARRAY(SELECT wallet_address FROM user_wallets WHERE user_id = auth.uid())::text[]
    )
  );

CREATE POLICY "Multisig owners can create transactions"
  ON multisig_transactions FOR INSERT
  TO authenticated
  WITH CHECK (
    multisig_wallet_id IN (
      SELECT id FROM multisig_wallets WHERE
        created_by IN (SELECT wallet_address FROM user_wallets WHERE user_id = auth.uid())
        OR owner_addresses ?| ARRAY(SELECT wallet_address FROM user_wallets WHERE user_id = auth.uid())::text[]
    )
  );

CREATE POLICY "Multisig owners can update transactions"
  ON multisig_transactions FOR UPDATE
  TO authenticated
  USING (
    multisig_wallet_id IN (
      SELECT id FROM multisig_wallets WHERE
        created_by IN (SELECT wallet_address FROM user_wallets WHERE user_id = auth.uid())
        OR owner_addresses ?| ARRAY(SELECT wallet_address FROM user_wallets WHERE user_id = auth.uid())::text[]
    )
  )
  WITH CHECK (
    multisig_wallet_id IN (
      SELECT id FROM multisig_wallets WHERE
        created_by IN (SELECT wallet_address FROM user_wallets WHERE user_id = auth.uid())
        OR owner_addresses ?| ARRAY(SELECT wallet_address FROM user_wallets WHERE user_id = auth.uid())::text[]
    )
  );

-- RLS Policies for multisig_confirmations
CREATE POLICY "Multisig owners can view confirmations"
  ON multisig_confirmations FOR SELECT
  TO authenticated
  USING (
    multisig_transaction_id IN (
      SELECT mt.id FROM multisig_transactions mt
      JOIN multisig_wallets mw ON mt.multisig_wallet_id = mw.id
      WHERE mw.created_by IN (SELECT wallet_address FROM user_wallets WHERE user_id = auth.uid())
        OR mw.owner_addresses ?| ARRAY(SELECT wallet_address FROM user_wallets WHERE user_id = auth.uid())::text[]
    )
  );

CREATE POLICY "Multisig owners can insert confirmations"
  ON multisig_confirmations FOR INSERT
  TO authenticated
  WITH CHECK (
    multisig_transaction_id IN (
      SELECT mt.id FROM multisig_transactions mt
      JOIN multisig_wallets mw ON mt.multisig_wallet_id = mw.id
      WHERE mw.created_by IN (SELECT wallet_address FROM user_wallets WHERE user_id = auth.uid())
        OR mw.owner_addresses ?| ARRAY(SELECT wallet_address FROM user_wallets WHERE user_id = auth.uid())::text[]
    )
  );

-- RLS Policies for security_preferences
CREATE POLICY "Users can view their wallet preferences"
  ON security_preferences FOR SELECT
  TO authenticated
  USING (wallet_address IN (SELECT wallet_address FROM user_wallets WHERE user_id = auth.uid()));

CREATE POLICY "Users can insert their wallet preferences"
  ON security_preferences FOR INSERT
  TO authenticated
  WITH CHECK (wallet_address IN (SELECT wallet_address FROM user_wallets WHERE user_id = auth.uid()));

CREATE POLICY "Users can update their wallet preferences"
  ON security_preferences FOR UPDATE
  TO authenticated
  USING (wallet_address IN (SELECT wallet_address FROM user_wallets WHERE user_id = auth.uid()))
  WITH CHECK (wallet_address IN (SELECT wallet_address FROM user_wallets WHERE user_id = auth.uid()));

-- RLS Policies for contract_security_cache (public read)
CREATE POLICY "Anyone can view contract security cache"
  ON contract_security_cache FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "System can manage contract security cache"
  ON contract_security_cache FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "System can update contract security cache"
  ON contract_security_cache FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);