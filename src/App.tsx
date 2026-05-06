import { useState } from 'react'
import UploadCSV from './components/UploadCSV'

type Payment = {
  name: string
  wallet: string
  amount: number
}

type ProcessedPayment = Payment & {
  status: 'success' | 'error'
  txHash: string
}

type Result = {
  total: number
  processed: ProcessedPayment[]
}

const MOCK_PAYMENTS: Payment[] = [
  { name: 'João Silva', wallet: 'GABC123...XYZ', amount: 500 },
  { name: 'Maria Souza', wallet: 'GXYZ456...ABC', amount: 750 },
  { name: 'Carlos Lima', wallet: 'GHI789...DEF', amount: 300 },
]

export default function Home() {
  const [payments, setPayments] = useState<Payment[]>([])
  const [result, setResult] = useState<Result | null>(null)
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(0)

  const totalAmount = payments.reduce((sum, p) => sum + p.amount, 0)

  const loadMockData = () => {
    setPayments(MOCK_PAYMENTS)
    setResult(null)
  }

  const handleReset = () => {
    setPayments([])
    setResult(null)
    setUploading(prev => prev + 1)
  }

  const handleProcess = async () => {
    setLoading(true)

      // Simulação de processamento
      const results = payments.map((p, index) => ({
        ...p,
        status: 'success',
        txHash: `tx_${index}_${Date.now()}`,
      }))
      
      setTimeout(() => {
        setResult({ 
          total: payments.length, 
          processed: results 
        })
        setLoading(false)
      }, 1000)
  }

  const templateModel = () => {
    const conteudoExcel = `name;wallet;amount
      João Silva;GABC123...XYZ;500
      Maria Souza;GXYZ456...ABC;750
      Carlos Lima;GHI789...DEF;300
    `;

    const blob = new Blob([conteudoExcel], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = 'modelo_lista_pagamentos.csv';
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main className="max-w-3xl mx-auto px-6 py-10">

      {/* Header */}
      <div className="mb-8">
        <div className="w-10 h-10 flex items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 text-sm mb-3">
          $
        </div>
        <h1 className="text-xl font-medium text-zinc-900">Stellar Payouts</h1>
        <p className="text-sm text-zinc-500 mt-1">
          Processe pagamentos em lote via CSV
        </p>
      </div>

      {/* Ações principais */}
      <div className="flex flex-wrap gap-2 mb-6">
        <button
          onClick={templateModel}
          className="px-4 h-9 rounded-lg border border-zinc-200 text-sm text-zinc-700 hover:bg-zinc-50"
        >
          📥 Baixar modelo
        </button>

        <button
          onClick={loadMockData}
          className="px-4 h-9 rounded-lg border border-zinc-200 text-sm text-zinc-700 hover:bg-zinc-50"
        >
          ⚡ Carregar mock
        </button>

        {payments.length > 0 && (
          <button
            onClick={handleReset}
            className="px-4 h-9 rounded-lg border border-zinc-200 text-sm text-zinc-600 hover:bg-zinc-50"
          >
            Limpar
          </button>
        )}
      </div>

      {/* Upload CSV */}
      <div className="mb-6">
        <UploadCSV
          key={uploading}
          onData={(data) => {
            setPayments(data)
            setResult(null)
          }} 
        />
      </div>

      {/* Empty state */}
      {payments.length === 0 && (
        <div className="border border-dashed border-zinc-200 rounded-xl p-10 text-center">
          <p className="text-sm text-zinc-500">
            Faça upload de uma planilha CSV ou use um exemplo mock.
          </p>
        </div>
      )}

      {/* Tabela */}
      {payments.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs uppercase text-zinc-400">
              Pagamentos
            </span>
            <span className="text-xs text-zinc-500">
              {payments.length} registros
            </span>
          </div>

          <div className="border rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-zinc-50">
                <tr>
                  <th className="px-4 py-2 text-left text-xs text-zinc-400">Nome</th>
                  <th className="px-4 py-2 text-left text-xs text-zinc-400">Carteira</th>
                  <th className="px-4 py-2 text-right text-xs text-zinc-400">Valor</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((p, i) => (
                  <tr key={i} className="border-t">
                    <td className="px-4 py-3">{p.name}</td>
                    <td className="px-4 py-3 text-xs text-zinc-400 font-mono">
                      {p.wallet}
                    </td>
                    <td className="px-4 py-3 text-right">
                      ${p.amount.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Actions */}
          <div className="flex items-center mt-3">
            <span className="text-sm text-zinc-500">
              Total: ${totalAmount.toLocaleString()}
            </span>

            <button
              onClick={handleProcess}
              disabled={loading}
              className="ml-auto px-4 h-9 rounded-lg bg-zinc-900 text-white text-sm hover:bg-zinc-700 disabled:opacity-40"
            >
              {loading ? 'Processando...' : 'Executar pagamentos'}
            </button>
          </div>
        </section>
      )}

      {/* Resultado */}
      {/* {result && (
        <section className="mt-8">
          <h2 className="text-sm text-zinc-400 mb-3">Resultado</h2>

          <div className="grid grid-cols-3 gap-3 mb-4">
            <div className="bg-zinc-50 p-4 rounded">
              <p className="text-xs text-zinc-400">Processados</p>
              <p className="text-xl">{result.total}</p>
            </div>

            <div className="bg-zinc-50 p-4 rounded">
              <p className="text-xs text-zinc-400">Sucesso</p>
              <p className="text-xl">
                {result.processed.filter(p => p.status === 'success').length}
              </p>
            </div>

            <div className="bg-zinc-50 p-4 rounded">
              <p className="text-xs text-zinc-400">Volume</p>
              <p className="text-xl">
                ${result.processed.reduce((s, p) => s + p.amount, 0).toLocaleString()}
              </p>
            </div>
          </div>
        </section>
      )} */}
      {result && (
        <section className="mt-8">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-zinc-400 uppercase tracking-widest">
              Resultado
            </span>
          </div>

          {/* Metrics */}
          <div className="grid grid-cols-3 gap-3 mb-4">
            {[
              { label: 'Processados', value: result.total },
              { label: 'Sucesso', value: result.processed.filter(p => p.status === 'success').length },
              { label: 'Volume total', value: `$${result.processed.reduce((s, p) => s + p.amount, 0).toLocaleString()}` },
            ].map((m) => (
              <div key={m.label} className="bg-zinc-50 rounded-lg p-4">
                <p className="text-xs text-zinc-400 mb-1">{m.label}</p>
                <p className="text-2xl font-medium text-zinc-900">{m.value}</p>
              </div>
            ))}
          </div>

          {/* Transaction list */}
          <div className="border border-zinc-100 rounded-xl overflow-hidden">
            {result.processed.map((r, i) => (
              <div
                key={i}
                className="flex items-center gap-3 px-4 py-3 text-sm border-b border-zinc-100 last:border-0"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-green-500 shrink-0" />
                <span className="font-medium text-zinc-800 flex-1">{r.name}</span>
                <span className="font-mono text-xs text-zinc-400">{r.txHash}</span>
                <span className="tabular-nums text-zinc-800 ml-auto">
                  ${r.amount.toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  )
}