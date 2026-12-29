import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, Matches, Max, Min } from 'class-validator';
import { maxPriceCents } from '../common/money';
import { Text } from '../common/text';

export class AreaInput {
  @Text(1, 60)
  @ApiProperty()
  name: string;

  @IsInt()
  @Min(0)
  @Max(maxPriceCents)
  @ApiProperty()
  feeCents: number;
}

export class AreaId {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(2147483647)
  @ApiProperty()
  id: number;
}

const whatsapp = { message: 'Write the WhatsApp number with the country code and digits only, like 96170123456' };

// null empties a setting, so the site stops offering it
export class SettingsInput {
  @IsOptional()
  @IsInt()
  @Min(1000)
  @Max(100_000_000)
  @ApiProperty({ nullable: true })
  usdRate: number | null;

  @IsInt()
  @Min(0)
  @Max(23)
  @ApiProperty()
  opensAt: number;

  @IsInt()
  @Min(1)
  @Max(24)
  @ApiProperty()
  closesAt: number;

  @IsOptional()
  @Matches(/^[1-9][0-9]{7,14}$/, whatsapp)
  @ApiProperty({ nullable: true })
  whatsappMaarakeh: string | null;

  @IsOptional()
  @Matches(/^[1-9][0-9]{7,14}$/, whatsapp)
  @ApiProperty({ nullable: true })
  whatsappAbbasiyeh: string | null;
}
