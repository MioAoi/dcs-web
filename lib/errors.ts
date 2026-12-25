export type DomainErrorCode = 
    | 'already_invenue'
    | 'user_nf'
    | 'admission_balance'

export class DomainError extends Error {
    constructor(readonly code: DomainErrorCode) {
        super(code);
    }
}
