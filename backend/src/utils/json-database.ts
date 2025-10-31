import * as fs from 'fs';
import * as path from 'path';

export class JsonDatabase {
  private dbPath: string;

  constructor() {
    this.dbPath = path.join(__dirname, '../../database.json');
  }

  private readDatabase(): any {
    try {
      const data = fs.readFileSync(this.dbPath, 'utf8');
      return JSON.parse(data);
    } catch (error) {
      console.error('Error reading database:', error);
      return { users: [], customers: [], pumps: [], transactions: [], gifts: [], rewards: [], giftRedemptions: [] };
    }
  }

  private writeDatabase(data: any): void {
    try {
      fs.writeFileSync(this.dbPath, JSON.stringify(data, null, 2));
    } catch (error) {
      console.error('Error writing database:', error);
    }
  }

  // User operations
  async createUser(userData: any): Promise<any> {
    const db = this.readDatabase();
    const newId = (db.users.length + 1).toString();
    const user = {
      id: newId,
      ...userData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    db.users.push(user);
    this.writeDatabase(db);
    return user;
  }

  async findUserByEmail(email: string): Promise<any> {
    const db = this.readDatabase();
    return db.users.find((user: any) => user.email === email);
  }

  async findUserById(id: string): Promise<any> {
    const db = this.readDatabase();
    return db.users.find((user: any) => user.id === id);
  }

  async updateUser(id: string, updateData: any): Promise<any> {
    const db = this.readDatabase();
    const userIndex = db.users.findIndex((user: any) => user.id === id);
    if (userIndex !== -1) {
      db.users[userIndex] = {
        ...db.users[userIndex],
        ...updateData,
        updatedAt: new Date().toISOString()
      };
      this.writeDatabase(db);
      return db.users[userIndex];
    }
    return null;
  }

  async getAllUsers(): Promise<any[]> {
    const db = this.readDatabase();
    return db.users;
  }

  // Customer operations
  async createCustomer(customerData: any): Promise<any> {
    const db = this.readDatabase();
    const newId = (db.customers.length + 1).toString();
    const customer = {
      id: newId,
      ...customerData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    db.customers.push(customer);
    this.writeDatabase(db);
    return customer;
  }

  async findCustomerByEmail(email: string): Promise<any> {
    const db = this.readDatabase();
    return db.customers.find((customer: any) => customer.email === email);
  }

  async getAllCustomers(): Promise<any[]> {
    const db = this.readDatabase();
    return db.customers;
  }

  // Transaction operations
  async createTransaction(transactionData: any): Promise<any> {
    const db = this.readDatabase();
    const newId = (db.transactions.length + 1).toString();
    const transaction = {
      id: newId,
      ...transactionData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    db.transactions.push(transaction);
    this.writeDatabase(db);
    return transaction;
  }

  async getAllTransactions(): Promise<any[]> {
    const db = this.readDatabase();
    return db.transactions;
  }

  // Gift operations
  async getAllGifts(): Promise<any[]> {
    const db = this.readDatabase();
    return db.gifts;
  }

  async createGiftRedemption(redemptionData: any): Promise<any> {
    const db = this.readDatabase();
    const newId = (db.giftRedemptions.length + 1).toString();
    const redemption = {
      id: newId,
      ...redemptionData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    db.giftRedemptions.push(redemption);
    this.writeDatabase(db);
    return redemption;
  }

  async getAllGiftRedemptions(): Promise<any[]> {
    const db = this.readDatabase();
    return db.giftRedemptions;
  }

  // Pump operations
  async getAllPumps(): Promise<any[]> {
    const db = this.readDatabase();
    return db.pumps;
  }
}

export const jsonDb = new JsonDatabase();
