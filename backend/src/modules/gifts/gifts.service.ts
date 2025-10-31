import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";

import { Gift, GiftDocument } from "../../schemas/gift.schema";
import { CreateGiftDto } from "./dto/create-gift.dto";
import { UpdateGiftDto } from "./dto/update-gift.dto";

@Injectable()
export class GiftsService {
  constructor(@InjectModel(Gift.name) private giftModel: Model<GiftDocument>) {}

  async create(createGiftDto: CreateGiftDto) {
    console.log("🔧 Backend: Creating gift with data:", createGiftDto);
    const gift = new this.giftModel(createGiftDto);
    const savedGift = await gift.save();
    console.log("🔧 Backend: Gift created successfully:", savedGift);
    return savedGift;
  }

  async findAll(query: any) {
    const { page = 1, limit = 10, category, isActive } = query;
    const skip = (page - 1) * limit;

    const filter: any = {};
    if (category) filter.category = category;
    if (isActive !== undefined) filter.isActive = isActive === "true";

    const gifts = await this.giftModel
      .find(filter)
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const total = await this.giftModel.countDocuments(filter);

    return {
      gifts,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string) {
    const gift = await this.giftModel.findById(id);
    if (!gift) {
      throw new NotFoundException("Gift not found");
    }
    return gift;
  }

  async update(id: string, updateGiftDto: UpdateGiftDto) {
    console.log("🔧 Backend: Gifts service - Updating gift with ID:", id);
    console.log("🔧 Backend: Gifts service - Update data:", updateGiftDto);

    try {
      const gift = await this.giftModel.findByIdAndUpdate(id, updateGiftDto, {
        new: true,
      });

      if (!gift) {
        console.log("❌ Backend: Gift not found with ID:", id);
        throw new NotFoundException("Gift not found");
      }

      console.log("✅ Backend: Gift updated successfully:", gift);
      return gift;
    } catch (error) {
      console.error("❌ Backend: Error updating gift:", error);
      throw error;
    }
  }

  async remove(id: string) {
    const gift = await this.giftModel.findByIdAndDelete(id);
    if (!gift) {
      throw new NotFoundException("Gift not found");
    }
    return { message: "Gift deleted successfully" };
  }
}
