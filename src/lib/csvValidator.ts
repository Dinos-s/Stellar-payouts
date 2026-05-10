type Payment = {
    name: string
    // wallet: string
    handle: string
    amount: number
}

export function validatorCSV(data: any[]) {
    const errors: string[] = []
    const valid: Payment[] = []

    data.forEach((row, index) => {
        const line = index + 2 // ignora o cabeçalho       

        if(!row.name) {
            errors.push(`O campo "name" é obrigatório na linha ${line}`)
        }

        // if(!row.wallet) {
        //     errors.push(`O campo "wallet" é obrigatório na linha ${line}`)
        // }

        if(!row.handle.startsWith('@')) {
            errors.push(`O campo "handle" é obrigatório na linha ${line}, verifique se usuário tem '@' no inicio`)
        }

        if(!row.amount || isNaN(Number(row.amount))) {
            errors.push(`O campo "amount" é obrigatório na linha ${line}`)
        }

        if(row.name && row.handle && !isNaN(Number(row.amount))) {
            valid.push({
                name: row.name,
                handle: row.handle,
                amount: Number(row.amount)
            })
        }
    })

    return {errors, valid}
}