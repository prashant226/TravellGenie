import { type User, type InsertUser, type Itinerary, type InsertItinerary, type Payment, type InsertPayment } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  createItinerary(itinerary: InsertItinerary & { generatedItineraries: any }): Promise<Itinerary>;
  getItinerary(id: string): Promise<Itinerary | undefined>;
  
  createPayment(payment: InsertPayment): Promise<Payment>;
  updatePaymentStatus(id: string, status: string, stripePaymentIntentId?: string): Promise<Payment | undefined>;
  getPayment(id: string): Promise<Payment | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private itineraries: Map<string, Itinerary>;
  private payments: Map<string, Payment>;

  constructor() {
    this.users = new Map();
    this.itineraries = new Map();
    this.payments = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async createItinerary(data: InsertItinerary & { generatedItineraries: any }): Promise<Itinerary> {
    const id = randomUUID();
    const itinerary: Itinerary = {
      ...data,
      id,
      userId: null,
      createdAt: new Date(),
    };
    this.itineraries.set(id, itinerary);
    return itinerary;
  }

  async getItinerary(id: string): Promise<Itinerary | undefined> {
    return this.itineraries.get(id);
  }

  async createPayment(insertPayment: InsertPayment): Promise<Payment> {
    const id = randomUUID();
    const payment: Payment = {
      ...insertPayment,
      id,
      stripePaymentIntentId: null,
      status: "pending",
      createdAt: new Date(),
    };
    this.payments.set(id, payment);
    return payment;
  }

  async updatePaymentStatus(id: string, status: string, stripePaymentIntentId?: string): Promise<Payment | undefined> {
    const payment = this.payments.get(id);
    if (payment) {
      payment.status = status;
      if (stripePaymentIntentId) {
        payment.stripePaymentIntentId = stripePaymentIntentId;
      }
      this.payments.set(id, payment);
    }
    return payment;
  }

  async getPayment(id: string): Promise<Payment | undefined> {
    return this.payments.get(id);
  }
}

export const storage = new MemStorage();
