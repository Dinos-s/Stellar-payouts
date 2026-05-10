import { resolveUsername, updateUserAmount } from "./userResolver";

type CSVPayment = {
    name: string;
    handle: string;
    amount: number;
};

export async function buildPayments(payments: CSVPayment[]) {
    const success = [];
    const errors = [];

    for (const payment of payments) {
        const user = await resolveUsername(payment.handle);

        if (!user) {
            errors.push({
                handle: payment.handle,
                name: payment.name,
                error: "Usuário não encontrado",
            })
            continue
        }

        const updatedAmount = user.amount + payment.amount

        await updateUserAmount(user.id, updatedAmount)

        success.push({
            name: user.name,
            handle: payment.handle,
            previousAmount: user.amount,
            addedAmount: payment.amount,
            updatedAmount,
            publicKey: user.publicKey
        })  
    }

  return { success, errors };
}