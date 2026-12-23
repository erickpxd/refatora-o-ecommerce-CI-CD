import { CreateCommentDto, CommentResponseDto } from './createComment.dto';

describe('CreateCommentDto', () => {
    it('should be defined', () => {
        expect(CreateCommentDto).toBeDefined();
    });

    it('should create a valid DTO', () => {
        const dto = new CreateCommentDto();
        dto.content = 'Great product!';

        expect(dto.content).toBe('Great product!');
    });

    it('should have content property', () => {
        const dto = new CreateCommentDto();
        expect(dto).toHaveProperty('content');
    });
});

describe('CommentResponseDto', () => {
    it('should be defined', () => {
        expect(CommentResponseDto).toBeDefined();
    });

    it('should create a valid response DTO', () => {
        const dto = new CommentResponseDto();
        dto.id = '1';
        dto.content = 'Test comment';
        dto.user = { username: 'testuser' };
        dto.created_at = new Date();

        expect(dto.id).toBe('1');
        expect(dto.user.username).toBe('testuser');
    });
});
