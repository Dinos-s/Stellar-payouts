import { NextResponse } from 'next/server'

type Payment = {
  name: string
  wallet: string
  amount: number
}

export async function POST(req: Request) {
  const { payments }: { payments: Payment[] } = await req.json()

  // Simulação de processamento
  const results = payments.map((p, index) => ({
    ...p,
    status: 'success',
    txHash: `tx_${index}_${Date.now()}`,
  }))

  // Simula delay (tipo blockchain)
  await new Promise((resolve) => setTimeout(resolve, 1500))

  return NextResponse.json({
    total: payments.length,
    processed: results,
  })
}