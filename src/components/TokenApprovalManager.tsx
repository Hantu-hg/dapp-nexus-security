import { useState } from 'react';
import { Lock, Trash2, AlertCircle, ExternalLink, Search } from 'lucide-react';
import { useAccount } from 'wagmi';
import { useTokenApprovals } from '../hooks/useTokenApprovals';
import { formatDistanceToNow } from '../utils/dateUtils';

export function TokenApprovalManager() {
  const { address } = useAccount();
  const { approvals, loading, revokeApproval } = useTokenApprovals(address);
  const [searchTerm, setSearchTerm] = useState('');
  const [revoking, setRevoking] = useState<string | null>(null);

  const filteredApprovals = approvals.filter(
    (approval) =>
      approval.token_symbol.toLowerCase().includes(searchTerm.toLowerCase()) ||
      approval.spender_address.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleRevoke = async (approvalId: string) => {
    setRevoking(approvalId);
    try {
      await revokeApproval(approvalId);
    } catch (error) {
      console.error('Failed to revoke approval:', error);
    } finally {
      setRevoking(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Token Approvals</h1>
          <p className="text-slate-600 mt-1">
            Manage and revoke token allowances to protect your assets
          </p>
        </div>
      </div>

      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
        <div className="flex-1">
          <h3 className="text-sm font-semibold text-yellow-900">Security Tip</h3>
          <p className="text-sm text-yellow-800 mt-1">
            Unlimited token approvals allow smart contracts to spend any amount of your tokens.
            Consider revoking unused approvals to minimize risk.
          </p>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-slate-200 p-6">
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="Search by token or spender address..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block w-8 h-8 border-4 border-slate-300 border-t-blue-600 rounded-full animate-spin" />
            <p className="text-slate-600 mt-4">Loading approvals...</p>
          </div>
        ) : filteredApprovals.length === 0 ? (
          <div className="text-center py-12">
            <Lock className="w-12 h-12 mx-auto text-slate-300 mb-3" />
            <p className="text-slate-600">
              {searchTerm ? 'No approvals match your search' : 'No active token approvals'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredApprovals.map((approval) => (
              <ApprovalCard
                key={approval.id}
                approval={approval}
                onRevoke={() => handleRevoke(approval.id)}
                isRevoking={revoking === approval.id}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function ApprovalCard({
  approval,
  onRevoke,
  isRevoking
}: {
  approval: any;
  onRevoke: () => void;
  isRevoking: boolean;
}) {
  const isHighRisk = approval.is_unlimited;

  return (
    <div
      className={`p-4 rounded-lg border ${
        isHighRisk
          ? 'bg-red-50 border-red-200'
          : 'bg-slate-50 border-slate-200'
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <h3 className="text-lg font-semibold text-slate-900">
              {approval.token_symbol || 'Unknown Token'}
            </h3>
            {isHighRisk && (
              <span className="px-2 py-0.5 bg-red-100 text-red-700 text-xs font-medium rounded">
                Unlimited
              </span>
            )}
          </div>

          <div className="space-y-1 text-sm">
            <div className="flex items-center gap-2 text-slate-600">
              <span className="font-medium">Token:</span>
              <code className="text-xs bg-white px-2 py-0.5 rounded border border-slate-200">
                {approval.token_address.slice(0, 6)}...{approval.token_address.slice(-4)}
              </code>
              <a
                href={`https://etherscan.io/address/${approval.token_address}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-700"
              >
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            <div className="flex items-center gap-2 text-slate-600">
              <span className="font-medium">Spender:</span>
              <code className="text-xs bg-white px-2 py-0.5 rounded border border-slate-200">
                {approval.spender_address.slice(0, 6)}...{approval.spender_address.slice(-4)}
              </code>
              <a
                href={`https://etherscan.io/address/${approval.spender_address}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-700"
              >
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            <div className="flex items-center gap-2 text-slate-600">
              <span className="font-medium">Allowance:</span>
              <span>{approval.is_unlimited ? 'Unlimited' : approval.allowance_amount}</span>
            </div>

            <div className="flex items-center gap-2 text-slate-500 text-xs">
              <span>Approved {formatDistanceToNow(approval.created_at)} ago</span>
            </div>
          </div>
        </div>

        <button
          onClick={onRevoke}
          disabled={isRevoking}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
            isRevoking
              ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
              : 'bg-red-600 text-white hover:bg-red-700'
          }`}
        >
          {isRevoking ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              <span>Revoking...</span>
            </>
          ) : (
            <>
              <Trash2 className="w-4 h-4" />
              <span>Revoke</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
