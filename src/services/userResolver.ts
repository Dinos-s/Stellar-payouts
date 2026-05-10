type User = {
  id: number
  name: string
  handle: string
  publicKey: string
  amount: number
}

export async function resolveUsername(handle: string) {
  const res = await fetch(
    `http://localhost:3000/users?handle=${encodeURIComponent(handle)}`
  )

  if (!res.ok) {    
    throw new Error(`Falha ao buscar usuário ${handle}: ${res.status}`)
  }

  const data: User[] = await res.json()

  return data[0] || null
}

export async function updateUserAmount(userId: number, newAmount: number) {
  
  const res = await fetch(`http://localhost:3000/users/${userId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ amount: newAmount }),
  })

  if (!res.ok) {
    throw new Error(`Falha ao atualizar usuário ${userId}: ${res.status}`)
  }

  return res.json()
}