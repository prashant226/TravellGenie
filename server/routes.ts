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
        - Current location (starting point): ${validatedData.currentLocation}
        - Budget: ${validatedData.budget}
        - Number of people: ${validatedData.peopleCount}
        - Duration: ${validatedData.duration}
        - Interests: ${validatedData.interests.join(', ')}
        - Exploration range: ${validatedData.explorationRange}km from current location
        - Daily travel hours: ${validatedData.travelHours}
        
        Important: Suggest specific real destinations near ${validatedData.currentLocation} within ${validatedData.explorationRange}km range. Include real place names, restaurants, temples, viewpoints, and activities. Calculate actual distances and travel times. Use real locations only.
        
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
        
        // Generate realistic demo itinerary based on current location
        const isFromBangalore = validatedData.currentLocation.toLowerCase().includes('bangalore') || validatedData.currentLocation.toLowerCase().includes('bengaluru');
        const isFromMumbai = validatedData.currentLocation.toLowerCase().includes('mumbai');
        const isFromDelhi = validatedData.currentLocation.toLowerCase().includes('delhi');
        
        if (isFromBangalore) {
          generatedItinerary = {
            title: `${durationNum}-Day Adventure from ${validatedData.currentLocation}`,
            summary: `${validatedData.interests.join(' + ')} exploration ~ 60-65 km one way ~ Budget: ₹${validatedData.budget === 'low' ? '1000-1500' : validatedData.budget === 'medium' ? '2000-3000' : '4000+'} ~ Best for: ${validatedData.peopleCount === '1' ? 'Solo' : validatedData.peopleCount === '2' ? 'Couples' : 'Friends'}`,
            totalDays: durationNum,
            estimatedBudget: `₹${validatedData.budget === 'low' ? '1000-1500' : validatedData.budget === 'medium' ? '2000-3000' : '4000+'}`,
            days: Array.from({ length: durationNum }, (_, i) => ({
              day: i + 1,
              title: i === 0 ? `🗓 Full-Day Nandi Hills Adventure` : `Day ${i + 1} - Nearby Exploration`,
              description: i === 0 ? `Adventure + Nature + Food exploration from ${validatedData.currentLocation}` : `Continued exploration`,
              totalDistance: "~60-65 km one way",
              activities: i === 0 ? [
                {
                  time: "4:30 AM",
                  type: "preparation",
                  name: "🕓 Wake up & get ready",
                  description: "Wear layered clothes (can be chilly). Carry water, power bank, cap, sunglasses, ID, camera",
                  location: validatedData.currentLocation,
                  duration: "1 hour",
                  cost: "₹0"
                },
                {
                  time: "5:30 AM",
                  type: "travel",
                  name: "🕕 Leave " + validatedData.currentLocation,
                  description: "Use your own bike/car or book Zoomcar/Ola Outstation. Avoid waiting for autos or cabs in early hours",
                  location: "From " + validatedData.currentLocation,
                  duration: "1 hour",
                  cost: validatedData.budget === 'low' ? "₹300-500" : "₹500-800"
                },
                {
                  time: "6:30 AM",
                  type: "activity",
                  name: "🕖 Reach Nandi Hills",
                  description: "Buy entry ticket (~₹20). Watch sunrise from the top viewpoint (breathtaking). Explore Tipu's Drop, Tipu's Summer Residence. Light walk or photography",
                  location: "📍 Nandi Hills, Chikkaballapur",
                  duration: "2 hours",
                  cost: "₹20-50"
                },
                {
                  time: "8:30 AM",
                  type: "breakfast",
                  name: "🕣 Breakfast at Indian Paratha Company",
                  description: "📍 Near Nandi Hills entrance. Open-air café, beautiful view. Must-try: Cheese aloo paratha, lassi",
                  location: "📍 Near Nandi Hills entrance",
                  duration: "1.5 hours",
                  cost: "₹300-400 for 2"
                },
                {
                  time: "10:00 AM",
                  type: "activity",
                  name: "🕙 Visit Bhoga Nandeeshwara Temple",
                  description: "📍 ~5 km from Nandi Hills. Ancient 9th-century temple with stunning architecture. Peaceful and spiritual",
                  location: "📍 Bhoga Nandeeshwara Temple, Nandi Village",
                  duration: "2 hours",
                  cost: "₹0 (donations optional)"
                },
                {
                  time: "12:00 PM",
                  type: "activity",
                  name: "🕛 Optional: Cycling or nature walk",
                  description: "Rent a cycle locally or just explore the area. Or just relax in the fields nearby. Light snacks from a nearby stall if hungry",
                  location: "📍 Nandi foothills area",
                  duration: "2 hours",
                  cost: "₹100-200"
                },
                {
                  time: "2:00 PM",
                  type: "travel",
                  name: "🕒 Return journey to Bangalore",
                  description: "Head back towards the city",
                  location: "From Nandi Hills",
                  duration: "1.5 hours",
                  cost: "₹300-500"
                },
                {
                  time: "3:30 PM",
                  type: "lunch",
                  name: "🕓 Stop at Hebbal/Manyata for meal",
                  description: "Options: Hatti Kaapi (simple South Indian coffee), Empire Restaurant (for quick biryani or kebab)",
                  location: "📍 Hebbal/Manyata area",
                  duration: "1 hour",
                  cost: "₹300-500 for 2"
                },
                {
                  time: "5:00 PM",
                  type: "activity",
                  name: `🕔 Back in ${validatedData.currentLocation}`,
                  description: "Relax with a walk at Sankey Tank or have juice at Hallimane",
                  location: "📍 " + validatedData.currentLocation,
                  duration: "1 hour",
                  cost: "₹50-100"
                }
              ] : [
                {
                  time: "9:00 AM",
                  type: "activity",
                  name: "Local Exploration",
                  description: "Explore nearby attractions",
                  location: "Near " + validatedData.currentLocation,
                  duration: "3 hours",
                  cost: "₹500-1000"
                }
              ]
            }))
          };
        } else {
          // Generic template for other cities
          generatedItinerary = {
            title: `${durationNum}-Day Adventure from ${validatedData.currentLocation}`,
            summary: `A wonderful ${durationNum}-day trip exploring nearby destinations with ${validatedData.interests.join(', ')} activities`,
            totalDays: durationNum,
            estimatedBudget: validatedData.budget === 'low' ? '₹2,000-5,000' : validatedData.budget === 'medium' ? '₹5,000-15,000' : '₹15,000+',
            days: Array.from({ length: durationNum }, (_, i) => ({
              day: i + 1,
              title: `Exploring from ${validatedData.currentLocation} - Day ${i + 1}`,
              description: `Full day of ${validatedData.interests[0] || 'sightseeing'} activities`,
              totalDistance: "25-50 km",
              activities: [
                {
                  time: "8:00 AM",
                  type: "breakfast",
                  name: "Local Breakfast Spot",
                  description: "Traditional breakfast at a popular local restaurant",
                  location: `Near ${validatedData.currentLocation}`,
                  duration: "1 hour",
                  cost: validatedData.budget === 'low' ? "₹200" : validatedData.budget === 'medium' ? "₹400" : "₹800"
                },
                {
                  time: "10:00 AM",
                  type: "activity",
                  name: `${validatedData.interests[0] || 'Sightseeing'} Activity`,
                  description: `Experience the best of ${validatedData.interests[0] || 'local culture'} in the area`,
                  location: `Popular destination near ${validatedData.currentLocation}`,
                  duration: "3 hours",
                  cost: validatedData.budget === 'low' ? "₹500" : validatedData.budget === 'medium' ? "₹1,000" : "₹2,000"
                },
                {
                  time: "1:00 PM",
                  type: "lunch",
                  name: "Local Restaurant",
                  description: "Authentic local cuisine with great atmosphere",
                  location: `Near ${validatedData.currentLocation}`,
                  duration: "1.5 hours",
                  cost: validatedData.budget === 'low' ? "₹300" : validatedData.budget === 'medium' ? "₹600" : "₹1,200"
                }
              ]
            }))
          };
        }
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
