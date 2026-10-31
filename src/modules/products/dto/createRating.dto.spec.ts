import { CreateRatingDto, RatingResponseDto, AverageRatingDto } from './createRating.dto';

describe('CreateRatingDto', () => {
    it('should be defined', () => {
        expect(CreateRatingDto).toBeDefined();
    });

    it('should create a valid DTO', () => {
        const dto = new CreateRatingDto();
        dto.rating = 5;

        expect(dto.rating).toBe(5);
    });

    it('should have rating property', () => {
        const dto = new CreateRatingDto();
        expect(dto).toHaveProperty('rating');
    });
});

describe('RatingResponseDto', () => {
    it('should be defined', () => {
        expect(RatingResponseDto).toBeDefined();
    });

    it('should create a valid response DTO', () => {
        const dto = new RatingResponseDto();
        dto.id = '1';
        dto.rating = 4;
        dto.user = { username: 'testuser' };

        expect(dto.id).toBe('1');
        expect(dto.rating).toBe(4);
        expect(dto.user.username).toBe('testuser');
    });
});

describe('AverageRatingDto', () => {
    it('should be defined', () => {
        expect(AverageRatingDto).toBeDefined();
    });

    it('should create a valid DTO', () => {
        const dto = new AverageRatingDto();
        dto.average = 4.5;
        dto.total = 10;

        expect(dto.average).toBe(4.5);
        expect(dto.total).toBe(10);
    });
});
