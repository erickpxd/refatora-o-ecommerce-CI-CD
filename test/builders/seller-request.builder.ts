/**
 * Builder para criar dados de solicitação de vendedor de teste
 */
export interface SellerRequestCreationDto {
    reason: string;
}

export interface ReviewSellerRequestDto {
    status: 'APPROVED' | 'REJECTED';
    admin_notes?: string;
}

export class SellerRequestBuilder {
    private reason: string = 'I want to sell products on this platform';

    withReason(reason: string): this {
        this.reason = reason;
        return this;
    }

    build(): SellerRequestCreationDto {
        return {
            reason: this.reason,
        };
    }

    static buildReview(status: 'APPROVED' | 'REJECTED', notes?: string): ReviewSellerRequestDto {
        return {
            status,
            admin_notes: notes,
        };
    }
}
