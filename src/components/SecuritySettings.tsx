import { useState, useEffect } from 'react';
import { Save, Shield, Bell, Eye, Lock } from 'lucide-react';
import { useAccount } from 'wagmi';
import { useSecurityPreferences } from '../hooks/useSecurityPreferences';

export function SecuritySettings() {
  const { address } = useAccount();
  const { preferences, loading, updatePreferences } = useSecurityPreferences(address);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const [formData, setFormData] = useState({
    enable_transaction_simulation: true,
    enable_phishing_protection: true,
    enable_approval_monitoring: true,
    auto_revoke_expired_approvals: false,
    spending_limit_enabled: false,
    spending_limit_amount: '',
    privacy_mode: false,
  });

  useEffect(() => {
    if (preferences) {
      setFormData({
        enable_transaction_simulation: preferences.enable_transaction_simulation,
        enable_phishing_protection: preferences.enable_phishing_protection,
        enable_approval_monitoring: preferences.enable_approval_monitoring,
        auto_revoke_expired_approvals: preferences.auto_revoke_expired_approvals,
        spending_limit_enabled: preferences.spending_limit_enabled,
        spending_limit_amount: preferences.spending_limit_amount || '',
        privacy_mode: preferences.privacy_mode,
      });
    }
  }, [preferences]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await updatePreferences(formData);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (error) {
      console.error('Failed to save preferences:', error);
    } finally {
      setSaving(false);
    }
  };

  if (!address) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Security Settings</h1>
          <p className="text-slate-600 mt-1">Configure your security preferences</p>
        </div>
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 text-center">
          <Shield className="w-12 h-12 text-yellow-600 mx-auto mb-3" />
          <p className="text-slate-900 font-medium">Connect your wallet to manage settings</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Security Settings</h1>
          <p className="text-slate-600 mt-1">Configure your security preferences</p>
        </div>
        {saved && (
          <div className="flex items-center gap-2 px-4 py-2 bg-green-50 text-green-700 rounded-lg border border-green-200">
            <Shield className="w-4 h-4" />
            <span className="text-sm font-medium">Settings saved</span>
          </div>
        )}
      </div>

      {loading ? (
        <div className="bg-white rounded-lg border border-slate-200 p-12 text-center">
          <div className="inline-block w-8 h-8 border-4 border-slate-300 border-t-blue-600 rounded-full animate-spin" />
        </div>
      ) : (
        <div className="space-y-6">
          <SettingsSection
            icon={<Shield className="w-5 h-5" />}
            title="Transaction Protection"
            description="Configure how transactions are validated"
          >
            <ToggleSetting
              label="Transaction Simulation"
              description="Preview transaction outcomes before signing"
              checked={formData.enable_transaction_simulation}
              onChange={(checked) =>
                setFormData({ ...formData, enable_transaction_simulation: checked })
              }
            />
            <ToggleSetting
              label="Phishing Protection"
              description="Detect and warn about malicious contracts"
              checked={formData.enable_phishing_protection}
              onChange={(checked) =>
                setFormData({ ...formData, enable_phishing_protection: checked })
              }
            />
          </SettingsSection>

          <SettingsSection
            icon={<Lock className="w-5 h-5" />}
            title="Approval Management"
            description="Monitor and manage token allowances"
          >
            <ToggleSetting
              label="Approval Monitoring"
              description="Track all active token approvals"
              checked={formData.enable_approval_monitoring}
              onChange={(checked) =>
                setFormData({ ...formData, enable_approval_monitoring: checked })
              }
            />
            <ToggleSetting
              label="Auto-Revoke Expired Approvals"
              description="Automatically revoke approvals that have passed their expiration"
              checked={formData.auto_revoke_expired_approvals}
              onChange={(checked) =>
                setFormData({ ...formData, auto_revoke_expired_approvals: checked })
              }
            />
          </SettingsSection>

          <SettingsSection
            icon={<Bell className="w-5 h-5" />}
            title="Spending Limits"
            description="Set limits on transaction values"
          >
            <ToggleSetting
              label="Enable Spending Limits"
              description="Require additional confirmation for large transactions"
              checked={formData.spending_limit_enabled}
              onChange={(checked) =>
                setFormData({ ...formData, spending_limit_enabled: checked })
              }
            />
            {formData.spending_limit_enabled && (
              <div className="ml-11">
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Daily Limit (ETH)
                </label>
                <input
                  type="text"
                  placeholder="0.0"
                  value={formData.spending_limit_amount}
                  onChange={(e) =>
                    setFormData({ ...formData, spending_limit_amount: e.target.value })
                  }
                  className="w-full max-w-xs px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            )}
          </SettingsSection>

          <SettingsSection
            icon={<Eye className="w-5 h-5" />}
            title="Privacy"
            description="Control what information is visible"
          >
            <ToggleSetting
              label="Privacy Mode"
              description="Hide balances and transaction amounts"
              checked={formData.privacy_mode}
              onChange={(checked) => setFormData({ ...formData, privacy_mode: checked })}
            />
          </SettingsSection>

          <div className="flex justify-end">
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors"
            >
              {saving ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Save className="w-5 h-5" />
                  <span>Save Settings</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function SettingsSection({
  icon,
  title,
  description,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-white rounded-lg border border-slate-200 p-6">
      <div className="flex items-start gap-3 mb-4">
        <div className="p-2 bg-blue-50 rounded-lg text-blue-600">{icon}</div>
        <div>
          <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
          <p className="text-sm text-slate-600">{description}</p>
        </div>
      </div>
      <div className="space-y-4">{children}</div>
    </div>
  );
}

function ToggleSetting({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="flex-1">
        <p className="text-sm font-medium text-slate-900">{label}</p>
        <p className="text-xs text-slate-600 mt-0.5">{description}</p>
      </div>
      <button
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
          checked ? 'bg-blue-600' : 'bg-slate-200'
        }`}
      >
        <span
          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  );
}
