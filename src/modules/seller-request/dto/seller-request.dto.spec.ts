import {
    CreateSellerRequestDto,
    SellerRequestResponseDto,
    ReviewSellerRequestDto,
    SellerRequestFilterDto,
} from './seller-request.dto';

describe('CreateSellerRequestDto', () => {
    it('should be defined', () => {
        expect(CreateSellerRequestDto).toBeDefined();
    });

    it('should create a valid DTO', () => {
        const dto = new CreateSellerRequestDto();
        dto.reason = 'I want to sell products';

        expect(dto.reason).toBe('I want to sell products');
    });

    it('should have reason property', () => {
        const dto = new CreateSellerRequestDto();
        expect(dto).toHaveProperty('reason');
    });
});

describe('SellerRequestResponseDto', () => {
    it('should be defined', () => {
        expect(SellerRequestResponseDto).toBeDefined();
    });

    it('should create a valid DTO', () => {
        const dto = new SellerRequestResponseDto();
        dto.id = '1';
        dto.user_id = '2';
        dto.status = 'PENDING';
        dto.reason = 'Test reason';

        expect(dto.id).toBe('1');
        expect(dto.status).toBe('PENDING');
    });
});

describe('ReviewSellerRequestDto', () => {
    it('should be defined', () => {
        expect(ReviewSellerRequestDto).toBeDefined();
    });

    it('should create a valid approval DTO', () => {
        const dto = new ReviewSellerRequestDto();
        dto.status = 'APPROVED';
        dto.admin_notes = 'Approved for selling';

        expect(dto.status).toBe('APPROVED');
        expect(dto.admin_notes).toBe('Approved for selling');
    });

    it('should create a valid rejection DTO', () => {
        const dto = new ReviewSellerRequestDto();
        dto.status = 'REJECTED';

        expect(dto.status).toBe('REJECTED');
    });
});

describe('SellerRequestFilterDto', () => {
    it('should be defined', () => {
        expect(SellerRequestFilterDto).toBeDefined();
    });

    it('should create a valid DTO', () => {
        const dto = new SellerRequestFilterDto();
        dto.status = 'PENDING';

        expect(dto.status).toBe('PENDING');
    });
});
