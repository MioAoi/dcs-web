export type DomainErrorCode = 
    | 'already_invenue'
    | 'user_nf'
    | 'admission_balance'
    | 'order_nf'
    | 'order_already_paid'
    | 'deposit_diet_nf'

export class DomainError extends Error {
    constructor(readonly code: DomainErrorCode) {
        super(code);
    }
}
