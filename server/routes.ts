import type { Express } from "express";
import { createServer, type Server } from "http";
import OpenAI from "openai";
import { storage } from "./storage";
import { insertItinerarySchema, insertPaymentSchema } from "@shared/schema";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = process.env.OPENAI_API_KEY ? new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY
}) : null;

export async function registerRoutes(app: Express): Promise<Server> {
  // Generate AI itinerary
  app.post("/api/generate-itinerary", async (req, res) => {
    try {
      const validatedData = insertItinerarySchema.parse(req.body);
      let generatedItinerary;

      if (openai) {
        // Use real OpenAI API
        const prompt = `Create a detailed travel itinerary based on the following requirements:
        - Starting location: ${validatedData.startLocation}
        - Budget: ${validatedData.budget}
        - Number of people: ${validatedData.peopleCount}
        - Duration: ${validatedData.duration}
        - Interests: ${validatedData.interests.join(', ')}
        - Exploration range: ${validatedData.explorationRange}km
        - Daily travel hours: ${validatedData.travelHours}
        
        Please provide a detailed day-by-day itinerary in JSON format with the following structure:
        {
          "title": "Trip title",
          "summary": "Brief summary",
          "totalDays": number,
          "estimatedBudget": "budget range",
          "days": [
            {
              "day": 1,
              "title": "Day title",
              "description": "Day description",
              "totalDistance": "distance in km",
              "activities": [
                {
                  "time": "HH:MM AM/PM",
                  "type": "breakfast/lunch/dinner/activity/travel",
                  "name": "Activity name",
                  "description": "Activity description",
                  "location": "Location name",
                  "duration": "Duration",
                  "cost": "Estimated cost"
                }
              ]
            }
          ]
        }`;

        const response = await openai.chat.completions.create({
          model: "gpt-4o",
          messages: [
            {
              role: "system",
              content: "You are a professional travel planner. Create detailed, realistic itineraries with accurate locations, timing, and cost estimates. Respond only with valid JSON."
            },
            {
              role: "user",
              content: prompt
            }
          ],
          response_format: { type: "json_object" },
        });

        generatedItinerary = JSON.parse(response.choices[0].message.content || "{}");
      } else {
        // Demo mode - generate sample itinerary
        const durationNum = validatedData.duration.includes('3') ? 3 : validatedData.duration.includes('2') ? 2 : 1;
        
        generatedItinerary = {
          title: `${durationNum}-Day ${validatedData.startLocation} Adventure`,
          summary: `A wonderful ${durationNum}-day trip exploring ${validatedData.startLocation} with ${validatedData.interests.join(', ')} activities`,
          totalDays: durationNum,
          estimatedBudget: validatedData.budget === 'low' ? '₹2,000-5,000' : validatedData.budget === 'medium' ? '₹5,000-15,000' : '₹15,000+',
          days: Array.from({ length: durationNum }, (_, i) => ({
            day: i + 1,
            title: `Exploring ${validatedData.startLocation} - Day ${i + 1}`,
            description: `Full day of ${validatedData.interests[0] || 'sightseeing'} activities`,
            totalDistance: "25 km",
            activities: [
              {
                time: "8:00 AM",
                type: "breakfast",
                name: "Local Breakfast Spot",
                description: "Traditional breakfast at a popular local restaurant",
                location: `Central ${validatedData.startLocation}`,
                duration: "1 hour",
                cost: validatedData.budget === 'low' ? "₹200" : validatedData.budget === 'medium' ? "₹400" : "₹800"
              },
              {
                time: "10:00 AM",
                type: "activity",
                name: `${validatedData.interests[0] || 'Sightseeing'} Activity`,
                description: `Experience the best of ${validatedData.interests[0] || 'local culture'} in the area`,
                location: `Popular ${validatedData.interests[0] || 'tourist'} destination`,
                duration: "3 hours",
                cost: validatedData.budget === 'low' ? "₹500" : validatedData.budget === 'medium' ? "₹1,000" : "₹2,000"
              },
              {
                time: "1:00 PM",
                type: "lunch",
                name: "Local Restaurant",
                description: "Authentic local cuisine with great atmosphere",
                location: `Downtown ${validatedData.startLocation}`,
                duration: "1.5 hours",
                cost: validatedData.budget === 'low' ? "₹300" : validatedData.budget === 'medium' ? "₹600" : "₹1,200"
              },
              {
                time: "3:00 PM",
                type: "activity",
                name: "Afternoon Exploration",
                description: "Discover hidden gems and local attractions",
                location: `${validatedData.startLocation} vicinity`,
                duration: "2 hours",
                cost: validatedData.budget === 'low' ? "₹300" : validatedData.budget === 'medium' ? "₹600" : "₹1,000"
              },
              {
                time: "7:00 PM",
                type: "dinner",
                name: "Evening Dining",
                description: "Delicious dinner with local specialties",
                location: `Popular dining area in ${validatedData.startLocation}`,
                duration: "2 hours",
                cost: validatedData.budget === 'low' ? "₹500" : validatedData.budget === 'medium' ? "₹1,000" : "₹2,000"
              }
            ]
          }))
        };
      }
      
      const itinerary = await storage.createItinerary({
        ...validatedData,
        generatedItinerary
      });

      res.json(itinerary);
    } catch (error: any) {
      console.error("Error generating itinerary:", error);
      res.status(500).json({ 
        message: "Failed to generate itinerary", 
        error: error.message 
      });
    }
  });

  // Get itinerary by ID
  app.get("/api/itinerary/:id", async (req, res) => {
    try {
      const itinerary = await storage.getItinerary(req.params.id);
      if (!itinerary) {
        return res.status(404).json({ message: "Itinerary not found" });
      }
      res.json(itinerary);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching itinerary", error: error.message });
    }
  });

  // Create fake payment (no actual payment processing)
  app.post("/api/create-payment", async (req, res) => {
    try {
      const { itineraryId, plan, email } = req.body;
      
      const planPrices = {
        basic: 49,
        standard: 99,
        premium: 149
      };

      const amount = planPrices[plan as keyof typeof planPrices];
      if (!amount) {
        return res.status(400).json({ message: "Invalid plan selected" });
      }

      const payment = await storage.createPayment({
        itineraryId,
        email,
        plan,
        amount: amount.toString()
      });

      res.json({ 
        paymentId: payment.id,
        success: true
      });
    } catch (error: any) {
      res.status(500).json({ 
        message: "Error creating payment", 
        error: error.message 
      });
    }
  });

  // Complete fake payment
  app.post("/api/complete-payment", async (req, res) => {
    try {
      const { paymentId } = req.body;
      
      const payment = await storage.updatePaymentStatus(paymentId, "completed");
      
      if (payment) {
        res.json({ 
          success: true, 
          paymentId: payment.id,
          itineraryId: payment.itineraryId 
        });
      } else {
        res.status(404).json({ message: "Payment not found" });
      }
    } catch (error: any) {
      res.status(500).json({ 
        message: "Error completing payment", 
        error: error.message 
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
