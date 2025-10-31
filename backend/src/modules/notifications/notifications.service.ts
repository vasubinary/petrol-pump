import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { Notification, NotificationDocument, NotificationType } from '../../schemas/notification.schema';
import { CreateNotificationDto } from './dto/create-notification.dto';

@Injectable()
export class NotificationsService {
  constructor(
    @InjectModel(Notification.name) private notificationModel: Model<NotificationDocument>,
  ) {}

  async create(createNotificationDto: CreateNotificationDto) {
    const notification = new this.notificationModel(createNotificationDto);
    return notification.save();
  }

  async findAll(query: any, userId: string) {
    const { page = 1, limit = 10, type, isRead } = query;
    const skip = (page - 1) * limit;

    const filter: any = {
      $or: [
        { userId },
        { userId: null }, // System notifications
      ],
    };

    if (type) filter.type = type;
    if (isRead !== undefined) filter.isRead = isRead === 'true';

    const [notifications, total] = await Promise.all([
      this.notificationModel
        .find(filter)
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 })
        .exec(),
      this.notificationModel.countDocuments(filter),
    ]);

    return {
      notifications,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string, userId: string) {
    const notification = await this.notificationModel.findOne({
      _id: id,
      $or: [
        { userId },
        { userId: null },
      ],
    });

    if (!notification) {
      throw new NotFoundException('Notification not found');
    }

    return notification;
  }

  async markAsRead(id: string, userId: string) {
    const notification = await this.notificationModel.findOneAndUpdate(
      {
        _id: id,
        $or: [
          { userId },
          { userId: null },
        ],
      },
      { isRead: true },
      { new: true }
    );

    if (!notification) {
      throw new NotFoundException('Notification not found');
    }

    return notification;
  }

  async markAllAsRead(userId: string) {
    await this.notificationModel.updateMany(
      {
        $or: [
          { userId },
          { userId: null },
        ],
        isRead: false,
      },
      { isRead: true }
    );

    return { message: 'All notifications marked as read' };
  }

  async remove(id: string, userId: string) {
    const notification = await this.notificationModel.findOneAndDelete({
      _id: id,
      $or: [
        { userId },
        { userId: null },
      ],
    });

    if (!notification) {
      throw new NotFoundException('Notification not found');
    }

    return { message: 'Notification deleted successfully' };
  }
}
