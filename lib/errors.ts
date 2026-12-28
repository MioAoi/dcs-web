export type DomainErrorCode = 
    | 'already_invenue'
    | 'user_nf'
    | 'admission_balance'
    | 'purchase_balance'
    | 'order_nf'
    | 'order_already_paid'
    | 'deposit_diet_nf'
    | 'goods_nf'
    | 'data_ng'
    | 'too_long'
    | 'username_ae'
;

export class DomainError extends Error {
    constructor(readonly code: DomainErrorCode) {
        super(code);
    }
}
