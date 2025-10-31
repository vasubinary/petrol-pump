import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";

import { Pump, PumpDocument } from "../../schemas/pump.schema";
import { CreatePumpDto } from "./dto/create-pump.dto";
import { UpdatePumpDto } from "./dto/update-pump.dto";
import { UpdatePumpStatusDto } from "./dto/update-pump-status.dto";
import { UpdatePumpLevelDto } from "./dto/update-pump-level.dto";

@Injectable()
export class PumpsService {
  constructor(@InjectModel(Pump.name) private pumpModel: Model<PumpDocument>) {}

  async create(createPumpDto: CreatePumpDto) {
    console.log("🔧 Backend: Creating pump with data:", createPumpDto);
    const pump = new this.pumpModel(createPumpDto);
    const savedPump = await pump.save();
    console.log("🔧 Backend: Pump created successfully:", savedPump);
    return savedPump;
  }

  async findAll(query: any) {
    const { page = 1, limit = 10, status, fuelType } = query;
    const skip = (page - 1) * limit;

    const filter: any = {};
    if (status) filter.status = status;
    if (fuelType) filter.fuelType = fuelType;

    const [pumps, total] = await Promise.all([
      this.pumpModel
        .find(filter)
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 })
        .exec(),
      this.pumpModel.countDocuments(filter),
    ]);

    return {
      pumps,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string) {
    const pump = await this.pumpModel.findById(id);
    if (!pump) {
      throw new NotFoundException("Pump not found");
    }
    return pump;
  }

  async update(id: string, updatePumpDto: UpdatePumpDto) {
    console.log("🔧 Backend: Pumps service - Updating pump with ID:", id);
    console.log("🔧 Backend: Pumps service - Update data:", updatePumpDto);

    try {
      const pump = await this.pumpModel.findByIdAndUpdate(id, updatePumpDto, {
        new: true,
      });

      if (!pump) {
        console.log("❌ Backend: Pump not found with ID:", id);
        throw new NotFoundException("Pump not found");
      }

      console.log("✅ Backend: Pump updated successfully:", pump);
      return pump;
    } catch (error) {
      console.error("❌ Backend: Error updating pump:", error);
      throw error;
    }
  }

  async updateStatus(id: string, updatePumpStatusDto: UpdatePumpStatusDto) {
    console.log("🔧 Backend: Updating pump status for ID:", id);
    console.log("🔧 Backend: New status:", updatePumpStatusDto.status);

    const pump = await this.pumpModel.findByIdAndUpdate(
      id,
      { status: updatePumpStatusDto.status },
      { new: true }
    );

    if (!pump) {
      console.log("❌ Backend: Pump not found with ID:", id);
      throw new NotFoundException("Pump not found");
    }

    console.log("✅ Backend: Pump status updated successfully:", pump);
    return pump;
  }

  async updateLevel(id: string, updatePumpLevelDto: UpdatePumpLevelDto) {
    const pump = await this.pumpModel.findById(id);
    if (!pump) {
      throw new NotFoundException("Pump not found");
    }

    if (updatePumpLevelDto.currentLevel > pump.capacity) {
      throw new Error("Current level cannot exceed pump capacity");
    }

    const updatedPump = await this.pumpModel.findByIdAndUpdate(
      id,
      { currentLevel: updatePumpLevelDto.currentLevel },
      { new: true }
    );

    return updatedPump;
  }

  async remove(id: string) {
    const pump = await this.pumpModel.findByIdAndDelete(id);
    if (!pump) {
      throw new NotFoundException("Pump not found");
    }
    return { message: "Pump deleted successfully" };
  }
}
