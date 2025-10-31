// Database utility file for MongoDB with Mongoose
// This is a temporary fix to resolve import errors

export const connectDatabase = async () => {
  // Database connection is handled by MongooseModule in app.module.ts
  console.log("Database connection handled by MongooseModule");
};

// Mock prisma object for compatibility with existing controllers
// In a real implementation, you would replace these with Mongoose models
export const prisma = {
  user: {
    findUnique: async (params: any) => {
      console.log("Mock prisma.user.findUnique called with:", params);
      if (params.where.email === "admin@example.com") {
        return {
          id: "1",
          email: "admin@example.com",
          password:
            "$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J/8KzK4K2", // admin123
          firstName: "Admin",
          lastName: "User",
          role: "Admin",
          status: "ACTIVE",
          lastLogin: new Date(),
        };
      }
      if (params.where.email === "admin@test.com") {
        return {
          id: "2",
          email: "admin@test.com",
          password:
            "$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J/8KzK4K2", // admin123
          firstName: "Test",
          lastName: "Admin",
          role: "Admin",
          status: "ACTIVE",
          lastLogin: new Date(),
        };
      }
      if (params.where.email === "admin@myfuel.com") {
        return {
          id: "3",
          email: "admin@myfuel.com",
          password:
            "$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J/8KzK4K2", // admin123
          firstName: "MyFuel",
          lastName: "Admin",
          role: "Admin",
          status: "ACTIVE",
          lastLogin: new Date(),
        };
      }
      return null;
    },
    create: async (params: any) => {
      console.log("Mock prisma.user.create called with:", params);
      return { id: "new-user-id", ...params.data };
    },
    update: async (params: any) => {
      console.log("Mock prisma.user.update called with:", params);
      return { id: params.where.id, ...params.data };
    },
    count: async (params: any = {}) => {
      console.log("Mock prisma.user.count called with:", params);
      return 5;
    },
    findMany: async (params: any) => {
      console.log("Mock prisma.user.findMany called with:", params);
      return [
        {
          id: "1",
          name: "Mock User 1",
          email: "mock1@example.com",
          role: "Employee",
          status: "Active",
          lastLogin: "2024-01-01",
          assignedPumps: [1, 2],
        },
        {
          id: "2",
          name: "Mock User 2",
          email: "mock2@example.com",
          role: "Supervisor",
          status: "Active",
          lastLogin: "2024-01-02",
          assignedPumps: [],
        },
      ];
    },
    delete: async (params: any) => {
      console.log("Mock prisma.user.delete called with:", params);
      return { id: params.where.id };
    },
  },
  pump: {
    findUnique: async (params: any) => {
      console.log("Mock prisma.pump.findUnique called with:", params);
      return {
        id: params.where.id,
        name: `Mock Pump ${params.where.id}`,
        fuelType: "Petrol",
        status: "Active",
        level: 75,
        efficiency: 90,
        capacity: 1000,
        currentLevel: 750,
        pricePerLiter: 85.5,
      };
    },
    findMany: async (params: any) => {
      console.log("Mock prisma.pump.findMany called with:", params);
      return [
        {
          id: "1",
          name: "Pump 1",
          fuelType: "Petrol",
          status: "Active",
          level: 75,
          efficiency: 90,
          currentLevel: 750,
          capacity: 1000,
        },
        {
          id: "2",
          name: "Pump 2",
          fuelType: "Diesel",
          status: "Active",
          level: 60,
          efficiency: 85,
          currentLevel: 600,
          capacity: 1000,
        },
        {
          id: "3",
          name: "Pump 3",
          fuelType: "CNG",
          status: "Maintenance",
          level: 0,
          efficiency: 95,
          currentLevel: 0,
          capacity: 1000,
        },
      ];
    },
    update: async (params: any) => {
      console.log("Mock prisma.pump.update called with:", params);
      return { id: params.where.id, ...params.data };
    },
    count: async (params: any = {}) => {
      console.log("Mock prisma.pump.count called with:", params);
      return 3;
    },
    create: async (params: any) => {
      console.log("Mock prisma.pump.create called with:", params);
      return { id: "new-pump-id", ...params.data };
    },
    delete: async (params: any) => {
      console.log("Mock prisma.pump.delete called with:", params);
      return { id: params.where.id, name: `Mock Pump ${params.where.id}` };
    },
  },
  customer: {
    count: async (params: any = {}) => {
      console.log("Mock prisma.customer.count called with:", params);
      return 10;
    },
    findMany: async (params: any) => {
      console.log("Mock prisma.customer.findMany called with:", params);
      return [
        {
          id: "1",
          name: "John Doe",
          firstName: "John",
          lastName: "Doe",
          email: "john@example.com",
          phone: "+1234567890",
          status: "ACTIVE",
          createdAt: new Date(),
          totalPoints: 150,
          transactions: [
            { id: "1", totalAmount: 1000 },
            { id: "2", totalAmount: 1500 },
          ],
          _count: { transactions: 2 },
        },
        {
          id: "2",
          name: "Jane Smith",
          firstName: "Jane",
          lastName: "Smith",
          email: "jane@example.com",
          phone: "+1234567891",
          status: "ACTIVE",
          createdAt: new Date(),
          totalPoints: 200,
          transactions: [{ id: "3", totalAmount: 2000 }],
          _count: { transactions: 1 },
        },
      ];
    },
    findUnique: async (params: any) => {
      console.log("Mock prisma.customer.findUnique called with:", params);
      if (
        params.where.id === "1" ||
        params.where.email === "john@example.com"
      ) {
        return {
          id: "1",
          name: "John Doe",
          firstName: "John",
          lastName: "Doe",
          email: "john@example.com",
          phone: "+1234567890",
          status: "ACTIVE",
          createdAt: new Date(),
          totalPoints: 150,
        };
      }
      return null;
    },
    create: async (params: any) => {
      console.log("Mock prisma.customer.create called with:", params);
      return { id: "new-customer-id", ...params.data };
    },
    update: async (params: any) => {
      console.log("Mock prisma.customer.update called with:", params);
      return { id: params.where.id, ...params.data };
    },
    delete: async (params: any) => {
      console.log("Mock prisma.customer.delete called with:", params);
      return { id: params.where.id, phone: "+1234567890", name: "John Doe" };
    },
  },
  pumpTransaction: {
    count: async (params: any = {}) => {
      console.log("Mock prisma.pumpTransaction.count called with:", params);
      return 50;
    },
    findMany: async (params: any) => {
      console.log("Mock prisma.pumpTransaction.findMany called with:", params);
      return [
        {
          id: "1",
          transactionId: "TXN-1",
          pumpId: "1",
          customerId: "1",
          fuelType: "Petrol",
          quantity: 25.5,
          price: 85.5,
          totalAmount: 2179.25,
          status: "COMPLETED",
          timestamp: new Date("2024-01-15T10:30:00Z"),
          paymentMethod: "CARD",
          pricePerLiter: 85.5,
          receiptNumber: "RCP-1",
          createdAt: new Date("2024-01-15T10:30:00Z"),
          pump: { name: "Pump 1", location: "Station A", currentLevel: 750 },
          customer: { name: "John Doe", email: "john@example.com" },
          user: { name: "John Operator", email: "operator@example.com" },
        },
        {
          id: "2",
          transactionId: "TXN-2",
          pumpId: "2",
          customerId: "2",
          fuelType: "Diesel",
          quantity: 30.0,
          price: 78.25,
          totalAmount: 2347.5,
          status: "COMPLETED",
          timestamp: new Date("2024-01-15T11:45:00Z"),
          paymentMethod: "CASH",
          pricePerLiter: 78.25,
          receiptNumber: "RCP-2",
          createdAt: new Date("2024-01-15T11:45:00Z"),
          pump: { name: "Pump 2", location: "Station A", currentLevel: 600 },
          customer: { name: "Jane Smith", email: "jane@example.com" },
          user: { name: "Jane Operator", email: "jane.operator@example.com" },
        },
      ];
    },
    findUnique: async (params: any) => {
      console.log(
        "Mock prisma.pumpTransaction.findUnique called with:",
        params
      );
      return {
        id: params.where.id,
        transactionId: `TXN-${params.where.id}`,
        pumpId: "1",
        customerId: "1",
        fuelType: "Petrol",
        quantity: 25.5,
        price: 85.5,
        totalAmount: 2179.25,
        status: "COMPLETED",
        timestamp: new Date("2024-01-15T10:30:00Z"),
        paymentMethod: "CARD",
        pricePerLiter: 85.5,
        receiptNumber: `RCP-${params.where.id}`,
        createdAt: new Date("2024-01-15T10:30:00Z"),
        pump: { name: "Pump 1", location: "Station A", currentLevel: 750 },
        customer: { name: "John Doe", email: "john@example.com" },
        user: { name: "John Operator", email: "operator@example.com" },
      };
    },
    create: async (params: any) => {
      console.log("Mock prisma.pumpTransaction.create called with:", params);
      return { id: "new-transaction-id", ...params.data };
    },
    update: async (params: any) => {
      console.log("Mock prisma.pumpTransaction.update called with:", params);
      return { id: params.where.id, ...params.data };
    },
    aggregate: async (params: any) => {
      console.log("Mock prisma.pumpTransaction.aggregate called with:", params);
      return {
        _sum: { totalAmount: 50000 },
        _avg: { totalAmount: 2500 },
        _count: { id: 20 },
      };
    },
    groupBy: async (params: any) => {
      console.log("Mock prisma.pumpTransaction.groupBy called with:", params);
      return [
        {
          fuelType: "Petrol",
          _sum: { totalAmount: 30000 },
          _count: { id: 15 },
        },
        {
          fuelType: "Diesel",
          _sum: { totalAmount: 20000 },
          _count: { id: 10 },
        },
      ];
    },
  },
  reward: {
    findUnique: async (params: any) => {
      console.log("Mock prisma.reward.findUnique called with:", params);
      return null;
    },
    findMany: async (params: any) => {
      console.log("Mock prisma.reward.findMany called with:", params);
      return [];
    },
    update: async (params: any) => {
      console.log("Mock prisma.reward.update called with:", params);
      return { id: params.where.id, ...params.data };
    },
    count: async (params: any = {}) => {
      console.log("Mock prisma.reward.count called with:", params);
      return 0;
    },
    aggregate: async (params: any) => {
      console.log("Mock prisma.reward.aggregate called with:", params);
      return { _sum: { points: 0 } };
    },
    groupBy: async (params: any) => {
      console.log("Mock prisma.reward.groupBy called with:", params);
      return [];
    },
    create: async (params: any) => {
      console.log("Mock prisma.reward.create called with:", params);
      return { id: "new-reward-id", ...params.data };
    },
  },
  systemSettings: {
    findMany: async (params: any) => {
      console.log("Mock prisma.systemSettings.findMany called with:", params);
      return [];
    },
    upsert: async (params: any) => {
      console.log("Mock prisma.systemSettings.upsert called with:", params);
      return { id: "new-setting-id", ...params.create };
    },
  },
  notification: {
    findMany: async (params: any) => {
      console.log("Mock prisma.notification.findMany called with:", params);
      return [
        {
          id: "1",
          title: "System Alert",
          message: "Pump 1 needs maintenance",
          type: "WARNING",
          isRead: false,
          createdAt: new Date(),
        },
        {
          id: "2",
          title: "Transaction Complete",
          message: "Transaction #123 completed successfully",
          type: "INFO",
          isRead: true,
          createdAt: new Date(),
        },
      ];
    },
    count: async (params: any) => {
      console.log("Mock prisma.notification.count called with:", params);
      return 2;
    },
    findFirst: async (params: any) => {
      console.log("Mock prisma.notification.findFirst called with:", params);
      return {
        id: "1",
        title: "System Alert",
        message: "Pump 1 needs maintenance",
        type: "WARNING",
        isRead: false,
        createdAt: new Date(),
      };
    },
    create: async (params: any) => {
      console.log("Mock prisma.notification.create called with:", params);
      return { id: "new-notification-id", ...params.data };
    },
    update: async (params: any) => {
      console.log("Mock prisma.notification.update called with:", params);
      return { id: params.where.id, ...params.data };
    },
    updateMany: async (params: any) => {
      console.log("Mock prisma.notification.updateMany called with:", params);
      return { count: 2 };
    },
    delete: async (params: any) => {
      console.log("Mock prisma.notification.delete called with:", params);
      return { id: params.where.id };
    },
  },
};
