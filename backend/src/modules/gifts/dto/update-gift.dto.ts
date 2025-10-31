import {
  IsString,
  IsNumber,
  IsEnum,
  IsOptional,
  IsBoolean,
  Min,
} from "class-validator";
import { ApiProperty } from "@nestjs/swagger";
import { GiftCategory } from "../../../schemas/gift.schema";

export class UpdateGiftDto {
  @ApiProperty({ example: "Free Coffee", required: false })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({
    example: "Complimentary coffee with fuel purchase",
    required: false,
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ example: 50, required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  pointsRequired?: number;

  @ApiProperty({ example: 2.5, required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  value?: number;

  @ApiProperty({
    enum: GiftCategory,
    example: GiftCategory.BEVERAGE,
    required: false,
  })
  @IsOptional()
  @IsEnum(GiftCategory)
  category?: GiftCategory;

  @ApiProperty({ example: true, required: false })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiProperty({ example: 100, required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  stock?: number;

  @ApiProperty({ example: "https://example.com/image.jpg", required: false })
  @IsOptional()
  @IsString()
  imageUrl?: string;

  @ApiProperty({
    example: "data:image/jpeg;base64,/9j/4AAQ...",
    required: false,
  })
  @IsOptional()
  @IsString()
  imageBase64?: string;
}
