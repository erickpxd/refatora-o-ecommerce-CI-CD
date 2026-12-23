import { UpdateSaleStatusDto } from './updateSaleStatus.dto';

describe('UpdateSaleStatusDto', () => {
    it('should be defined', () => {
        expect(UpdateSaleStatusDto).toBeDefined();
    });

    it('should create a valid DTO for approval', () => {
        const dto = new UpdateSaleStatusDto();
        dto.status = 'APPROVED';

        expect(dto.status).toBe('APPROVED');
    });

    it('should create a valid DTO for rejection', () => {
        const dto = new UpdateSaleStatusDto();
        dto.status = 'REJECTED';

        expect(dto.status).toBe('REJECTED');
    });

    it('should have status property', () => {
        const dto = new UpdateSaleStatusDto();
        expect(dto).toHaveProperty('status');
    });
});
