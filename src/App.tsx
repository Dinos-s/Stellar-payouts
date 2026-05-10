import { useState } from 'react'
import UploadCSV from './components/UploadCSV'
import { buildPayments } from './services/payoutBuilder'

type Payment = {
  name: string
  handle: string
  amount: number
}

type ProcessedPayment = Payment & {
  status: 'success' | 'error'
  txHash: string
}

type PaymentError = {
  name: string
  handle: string
  error: string
}

type Result = {
  total: number
  processed: ProcessedPayment[]
  errors: PaymentError[]
}

const MOCK_PAYMENTS: Payment[] = [
  { name: 'João Silva', handle: '@joao', amount: 500 },
  { name: 'Maria Souza', handle: '@maria', amount: 750 },
  { name: 'Carlos Lima', handle: '@carlos', amount: 300 },
]

export default function App() {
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

  // const handleProcess = async () => {
  //   setLoading(true)

  //     // Simulação de processamento
  //     const results = payments.map((p, index) => ({
  //       ...p,
  //       status: 'success',
  //       txHash: `tx_${index}_${Date.now()}`,
  //     }))
      
      // setTimeout(() => {
      //   setResult({ 
      //     total: payments.length, 
      //     processed: results 
      //   })
      //   setLoading(false)
      // }, 1000)
  // }

  const handleProcess = async () => {    
    setLoading(true)

    try {
      const response = await buildPayments(payments)

      const results = response.success.map((p, index) => ({
        name: p.name,
        handle: p.handle,
        amount: p.addedAmount,
        status: 'success' as const,
        txHash: `tx_${index}_${Date.now()}`
      }))
     
      setResult({
        total: payments.length,
        processed: results,
        errors: response.errors
      })
      
    } catch (error) {
      console.error('buildPayments falhou:', error)
    } finally {
      setLoading(false)
    }
  }

  const templateModel = () => {
    const conteudoExcel = `name;handle;amount
    João Silva;@joao;500
    Maria Souza;@maria;750
    Carlos Lima;@carlos;300`;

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
          type='button'
          onClick={templateModel}
          className="px-4 h-9 rounded-lg border border-zinc-200 text-sm text-zinc-700 hover:bg-zinc-50"
        >
          📥 Baixar modelo
        </button>

        <button
          type='button'
          onClick={loadMockData}
          className="px-4 h-9 rounded-lg border border-zinc-200 text-sm text-white hover:bg-zinc-50 hover:text-black"
        >
          ⚡ Carregar mock
        </button>

        {payments.length > 0 && (
          <button
            type='button'
            onClick={handleReset}
            className="px-4 h-9 rounded-lg border border-red-400 text-sm text-red-600 hover:bg-zinc-50"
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
                  <th className="px-4 py-2 text-center text-xs text-zinc-400">Nome</th>
                  <th className="px-4 py-2 text-center text-xs text-zinc-400">Handle</th>
                  <th className="px-4 py-2 text-center text-xs text-zinc-400">Valor</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((p, i) => (
                  <tr key={i} className="border-t">
                    <td className="px-4 py-3">{p.name}</td>
                    <td className="px-4 py-3 text-xs text-zinc-400 font-mono">
                      {p.handle}
                    </td>
                    <td className="px-4 py-3 text-right">
                      ${p.amount}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Actions */}
          <div className="flex items-center mt-3">
            <span className="text-sm text-zinc-500">
              Total: ${totalAmount}
            </span>

            <button
              type="button"
              onClick={handleProcess}
              disabled={loading}
              className="ml-auto px-4 h-9 rounded-lg bg-zinc-900 text-white text-sm hover:bg-zinc-700 disabled:opacity-40 border border-zinc-200"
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

          {/* Errors */}
          {result.errors.map((err, index) => (
            <div key={index} className="bg-red-200 border border-red-400 rounded-md p-3 mb-4">
              <p className="text-lg text-red-600 mt-1"> {err.error} </p>
              <p className="font-medium text-zinc-900"> {err.name} {err.handle} </p>
            </div>
          ))}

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
                  ${r.amount}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  )
}