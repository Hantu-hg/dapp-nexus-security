import { useState } from 'react';
import { PlayCircle, AlertTriangle, CheckCircle, TrendingUp, TrendingDown } from 'lucide-react';

interface SimulationResult {
  success: boolean;
  gasEstimate: string;
  valueChange: string;
  warnings: string[];
  changes: {
    type: 'token' | 'nft' | 'native';
    action: 'send' | 'receive';
    asset: string;
    amount: string;
  }[];
}

export function TransactionSimulator() {
  const [txData, setTxData] = useState({
    to: '',
    value: '',
    data: '',
  });
  const [simulating, setSimulating] = useState(false);
  const [result, setResult] = useState<SimulationResult | null>(null);

  const handleSimulate = async () => {
    setSimulating(true);
    await new Promise(resolve => setTimeout(resolve, 1500));

    const mockResult: SimulationResult = {
      success: true,
      gasEstimate: '0.0023 ETH (~$4.50)',
      valueChange: '-0.1 ETH',
      warnings: [
        'This contract is not verified on Etherscan',
        'High gas usage detected',
      ],
      changes: [
        {
          type: 'native',
          action: 'send',
          asset: 'ETH',
          amount: '0.1',
        },
        {
          type: 'token',
          action: 'receive',
          asset: 'USDC',
          amount: '250.00',
        },
      ],
    };

    setResult(mockResult);
    setSimulating(false);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Transaction Simulator</h1>
        <p className="text-slate-600 mt-1">
          Preview transaction outcomes before signing
        </p>
      </div>

      <div className="bg-white rounded-lg border border-slate-200 p-6">
        <h2 className="text-lg font-semibold text-slate-900 mb-4">Transaction Details</h2>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              To Address
            </label>
            <input
              type="text"
              placeholder="0x..."
              value={txData.to}
              onChange={(e) => setTxData({ ...txData, to: e.target.value })}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Value (ETH)
            </label>
            <input
              type="text"
              placeholder="0.0"
              value={txData.value}
              onChange={(e) => setTxData({ ...txData, value: e.target.value })}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Data (Hex)
            </label>
            <textarea
              placeholder="0x..."
              value={txData.data}
              onChange={(e) => setTxData({ ...txData, data: e.target.value })}
              rows={3}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm"
            />
          </div>

          <button
            onClick={handleSimulate}
            disabled={simulating || !txData.to}
            className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors"
          >
            {simulating ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Simulating...</span>
              </>
            ) : (
              <>
                <PlayCircle className="w-5 h-5" />
                <span>Simulate Transaction</span>
              </>
            )}
          </button>
        </div>
      </div>

      {result && (
        <div className="space-y-4">
          <div className={`p-4 rounded-lg border ${
            result.success
              ? 'bg-green-50 border-green-200'
              : 'bg-red-50 border-red-200'
          }`}>
            <div className="flex items-center gap-2">
              {result.success ? (
                <>
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <span className="font-semibold text-green-900">
                    Transaction will likely succeed
                  </span>
                </>
              ) : (
                <>
                  <AlertTriangle className="w-5 h-5 text-red-600" />
                  <span className="font-semibold text-red-900">
                    Transaction will likely fail
                  </span>
                </>
              )}
            </div>
          </div>

          {result.warnings.length > 0 && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-yellow-900 mb-2">Warnings</h3>
                  <ul className="space-y-1">
                    {result.warnings.map((warning, i) => (
                      <li key={i} className="text-sm text-yellow-800">
                        • {warning}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          <div className="bg-white rounded-lg border border-slate-200 p-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">Estimated Changes</h3>

            <div className="space-y-3 mb-6">
              {result.changes.map((change, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-200"
                >
                  <div className="flex items-center gap-3">
                    {change.action === 'send' ? (
                      <TrendingDown className="w-5 h-5 text-red-600" />
                    ) : (
                      <TrendingUp className="w-5 h-5 text-green-600" />
                    )}
                    <div>
                      <p className="text-sm font-medium text-slate-900">
                        {change.action === 'send' ? 'Send' : 'Receive'} {change.asset}
                      </p>
                      <p className="text-xs text-slate-600 capitalize">{change.type}</p>
                    </div>
                  </div>
                  <span className={`text-lg font-semibold ${
                    change.action === 'send' ? 'text-red-600' : 'text-green-600'
                  }`}>
                    {change.action === 'send' ? '-' : '+'}{change.amount}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-slate-200 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-slate-600">Estimated Gas</span>
                <span className="font-medium text-slate-900">{result.gasEstimate}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-600">Net Value Change</span>
                <span className="font-medium text-slate-900">{result.valueChange}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
