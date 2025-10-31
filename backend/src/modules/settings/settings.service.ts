import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { Setting, SettingDocument } from '../../schemas/setting.schema';
import { CreateSettingDto } from './dto/create-setting.dto';
import { UpdateSettingDto } from './dto/update-setting.dto';

@Injectable()
export class SettingsService {
  constructor(
    @InjectModel(Setting.name) private settingModel: Model<SettingDocument>,
  ) {}

  async findAll() {
    const settings = await this.settingModel.find({}).sort({ key: 1 });
    
    // Convert settings to key-value object
    const settingsObject = settings.reduce((acc, setting) => {
      let parsedValue: any = setting.value;
      
      // Parse value based on type
      switch (setting.type) {
        case 'number':
          parsedValue = parseFloat(setting.value);
          break;
        case 'boolean':
          parsedValue = setting.value === 'true';
          break;
        case 'json':
          try {
            parsedValue = JSON.parse(setting.value);
          } catch (error) {
            parsedValue = setting.value;
          }
          break;
        default:
          parsedValue = setting.value;
      }
      
      acc[setting.key] = parsedValue;
      return acc;
    }, {} as Record<string, any>);

    return { settings: settingsObject };
  }

  async create(createSettingDto: CreateSettingDto) {
    let stringValue = createSettingDto.value;
    
    // Convert value to string based on type
    switch (createSettingDto.type) {
      case 'number':
        stringValue = createSettingDto.value.toString();
        break;
      case 'boolean':
        stringValue = createSettingDto.value.toString();
        break;
      case 'json':
        stringValue = JSON.stringify(createSettingDto.value);
        break;
      default:
        stringValue = createSettingDto.value.toString();
    }

    const setting = new this.settingModel({
      key: createSettingDto.key,
      value: stringValue,
      type: createSettingDto.type,
    });

    return setting.save();
  }

  async update(key: string, updateSettingDto: UpdateSettingDto) {
    let stringValue = updateSettingDto.value;
    
    // Convert value to string based on type
    switch (updateSettingDto.type) {
      case 'number':
        stringValue = updateSettingDto.value.toString();
        break;
      case 'boolean':
        stringValue = updateSettingDto.value.toString();
        break;
      case 'json':
        stringValue = JSON.stringify(updateSettingDto.value);
        break;
      default:
        stringValue = updateSettingDto.value.toString();
    }

    const setting = await this.settingModel.findOneAndUpdate(
      { key },
      { value: stringValue, type: updateSettingDto.type },
      { upsert: true, new: true }
    );

    return setting;
  }

  async getSystemInfo() {
    const [
      totalUsers,
      totalCustomers,
      totalPumps,
      totalTransactions,
      systemUptime,
      memoryUsage,
    ] = await Promise.all([
      this.settingModel.countDocuments({ key: 'total_users' }),
      this.settingModel.countDocuments({ key: 'total_customers' }),
      this.settingModel.countDocuments({ key: 'total_pumps' }),
      this.settingModel.countDocuments({ key: 'total_transactions' }),
      process.uptime(),
      process.memoryUsage(),
    ]);

    const systemInfo = {
      totalUsers,
      totalCustomers,
      totalPumps,
      totalTransactions,
      systemUptime: Math.floor(systemUptime),
      memoryUsage: {
        rss: Math.round(memoryUsage.rss / 1024 / 1024), // MB
        heapTotal: Math.round(memoryUsage.heapTotal / 1024 / 1024), // MB
        heapUsed: Math.round(memoryUsage.heapUsed / 1024 / 1024), // MB
        external: Math.round(memoryUsage.external / 1024 / 1024), // MB
      },
      nodeVersion: process.version,
      platform: process.platform,
      arch: process.arch,
      environment: process.env.NODE_ENV,
    };

    return { systemInfo };
  }
}
