import { Shield, AlertTriangle, CheckCircle, Lock, Activity } from 'lucide-react';
import { useAccount } from 'wagmi';
import { useSecurityAlerts } from '../hooks/useSecurityAlerts';
import { useTokenApprovals } from '../hooks/useTokenApprovals';
import { useSecurityPreferences } from '../hooks/useSecurityPreferences';

export function SecurityDashboard() {
  const { address } = useAccount();
  const { alerts, unreadCount } = useSecurityAlerts(address);
  const { approvals } = useTokenApprovals(address);
  const { preferences } = useSecurityPreferences(address);

  const activeApprovals = approvals.filter(a => !a.is_revoked);
  const unlimitedApprovals = activeApprovals.filter(a => a.is_unlimited);
  const highRiskAlerts = alerts.filter(a => a.alert_level === 'danger');

  const securityScore = calculateSecurityScore(
    activeApprovals.length,
    unlimitedApprovals.length,
    highRiskAlerts.length,
    preferences
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-slate-900">Security Dashboard</h1>
        <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-lg border border-slate-200">
          <Shield className="w-5 h-5 text-blue-600" />
          <span className="text-sm font-medium text-slate-700">Security Score:</span>
          <span className={`text-lg font-bold ${getScoreColor(securityScore)}`}>
            {securityScore}/100
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={<AlertTriangle className="w-6 h-6" />}
          title="Active Alerts"
          value={unreadCount}
          subtitle={highRiskAlerts.length > 0 ? `${highRiskAlerts.length} high risk` : 'No high risk alerts'}
          color={highRiskAlerts.length > 0 ? 'red' : unreadCount > 0 ? 'yellow' : 'green'}
        />

        <StatCard
          icon={<Lock className="w-6 h-6" />}
          title="Token Approvals"
          value={activeApprovals.length}
          subtitle={unlimitedApprovals.length > 0 ? `${unlimitedApprovals.length} unlimited` : 'All limited'}
          color={unlimitedApprovals.length > 3 ? 'red' : unlimitedApprovals.length > 0 ? 'yellow' : 'green'}
        />

        <StatCard
          icon={<CheckCircle className="w-6 h-6" />}
          title="Protection Status"
          value={preferences?.enable_phishing_protection ? 'Active' : 'Inactive'}
          subtitle="Phishing protection"
          color={preferences?.enable_phishing_protection ? 'green' : 'red'}
          isText
        />

        <StatCard
          icon={<Activity className="w-6 h-6" />}
          title="Monitoring"
          value={preferences?.enable_approval_monitoring ? 'Active' : 'Inactive'}
          subtitle="Real-time monitoring"
          color={preferences?.enable_approval_monitoring ? 'green' : 'yellow'}
          isText
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RecentAlertsWidget alerts={alerts.slice(0, 5)} />
        <QuickActionsWidget />
      </div>
    </div>
  );
}

function StatCard({
  icon,
  title,
  value,
  subtitle,
  color,
  isText = false
}: {
  icon: React.ReactNode;
  title: string;
  value: number | string;
  subtitle: string;
  color: 'green' | 'yellow' | 'red';
  isText?: boolean;
}) {
  const colorClasses = {
    green: 'bg-green-50 text-green-600 border-green-200',
    yellow: 'bg-yellow-50 text-yellow-600 border-yellow-200',
    red: 'bg-red-50 text-red-600 border-red-200',
  };

  return (
    <div className="bg-white rounded-lg border border-slate-200 p-6">
      <div className={`inline-flex p-3 rounded-lg ${colorClasses[color]} mb-4`}>
        {icon}
      </div>
      <h3 className="text-sm font-medium text-slate-600 mb-1">{title}</h3>
      <p className={`${isText ? 'text-2xl' : 'text-3xl'} font-bold text-slate-900 mb-1`}>{value}</p>
      <p className="text-sm text-slate-500">{subtitle}</p>
    </div>
  );
}

function RecentAlertsWidget({ alerts }: { alerts: any[] }) {
  return (
    <div className="bg-white rounded-lg border border-slate-200 p-6">
      <h2 className="text-lg font-semibold text-slate-900 mb-4">Recent Alerts</h2>
      {alerts.length === 0 ? (
        <div className="text-center py-8 text-slate-500">
          <Shield className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p>No security alerts</p>
        </div>
      ) : (
        <div className="space-y-3">
          {alerts.map((alert) => (
            <div
              key={alert.id}
              className="flex items-start gap-3 p-3 rounded-lg bg-slate-50 border border-slate-200"
            >
              <AlertTriangle className={`w-5 h-5 flex-shrink-0 ${
                alert.alert_level === 'danger' ? 'text-red-600' :
                alert.alert_level === 'warning' ? 'text-yellow-600' : 'text-blue-600'
              }`} />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-900">{alert.title}</p>
                <p className="text-xs text-slate-600 mt-1">{alert.message}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function QuickActionsWidget() {
  return (
    <div className="bg-white rounded-lg border border-slate-200 p-6">
      <h2 className="text-lg font-semibold text-slate-900 mb-4">Quick Actions</h2>
      <div className="space-y-3">
        <ActionButton
          icon={<Lock className="w-5 h-5" />}
          title="Review Token Approvals"
          description="Manage your active token allowances"
          onClick={() => {}}
        />
        <ActionButton
          icon={<Shield className="w-5 h-5" />}
          title="Run Security Scan"
          description="Check your wallet for vulnerabilities"
          onClick={() => {}}
        />
        <ActionButton
          icon={<AlertTriangle className="w-5 h-5" />}
          title="Report Scam"
          description="Help protect the community"
          onClick={() => {}}
        />
      </div>
    </div>
  );
}

function ActionButton({
  icon,
  title,
  description,
  onClick
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-start gap-3 p-3 rounded-lg bg-slate-50 border border-slate-200 hover:bg-slate-100 hover:border-slate-300 transition-colors text-left"
    >
      <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-slate-900">{title}</p>
        <p className="text-xs text-slate-600 mt-0.5">{description}</p>
      </div>
    </button>
  );
}

function calculateSecurityScore(
  approvalsCount: number,
  unlimitedCount: number,
  highRiskAlerts: number,
  preferences: any
): number {
  let score = 100;

  score -= Math.min(approvalsCount * 2, 20);
  score -= Math.min(unlimitedCount * 5, 30);
  score -= Math.min(highRiskAlerts * 10, 30);

  if (!preferences?.enable_phishing_protection) score -= 10;
  if (!preferences?.enable_approval_monitoring) score -= 10;
  if (!preferences?.enable_transaction_simulation) score -= 10;

  return Math.max(score, 0);
}

function getScoreColor(score: number): string {
  if (score >= 80) return 'text-green-600';
  if (score >= 60) return 'text-yellow-600';
  return 'text-red-600';
}
