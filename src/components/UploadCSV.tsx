import Papa from 'papaparse'
import { validatorCSV } from '../lib/csvValidator'
import { useState } from 'react'

type Payment = {
    name: string
    // wallet: string
    handle: string
    amount: number
}

export default function UploadCSV({onData}: {onData: (data: Payment[]) => void}) {
    const [errors, setErrors] = useState<string[]>([])

    const handleFile = (file: File) => {
        Papa.parse(file, {
            header: true,
            skipEmptyLines: true,
            encoding: 'ISO-8859-1',
            complete: (results: any) => {
                const { errors, valid } = validatorCSV(results.data)
                setErrors(errors)
                
                if (valid.length > 0) {
                    onData(valid)
                }
            },
        })
    }

    return (
        <div className='mb-5'>
            <input type="file"
            accept='.csv' 
            onChange={(e) => {
                const file = e.target.files?.[0]

                if (file) {
                    handleFile(file)
                }
            }} />

            {errors.length > 0 && (
                <div className="text-red-500 mt-2.5">
                    <p>Corrija os erros abaixo:</p>
                    
                    {errors.map((e, i) => (
                        <p key={i}>{e}</p>
                    ))}
                </div>
            )}
        </div>
    )
}