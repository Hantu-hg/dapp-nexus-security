import { useState } from 'react';
import { Search, Shield, AlertTriangle, CheckCircle, XCircle, ExternalLink } from 'lucide-react';

interface ScanResult {
  address: string;
  isVerified: boolean;
  isHoneypot: boolean;
  riskScore: number;
  deploymentDate: string;
  transactionCount: number;
  audits: {
    provider: string;
    status: string;
    date: string;
  }[];
  findings: {
    severity: 'low' | 'medium' | 'high' | 'critical';
    title: string;
    description: string;
  }[];
}

export function ContractScanner() {
  const [address, setAddress] = useState('');
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState<ScanResult | null>(null);

  const handleScan = async () => {
    if (!address) return;

    setScanning(true);
    await new Promise(resolve => setTimeout(resolve, 2000));

    const mockResult: ScanResult = {
      address,
      isVerified: true,
      isHoneypot: false,
      riskScore: 25,
      deploymentDate: '2023-06-15',
      transactionCount: 45230,
      audits: [
        { provider: 'CertiK', status: 'Passed', date: '2023-06-20' },
        { provider: 'PeckShield', status: 'Passed', date: '2023-07-01' },
      ],
      findings: [
        {
          severity: 'low',
          title: 'Centralization Risk',
          description: 'Contract owner has elevated privileges',
        },
        {
          severity: 'medium',
          title: 'Upgradeable Contract',
          description: 'Contract can be upgraded by owner',
        },
      ],
    };

    setResult(mockResult);
    setScanning(false);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Contract Security Scanner</h1>
        <p className="text-slate-600 mt-1">
          Analyze smart contracts for security vulnerabilities
        </p>
      </div>

      <div className="bg-white rounded-lg border border-slate-200 p-6">
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="Enter contract address (0x...)"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleScan()}
              className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <button
            onClick={handleScan}
            disabled={scanning || !address}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors"
          >
            {scanning ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              'Scan'
            )}
          </button>
        </div>
      </div>

      {result && (
        <div className="space-y-4">
          <div className="bg-white rounded-lg border border-slate-200 p-6">
            <div className="flex items-start justify-between mb-6">
              <div>
                <h2 className="text-xl font-semibold text-slate-900 mb-2">Contract Analysis</h2>
                <code className="text-sm text-slate-600 bg-slate-50 px-3 py-1 rounded border border-slate-200">
                  {result.address}
                </code>
              </div>
              <a
                href={`https://etherscan.io/address/${result.address}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-blue-600 hover:text-blue-700"
              >
                <span className="text-sm font-medium">View on Etherscan</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <StatusCard
                icon={result.isVerified ? <CheckCircle className="w-6 h-6" /> : <XCircle className="w-6 h-6" />}
                label="Contract Verified"
                status={result.isVerified}
              />
              <StatusCard
                icon={result.isHoneypot ? <AlertTriangle className="w-6 h-6" /> : <CheckCircle className="w-6 h-6" />}
                label="Honeypot Detected"
                status={!result.isHoneypot}
              />
            </div>

            <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-200 mb-6">
              <div className="flex items-center gap-3">
                <Shield className={`w-6 h-6 ${getRiskColor(result.riskScore)}`} />
                <div>
                  <p className="text-sm font-medium text-slate-700">Risk Score</p>
                  <p className="text-xs text-slate-500">Lower is safer</p>
                </div>
              </div>
              <span className={`text-3xl font-bold ${getRiskColor(result.riskScore)}`}>
                {result.riskScore}/100
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <InfoItem label="Deployed" value={result.deploymentDate} />
              <InfoItem label="Transactions" value={result.transactionCount.toLocaleString()} />
            </div>

            {result.audits.length > 0 && (
              <div className="mb-6">
                <h3 className="text-sm font-semibold text-slate-900 mb-3">Audit Reports</h3>
                <div className="space-y-2">
                  {result.audits.map((audit, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-200"
                    >
                      <div className="flex items-center gap-3">
                        <CheckCircle className="w-5 h-5 text-green-600" />
                        <div>
                          <p className="text-sm font-medium text-slate-900">{audit.provider}</p>
                          <p className="text-xs text-slate-600">{audit.date}</p>
                        </div>
                      </div>
                      <span className="text-sm font-medium text-green-600">{audit.status}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {result.findings.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-slate-900 mb-3">Security Findings</h3>
                <div className="space-y-2">
                  {result.findings.map((finding, i) => (
                    <FindingCard key={i} finding={finding} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function StatusCard({ icon, label, status }: { icon: React.ReactNode; label: string; status: boolean }) {
  return (
    <div className={`p-4 rounded-lg border ${
      status
        ? 'bg-green-50 border-green-200'
        : 'bg-red-50 border-red-200'
    }`}>
      <div className="flex items-center gap-3">
        <div className={status ? 'text-green-600' : 'text-red-600'}>
          {icon}
        </div>
        <div>
          <p className="text-sm font-medium text-slate-900">{label}</p>
          <p className={`text-xs ${status ? 'text-green-700' : 'text-red-700'}`}>
            {status ? 'Yes' : 'No'}
          </p>
        </div>
      </div>
    </div>
  );
}

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-slate-600 mb-1">{label}</p>
      <p className="text-sm font-semibold text-slate-900">{value}</p>
    </div>
  );
}

function FindingCard({ finding }: { finding: ScanResult['findings'][0] }) {
  const severityColors = {
    low: 'bg-blue-50 border-blue-200 text-blue-700',
    medium: 'bg-yellow-50 border-yellow-200 text-yellow-700',
    high: 'bg-orange-50 border-orange-200 text-orange-700',
    critical: 'bg-red-50 border-red-200 text-red-700',
  };

  const severityIcons = {
    low: <AlertTriangle className="w-4 h-4" />,
    medium: <AlertTriangle className="w-4 h-4" />,
    high: <AlertTriangle className="w-4 h-4" />,
    critical: <XCircle className="w-4 h-4" />,
  };

  return (
    <div className={`p-3 rounded-lg border ${severityColors[finding.severity]}`}>
      <div className="flex items-start gap-3">
        {severityIcons[finding.severity]}
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <p className="text-sm font-semibold">{finding.title}</p>
            <span className="text-xs font-medium uppercase">{finding.severity}</span>
          </div>
          <p className="text-xs opacity-90">{finding.description}</p>
        </div>
      </div>
    </div>
  );
}

function getRiskColor(score: number): string {
  if (score <= 30) return 'text-green-600';
  if (score <= 60) return 'text-yellow-600';
  return 'text-red-600';
}
