import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { Reward, RewardDocument } from '../../schemas/reward.schema';
import { Customer, CustomerDocument } from '../../schemas/customer.schema';
import { Transaction, TransactionDocument } from '../../schemas/transaction.schema';
import { CreateRewardDto } from './dto/create-reward.dto';
import { UpdateRewardDto } from './dto/update-reward.dto';
import { RedeemRewardDto } from './dto/redeem-reward.dto';

@Injectable()
export class RewardsService {
  constructor(
    @InjectModel(Reward.name) private rewardModel: Model<RewardDocument>,
    @InjectModel(Customer.name) private customerModel: Model<CustomerDocument>,
    @InjectModel(Transaction.name) private transactionModel: Model<TransactionDocument>,
  ) {}

  async create(createRewardDto: CreateRewardDto, userId: string) {
    // Check if customer exists
    const customer = await this.customerModel.findById(createRewardDto.customerId);
    if (!customer) {
      throw new NotFoundException('Customer not found');
    }

    const reward = new this.rewardModel({
      ...createRewardDto,
      userId,
    });

    const savedReward = await reward.save();

    // Update customer's total points
    await this.customerModel.findByIdAndUpdate(createRewardDto.customerId, {
      $inc: { totalPoints: createRewardDto.points },
    });

    return savedReward.populate('customerId', 'firstName lastName phone');
  }

  async findAll(query: any) {
    const { page = 1, limit = 10, type, isRedeemed, customerId } = query;
    const skip = (page - 1) * limit;

    const filter: any = {};
    if (type) filter.type = type;
    if (isRedeemed !== undefined) filter.isRedeemed = isRedeemed === 'true';
    if (customerId) filter.customerId = customerId;

    const [rewards, total] = await Promise.all([
      this.rewardModel
        .find(filter)
        .populate('customerId', 'firstName lastName phone')
        .populate('transactionId', 'transactionId totalAmount')
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 })
        .exec(),
      this.rewardModel.countDocuments(filter),
    ]);

    return {
      rewards,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string) {
    const reward = await this.rewardModel
      .findById(id)
      .populate('customerId', 'firstName lastName phone email')
      .populate('transactionId', 'transactionId totalAmount createdAt')
      .populate('userId', 'firstName lastName email');

    if (!reward) {
      throw new NotFoundException('Reward not found');
    }

    return reward;
  }

  async update(id: string, updateRewardDto: UpdateRewardDto) {
    const existingReward = await this.rewardModel.findById(id);
    if (!existingReward) {
      throw new NotFoundException('Reward not found');
    }

    if (existingReward.isRedeemed) {
      throw new BadRequestException('Cannot update redeemed reward');
    }

    const reward = await this.rewardModel.findByIdAndUpdate(
      id,
      updateRewardDto,
      { new: true }
    ).populate('customerId', 'firstName lastName phone');

    return reward;
  }

  async redeem(id: string, redeemRewardDto: RedeemRewardDto) {
    const reward = await this.rewardModel.findById(id);
    if (!reward) {
      throw new NotFoundException('Reward not found');
    }

    if (reward.isRedeemed) {
      throw new BadRequestException('Reward already redeemed');
    }

    if (reward.expiresAt && new Date() > reward.expiresAt) {
      throw new BadRequestException('Reward has expired');
    }

    const redeemedAt = redeemRewardDto.redeemedAt ? new Date(redeemRewardDto.redeemedAt) : new Date();

    const updatedReward = await this.rewardModel.findByIdAndUpdate(
      id,
      { 
        isRedeemed: true, 
        redeemedAt 
      },
      { new: true }
    ).populate('customerId', 'firstName lastName phone');

    return updatedReward;
  }

  async getStats() {
    const [
      totalRewards,
      redeemedRewards,
      expiredRewards,
      totalPoints,
      rewardsByType,
    ] = await Promise.all([
      this.rewardModel.countDocuments(),
      this.rewardModel.countDocuments({ isRedeemed: true }),
      this.rewardModel.countDocuments({
        isRedeemed: false,
        expiresAt: { $lt: new Date() },
      }),
      this.rewardModel.aggregate([
        { $match: { isRedeemed: false } },
        { $group: { _id: null, total: { $sum: '$points' } } },
      ]),
      this.rewardModel.aggregate([
        {
          $group: {
            _id: '$type',
            count: { $sum: 1 },
            totalPoints: { $sum: '$points' },
          },
        },
      ]),
    ]);

    return {
      totalRewards,
      redeemedRewards,
      expiredRewards,
      activeRewards: totalRewards - redeemedRewards - expiredRewards,
      totalPoints: totalPoints[0]?.total || 0,
      rewardsByType,
    };
  }
}
