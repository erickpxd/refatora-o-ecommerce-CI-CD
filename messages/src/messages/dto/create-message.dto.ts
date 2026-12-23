import { Transform } from 'class-transformer';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class CreateMessageDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(2000)
  content: string;

  @Transform(({ value }) => String(value))
  @IsString()
  @IsNotEmpty()
  receiverId: string;
}
