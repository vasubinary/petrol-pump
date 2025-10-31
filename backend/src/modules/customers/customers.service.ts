import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { Customer, CustomerDocument } from '../../schemas/customer.schema';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';
import { GetCustomersQueryDto } from './dto/get-customers-query.dto';

@Injectable()
export class CustomersService {
  constructor(
    @InjectModel(Customer.name) private customerModel: Model<CustomerDocument>,
  ) {}

  async create(createCustomerDto: CreateCustomerDto) {
    // Check if customer already exists
    const existingCustomer = await this.customerModel.findOne({ 
      phone: createCustomerDto.phone 
    });
    if (existingCustomer) {
      throw new ConflictException('Customer already exists with this phone number');
    }

    // Check email uniqueness if provided
    if (createCustomerDto.email) {
      const existingEmail = await this.customerModel.findOne({ 
        email: createCustomerDto.email 
      });
      if (existingEmail) {
        throw new ConflictException('Customer already exists with this email');
      }
    }

    const customer = new this.customerModel(createCustomerDto);
    return customer.save();
  }

  async findAll(query: GetCustomersQueryDto) {
    const { page = 1, limit = 10, search } = query;
    const skip = (page - 1) * limit;

    const filter: any = {};
    if (search) {
      filter.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const [customers, total] = await Promise.all([
      this.customerModel
        .find(filter)
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 })
        .exec(),
      this.customerModel.countDocuments(filter),
    ]);

    return {
      customers,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string) {
    const customer = await this.customerModel.findById(id);
    if (!customer) {
      throw new NotFoundException('Customer not found');
    }
    return customer;
  }

  async update(id: string, updateCustomerDto: UpdateCustomerDto) {
    // Check email uniqueness if provided
    if (updateCustomerDto.email) {
      const existingEmail = await this.customerModel.findOne({ 
        email: updateCustomerDto.email,
        _id: { $ne: id }
      });
      if (existingEmail) {
        throw new ConflictException('Customer already exists with this email');
      }
    }

    const customer = await this.customerModel.findByIdAndUpdate(
      id,
      updateCustomerDto,
      { new: true }
    );

    if (!customer) {
      throw new NotFoundException('Customer not found');
    }

    return customer;
  }

  async remove(id: string) {
    const customer = await this.customerModel.findByIdAndDelete(id);
    if (!customer) {
      throw new NotFoundException('Customer not found');
    }
    return { message: 'Customer deleted successfully' };
  }
}
