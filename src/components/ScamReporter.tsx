import { useState } from 'react';
import { AlertTriangle, Flag, CheckCircle } from 'lucide-react';
import { useAccount } from 'wagmi';
import { supabase } from '../lib/supabase';

type ReportType = 'phishing' | 'honeypot' | 'rugpull' | 'scam';
type Severity = 'low' | 'medium' | 'high' | 'critical';

export function ScamReporter() {
  const { address } = useAccount();
  const [formData, setFormData] = useState({
    reportedAddress: '',
    reportType: 'scam' as ReportType,
    severity: 'medium' as Severity,
    description: '',
    chainId: 1,
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!address) return;

    setSubmitting(true);
    try {
      const { error } = await supabase.from('scam_reports').insert({
        reporter_wallet: address,
        reported_address: formData.reportedAddress,
        report_type: formData.reportType,
        description: formData.description,
        chain_id: formData.chainId,
        severity: formData.severity,
      });

      if (error) throw error;

      setSubmitted(true);
      setTimeout(() => {
        setSubmitted(false);
        setFormData({
          reportedAddress: '',
          reportType: 'scam',
          severity: 'medium',
          description: '',
          chainId: 1,
        });
      }, 3000);
    } catch (error) {
      console.error('Failed to submit report:', error);
    } finally {
      setSubmitting(false);
    }
  };

  if (!address) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Report Scam</h1>
          <p className="text-slate-600 mt-1">Help protect the community from malicious actors</p>
        </div>
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 text-center">
          <AlertTriangle className="w-12 h-12 text-yellow-600 mx-auto mb-3" />
          <p className="text-slate-900 font-medium">Connect your wallet to report scams</p>
        </div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Report Scam</h1>
          <p className="text-slate-600 mt-1">Help protect the community from malicious actors</p>
        </div>
        <div className="bg-green-50 border border-green-200 rounded-lg p-6 text-center">
          <CheckCircle className="w-12 h-12 text-green-600 mx-auto mb-3" />
          <h2 className="text-xl font-semibold text-green-900 mb-2">Report Submitted!</h2>
          <p className="text-green-800">
            Thank you for helping protect the community. Your report will be reviewed shortly.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Report Scam</h1>
        <p className="text-slate-600 mt-1">Help protect the community from malicious actors</p>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
        <div className="flex-1">
          <h3 className="text-sm font-semibold text-blue-900">Community Protection</h3>
          <p className="text-sm text-blue-800 mt-1">
            Your report helps protect others. All reports are reviewed and verified before being made public.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-lg border border-slate-200 p-6 space-y-6">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Suspicious Address <span className="text-red-600">*</span>
          </label>
          <input
            type="text"
            placeholder="0x..."
            value={formData.reportedAddress}
            onChange={(e) => setFormData({ ...formData, reportedAddress: e.target.value })}
            required
            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Report Type <span className="text-red-600">*</span>
            </label>
            <select
              value={formData.reportType}
              onChange={(e) => setFormData({ ...formData, reportType: e.target.value as ReportType })}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="scam">General Scam</option>
              <option value="phishing">Phishing</option>
              <option value="honeypot">Honeypot Token</option>
              <option value="rugpull">Rug Pull</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Severity <span className="text-red-600">*</span>
            </label>
            <select
              value={formData.severity}
              onChange={(e) => setFormData({ ...formData, severity: e.target.value as Severity })}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Chain
          </label>
          <select
            value={formData.chainId}
            onChange={(e) => setFormData({ ...formData, chainId: parseInt(e.target.value) })}
            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value={1}>Ethereum Mainnet</option>
            <option value={137}>Polygon</option>
            <option value={56}>BSC</option>
            <option value={42161}>Arbitrum</option>
            <option value={10}>Optimism</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Description <span className="text-red-600">*</span>
          </label>
          <textarea
            placeholder="Please provide details about the scam, including what happened and any evidence you have..."
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            required
            rows={6}
            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
          />
          <p className="text-xs text-slate-500 mt-1">
            Minimum 50 characters. Be as detailed as possible.
          </p>
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={submitting || formData.description.length < 50}
            className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors"
          >
            {submitting ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Submitting...</span>
              </>
            ) : (
              <>
                <Flag className="w-5 h-5" />
                <span>Submit Report</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
