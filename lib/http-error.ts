import { DomainError, type DomainErrorCode } from '@/lib/errors';
import { messages } from '@/lib/messages';

const responses: Record<DomainErrorCode, { status: number; message: string }> = {
    'user_nf': { status: 404, message: messages.e400_user },
    'admission_balance': { status: 400, message: messages.e402_enter },
    'purchase_balance': { status: 400, message: messages.e402_notEnoughCash },
    'already_invenue': { status: 400, message: messages.e400_alreadyInVenue },
    'order_nf' : { status: 404, message: messages.e404_order },
    'order_already_paid': { status: 400, message: messages.e400_orderAlreadyPaid },
    'deposit_diet_nf': { status: 404, message: messages.e404_depositDiet },
    'goods_nf': { status: 404, message: messages.e404_goods },
    'data_ng': { status: 400, message: messages.e400 },
    'too_long': { status: 400, message: messages.e400_tooLong },
    'username_ae': { status: 409, message: messages.e409_username }
};

export function getHttpErrorResponse(error: DomainError) {
    const code = error.code;
    return responses[code] ?? { status: 500, message: messages.e500 };
}
