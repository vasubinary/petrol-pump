import * as fs from "fs";
import * as path from "path";

export class DatabaseService {
  private dataPath: string;

  constructor() {
    this.dataPath = path.join(__dirname, "../data/database.json");
  }

  private readData(): any {
    try {
      const data = fs.readFileSync(this.dataPath, "utf8");
      return JSON.parse(data);
    } catch (error) {
      console.error("Error reading database:", error);
      return {
        users: [],
        pumps: [],
        transactions: [],
        rewards: [],
      };
    }
  }

  private writeData(data: any): void {
    try {
      fs.writeFileSync(this.dataPath, JSON.stringify(data, null, 2));
    } catch (error) {
      console.error("Error writing database:", error);
    }
  }

  // Users
  getUsers(): any[] {
    const data = this.readData();
    return data.users || [];
  }

  createUser(user: any): any {
    const data = this.readData();
    const newUser = {
      ...user,
      id: `user_${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    data.users.push(newUser);
    this.writeData(data);
    return newUser;
  }

  updateUser(id: string, updates: any): any {
    const data = this.readData();
    const userIndex = data.users.findIndex((u: any) => u.id === id);
    if (userIndex !== -1) {
      data.users[userIndex] = {
        ...data.users[userIndex],
        ...updates,
        updatedAt: new Date().toISOString(),
      };
      this.writeData(data);
      return data.users[userIndex];
    }
    return null;
  }

  deleteUser(id: string): boolean {
    const data = this.readData();
    const userIndex = data.users.findIndex((u: any) => u.id === id);
    if (userIndex !== -1) {
      data.users.splice(userIndex, 1);
      this.writeData(data);
      return true;
    }
    return false;
  }

  // Pumps
  getPumps(): any[] {
    const data = this.readData();
    return data.pumps || [];
  }

  createPump(pump: any): any {
    const data = this.readData();
    const newPump = {
      ...pump,
      id: data.pumps.length + 1,
      customerCount: 0,
    };
    data.pumps.push(newPump);
    this.writeData(data);
    return newPump;
  }

  updatePump(id: number, updates: any): any {
    const data = this.readData();
    const pumpIndex = data.pumps.findIndex((p: any) => p.id === id);
    if (pumpIndex !== -1) {
      data.pumps[pumpIndex] = { ...data.pumps[pumpIndex], ...updates };
      this.writeData(data);
      return data.pumps[pumpIndex];
    }
    return null;
  }

  // Transactions
  getTransactions(): any[] {
    const data = this.readData();
    return data.transactions || [];
  }

  createTransaction(transaction: any): any {
    const data = this.readData();
    const newTransaction = {
      ...transaction,
      id: `transaction_${Date.now()}`,
      timestamp: new Date().toISOString(),
    };
    data.transactions.push(newTransaction);
    this.writeData(data);
    return newTransaction;
  }

  // Rewards
  getRewards(): any[] {
    const data = this.readData();
    return data.rewards || [];
  }

  createReward(reward: any): any {
    const data = this.readData();
    const newReward = {
      ...reward,
      id: `reward_${Date.now()}`,
    };
    data.rewards.push(newReward);
    this.writeData(data);
    return newReward;
  }
}
