import { DomainError, type DomainErrorCode } from '@/lib/errors';
import { messages } from '@/lib/messages';

const responses: Record<DomainErrorCode, { status: number; message: string }> = {
    'user_nf': { status: 404, message: messages.e400_user },
    'admission_balance': { status: 400, message: messages.e402_enter },
    'already_invenue': { status: 400, message: messages.e400_alreadyInVenue },

};

export function getHttpErrorResponse(error: DomainError) {
    const code = error.code;
    return responses[code] ?? { status: 500, message: messages.e500 };
}
