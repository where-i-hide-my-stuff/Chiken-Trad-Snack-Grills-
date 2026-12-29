import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Category } from '@prisma/client';
import { Type } from 'class-transformer';
import { IsBase64, IsBoolean, IsIn, IsInt, IsOptional, Max, MaxLength, Min } from 'class-validator';
import { maxPriceCents } from '../common/money';
import { Text } from '../common/text';

export class ItemInput {
  @Text(1, 100)
  @ApiProperty()
  name: string;

  // null: shown without a price, and it cannot be ordered
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(maxPriceCents, { message: 'The price is too high' })
  @ApiProperty({ nullable: true })
  priceCents: number | null;

  @IsOptional()
  @Text(0, 40)
  @ApiPropertyOptional()
  size?: string;

  @IsOptional()
  @Text(0, 500)
  @ApiPropertyOptional()
  description?: string;

  @IsOptional()
  @IsIn(Object.values(Category))
  @ApiPropertyOptional({ enum: Category })
  category?: Category;

  @IsOptional()
  @IsBoolean()
  @ApiPropertyOptional()
  hidden?: boolean;

  @IsOptional()
  @IsBoolean()
  @ApiPropertyOptional()
  featured?: boolean;
}

export class ItemEdit extends ItemInput {
  @IsInt()
  @Min(0)
  @Max(2147483647)
  @ApiProperty()
  version: number;
}

export class ItemVersion {
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(2147483647)
  @ApiProperty()
  version: number;
}

export class ImageInput {
  @IsBase64()
  @MaxLength(2_800_000)
  @ApiProperty({ description: 'JPEG, PNG or WebP as base64, up to 2 MB' })
  data: string;
}

export class IdParam {
  // Larger numbers do not fit in the database column
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(2147483647)
  @ApiProperty()
  id: number;
}
