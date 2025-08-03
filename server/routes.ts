import type { Express } from "express";
import { createServer, type Server } from "http";
import OpenAI from "openai";
import { storage } from "./storage";
import { insertItinerarySchema, insertPaymentSchema } from "@shared/schema";
import { generateItineraryWithGemini } from "./gemini-service";
import { getActivityImages, UnsplashImage } from "./unsplash-service";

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

      if (process.env.GEMINI_API_KEY) {
        // Use Gemini AI for authentic real-time generation
        console.log('🤖 Generating Gemini-powered itinerary for:', validatedData.currentLocation);
        generatedItinerary = await generateItineraryWithGemini(validatedData);
        
        // Enhance with real-time images from Unsplash
        if (process.env.UNSPLASH_ACCESS_KEY && generatedItinerary.days) {
          console.log('📸 Fetching real-time images from Unsplash...');
          try {
            // Extract all activities from all days
            const allActivities: Array<{ name: string; type: string }> = [];
            generatedItinerary.days.forEach((day: any) => {
              day.activities?.forEach((activity: any) => {
                allActivities.push({
                  name: activity.name || '',
                  type: activity.type || 'activity'
                });
              });
            });

            // Fetch images for all activities
            const imageMap = await getActivityImages(allActivities, validatedData.currentLocation);
            
            // Add images to activities
            generatedItinerary.days.forEach((day: any) => {
              day.activities?.forEach((activity: any) => {
                const key = `${activity.name}-${activity.type}`;
                const image = imageMap.get(key);
                if (image) {
                  activity.image = {
                    url: image.url,
                    alt: image.alt,
                    photographer: image.photographer
                  };
                }
              });
            });
            
            console.log(`✅ Added ${imageMap.size} real-time images to itinerary`);
          } catch (error) {
            console.warn('⚠️ Could not fetch Unsplash images:', error);
          }
        }
      } else {
        // Demo mode - generate sample itinerary
        const durationNum = validatedData.duration.includes('3') ? 3 : validatedData.duration.includes('2') ? 2 : 1;
        
        // Generate realistic demo itinerary based on current location
        const location = validatedData.currentLocation.toLowerCase();
        const isFromBangalore = location.includes('bangalore') || location.includes('bengaluru') || location.includes('blr');
        const isFromMumbai = location.includes('mumbai') || location.includes('bombay');
        const isFromDelhi = location.includes('delhi') || location.includes('new delhi');
        const isFromPune = location.includes('pune');
        const isFromChennai = location.includes('chennai') || location.includes('madras');
        const isFromHyderabad = location.includes('hyderabad');
        const isFromKolkata = location.includes('kolkata') || location.includes('calcutta');
        
        // Create location-based itinerary generator
        const createLocationItineraries = (locationData: any) => {
          return [
            {
              id: 1,
              title: locationData.option1.title,
              summary: locationData.option1.summary,
              totalDays: durationNum,
              estimatedBudget: locationData.budgetRange,
              days: locationData.option1.days
            },
            {
              id: 2,
              title: locationData.option2.title,
              summary: locationData.option2.summary,
              totalDays: durationNum,
              estimatedBudget: locationData.budgetRange,
              days: locationData.option2.days
            }
          ];
        };

        const budgetRange = validatedData.budget === 'low' ? '₹1000-2000' : validatedData.budget === 'medium' ? '₹2000-5000' : '₹5000+';
        
        if (isFromBangalore) {
          generatedItinerary = createLocationItineraries({
            budgetRange,
            option1: {
              title: `🏔️ Nandi Hills Adventure from ${validatedData.currentLocation}`,
              summary: `Nature + Adventure ~ 60 km ~ Early morning sunrise trip ~ ${budgetRange}`,
              days: [{
                day: 1,
                title: "🗓 Nandi Hills Sunrise & Temple Tour",
                description: `Adventure + Nature + Food exploration from ${validatedData.currentLocation}`,
                totalDistance: "~60 km one way",
                activities: [
                  {
                    time: "4:30 AM", type: "preparation", name: "🕓 Wake up & get ready",
                    description: "Wear layered clothes. Carry water, power bank, cap, sunglasses, ID, camera",
                    location: validatedData.currentLocation, duration: "30 min", cost: "₹0"
                  },
                  {
                    time: "5:30 AM", type: "travel", name: "🕕 Leave " + validatedData.currentLocation,
                    description: "Bike/car or book Zoomcar/Ola. Avoid early hour autos",
                    location: "From " + validatedData.currentLocation, duration: "1 hour", cost: "₹400-800"
                  },
                  {
                    time: "6:30 AM", type: "activity", name: "🕖 Nandi Hills Sunrise",
                    description: "Entry ticket ₹20. Sunrise viewpoint. Explore Tipu's Drop & Summer Residence",
                    location: "📍 Nandi Hills, Chikkaballapur", duration: "2 hours", cost: "₹20-50"
                  },
                  {
                    time: "8:30 AM", type: "breakfast", name: "🕣 Indian Paratha Company",
                    description: "Open-air café, mountain view. Try: Cheese aloo paratha, lassi",
                    location: "📍 Near Nandi Hills entrance", duration: "1.5 hours", cost: "₹300-400"
                  },
                  {
                    time: "10:00 AM", type: "activity", name: "🕙 Bhoga Nandeeshwara Temple",
                    description: "Ancient 9th-century temple, stunning architecture",
                    location: "📍 Nandi Village (5km from hills)", duration: "1.5 hours", cost: "₹0"
                  },
                  {
                    time: "12:00 PM", type: "activity", name: "🕛 Nature walk & cycling",
                    description: "Rent cycle or explore foothills. Local snacks available",
                    location: "📍 Nandi foothills", duration: "2 hours", cost: "₹100-200"
                  },
                  {
                    time: "2:30 PM", type: "travel", name: "🕞 Return journey",
                    description: "Head back to Bangalore", location: "From Nandi Hills", duration: "1 hour", cost: "₹400-800"
                  },
                  {
                    time: "4:00 PM", type: "lunch", name: "🕟 Hebbal Food Stop",
                    description: "Hatti Kaapi or Empire Restaurant for biryani",
                    location: "📍 Hebbal/Manyata", duration: "1 hour", cost: "₹300-500"
                  }
                ]
              }]
            },
            option2: {
              title: `🏛️ Mysore Palace Day Trip from ${validatedData.currentLocation}`,
              summary: `Culture + History ~ 150 km ~ Royal palace & gardens ~ ${budgetRange}`,
              days: [{
                day: 1,
                title: "🗓 Mysore Royal Heritage Tour",
                description: `Cultural exploration of Mysore's royal heritage`,
                totalDistance: "~150 km one way",
                activities: [
                  {
                    time: "6:00 AM", type: "travel", name: "🕕 Depart for Mysore",
                    description: "Train (Shatabdi) or car. Book advance tickets",
                    location: "From " + validatedData.currentLocation, duration: "3 hours", cost: "₹200-1000"
                  },
                  {
                    time: "9:30 AM", type: "activity", name: "🕘 Mysore Palace",
                    description: "Magnificent Indo-Saracenic palace. Audio guide available",
                    location: "📍 Mysore Palace, Mysore", duration: "2 hours", cost: "₹70-200"
                  },
                  {
                    time: "12:00 PM", type: "lunch", name: "🕛 RRR Restaurant",
                    description: "Famous for Mysore pak and traditional South Indian thali",
                    location: "📍 Gandhi Square, Mysore", duration: "1 hour", cost: "₹300-500"
                  },
                  {
                    time: "1:30 PM", type: "activity", name: "🕜 Brindavan Gardens",
                    description: "Musical fountain show (evening). Beautiful botanical gardens",
                    location: "📍 KRS Dam, Srirangapatna", duration: "2.5 hours", cost: "₹30-100"
                  },
                  {
                    time: "4:30 PM", type: "activity", name: "🕟 Chamundi Hills",
                    description: "Chamundeshwari Temple, city panoramic views",
                    location: "📍 Chamundi Hills, Mysore", duration: "1.5 hours", cost: "₹0-50"
                  },
                  {
                    time: "7:00 PM", type: "travel", name: "🕖 Return to Bangalore",
                    description: "Train or car journey back", location: "From Mysore", duration: "3 hours", cost: "₹200-1000"
                  }
                ]
              }]
            }
          });
        } else if (isFromMumbai) {
          generatedItinerary = createLocationItineraries({
            budgetRange,
            option1: {
              title: `🏖️ Lonavala Hill Station from ${validatedData.currentLocation}`,
              summary: `Nature + Adventure ~ 85 km ~ Monsoon waterfalls & caves ~ ${budgetRange}`,
              days: [{
                day: 1,
                title: "🗓 Lonavala Nature & Adventure",
                description: `Hill station exploration with waterfalls and caves`,
                totalDistance: "~85 km one way",
                activities: [
                  {
                    time: "7:00 AM", type: "travel", name: "🕖 Mumbai to Lonavala",
                    description: "Train from CST or car via Mumbai-Pune highway",
                    location: "From " + validatedData.currentLocation, duration: "2 hours", cost: "₹100-500"
                  },
                  {
                    time: "9:30 AM", type: "activity", name: "🕘 Bhushi Dam",
                    description: "Scenic waterfall spot, great for photos during monsoon",
                    location: "📍 Bhushi Dam, Lonavala", duration: "2 hours", cost: "₹0"
                  },
                  {
                    time: "12:00 PM", type: "lunch", name: "🕛 Rama Krishna Restaurant",
                    description: "Famous for vada pav and Maharashtrian thali",
                    location: "📍 Lonavala Market", duration: "1 hour", cost: "₹200-400"
                  },
                  {
                    time: "1:30 PM", type: "activity", name: "🕜 Karla Caves",
                    description: "Ancient Buddhist rock-cut caves, archaeological wonder",
                    location: "📍 Karla, near Lonavala", duration: "2 hours", cost: "₹30"
                  },
                  {
                    time: "4:00 PM", type: "activity", name: "🕟 Tiger's Leap Viewpoint",
                    description: "Cliff-top viewpoint shaped like tiger's leap",
                    location: "📍 Tiger Point, Lonavala", duration: "1 hour", cost: "₹0"
                  },
                  {
                    time: "6:00 PM", type: "travel", name: "🕕 Return to Mumbai",
                    description: "Evening train or car journey back",
                    location: "From Lonavala", duration: "2 hours", cost: "₹100-500"
                  }
                ]
              }]
            },
            option2: {
              title: `🏛️ Elephanta Caves from ${validatedData.currentLocation}`,
              summary: `Culture + Heritage ~ 30 km ~ UNESCO World Heritage ferry trip ~ ${budgetRange}`,
              days: [{
                day: 1,
                title: "🗓 Elephanta Caves Heritage Tour",
                description: `UNESCO World Heritage site exploration`,
                totalDistance: "~30 km (ferry journey)",
                activities: [
                  {
                    time: "8:00 AM", type: "travel", name: "🕗 Gateway of India",
                    description: "Reach Gateway of India for ferry booking",
                    location: "📍 Gateway of India, Colaba", duration: "1 hour", cost: "₹50-200"
                  },
                  {
                    time: "9:30 AM", type: "travel", name: "🕘 Ferry to Elephanta",
                    description: "Scenic 1-hour ferry ride across Mumbai harbor",
                    location: "Gateway to Elephanta Island", duration: "1 hour", cost: "₹150"
                  },
                  {
                    time: "11:00 AM", type: "activity", name: "🕚 Elephanta Caves",
                    description: "Ancient Hindu cave temples, UNESCO site. Audio guide recommended",
                    location: "📍 Elephanta Island", duration: "2.5 hours", cost: "₹40"
                  },
                  {
                    time: "1:30 PM", type: "lunch", name: "🕜 Island Restaurant",
                    description: "Simple local food on the island",
                    location: "📍 Elephanta Island", duration: "1 hour", cost: "₹300-500"
                  },
                  {
                    time: "3:00 PM", type: "travel", name: "🕞 Return ferry",
                    description: "Ferry back to Gateway of India",
                    location: "From Elephanta Island", duration: "1 hour", cost: "₹150"
                  },
                  {
                    time: "4:30 PM", type: "activity", name: "🕟 Colaba Causeway",
                    description: "Shopping and street food at famous market",
                    location: "📍 Colaba Causeway", duration: "2 hours", cost: "₹200-500"
                  }
                ]
              }]
            }
          });
        } else {
          // Generic template for other Indian locations - 2 different options
          generatedItinerary = [
            {
              id: 1,
              title: `${durationNum}-Day Heritage & Cultural Tour from ${validatedData.currentLocation}`,
              summary: `${validatedData.interests.join(' + ')} ~ Heritage sites & temples ~ ${budgetRange}`,
              totalDays: durationNum,
              estimatedBudget: budgetRange,
              days: [{
                day: 1,
                title: "🗓 Heritage & Spiritual Journey",
                description: "Explore ancient temples, historical sites, and local culture",
                totalDistance: "40-70 km",
                activities: [
                  {
                    time: "7:00 AM", type: "breakfast", name: "🕖 Traditional South Indian Breakfast",
                    description: "Authentic dosa, idli, vada at renowned local restaurant",
                    location: `📍 Famous breakfast spot in ${validatedData.currentLocation}`, duration: "1 hour", cost: "₹150-300"
                  },
                  {
                    time: "9:00 AM", type: "activity", name: `🕘 Ancient Temple Complex`,
                    description: `Visit historic ${validatedData.interests[0] || 'heritage'} temple with intricate architecture`,
                    location: `📍 Historical temple near ${validatedData.currentLocation}`, duration: "2.5 hours", cost: "₹50-150"
                  },
                  {
                    time: "12:30 PM", type: "lunch", name: "🕧 Regional Thali Experience",
                    description: "Complete traditional meal with local specialties and sweets",
                    location: `📍 Heritage restaurant near ${validatedData.currentLocation}`, duration: "1.5 hours", cost: "₹400-700"
                  },
                  {
                    time: "3:00 PM", type: "activity", name: "🕞 Local Art & Craft Center",
                    description: "Traditional handicrafts, pottery, and local artisan workshops",
                    location: `📍 Cultural center in ${validatedData.currentLocation}`, duration: "2 hours", cost: "₹200-500"
                  }
                ]
              }]
            },
            {
              id: 2,
              title: `${durationNum}-Day Nature & Adventure from ${validatedData.currentLocation}`,
              summary: `${validatedData.interests.join(' + ')} ~ Nature trails & scenic spots ~ ${budgetRange}`,
              totalDays: durationNum,
              estimatedBudget: budgetRange,
              days: [{
                day: 1,
                title: "🗓 Nature & Adventure Expedition",
                description: "Outdoor activities, scenic viewpoints, and natural attractions",
                totalDistance: "50-80 km",
                activities: [
                  {
                    time: "6:00 AM", type: "preparation", name: "🕕 Early Morning Start",
                    description: "Prepare for outdoor adventure - water, snacks, comfortable shoes",
                    location: `📍 Starting from ${validatedData.currentLocation}`, duration: "30 minutes", cost: "₹0"
                  },
                  {
                    time: "7:00 AM", type: "travel", name: "🕖 Drive to Nature Spot",
                    description: "Scenic drive to nearby hills or nature reserve",
                    location: `📍 From ${validatedData.currentLocation}`, duration: "1.5 hours", cost: "₹300-600"
                  },
                  {
                    time: "9:00 AM", type: "activity", name: "🕘 Nature Trek & Viewpoint",
                    description: `Guided nature walk, bird watching, panoramic views`,
                    location: `📍 Hill station near ${validatedData.currentLocation}`, duration: "3 hours", cost: "₹200-400"
                  },
                  {
                    time: "1:00 PM", type: "lunch", name: "🕜 Outdoor Picnic Lunch",
                    description: "Fresh air dining with packed local delicacies",
                    location: `📍 Scenic spot near ${validatedData.currentLocation}`, duration: "1 hour", cost: "₹350-550"
                  }
                ]
              }]
            }
          ];
        }
      }
      
      const itinerary = await storage.createItinerary({
        ...validatedData,
        generatedItineraries: generatedItinerary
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

  // Get real-time image for activity
  app.get("/api/activity-image", async (req, res) => {
    try {
      const { activity, type, location } = req.query;
      
      if (!activity) {
        return res.status(400).json({ error: "Activity name is required" });
      }

      if (!process.env.UNSPLASH_ACCESS_KEY) {
        return res.status(503).json({ error: "Unsplash API not configured" });
      }

      const { getActivityImage } = await import("./unsplash-service");
      const image = await getActivityImage(
        activity as string, 
        (type as string) || 'activity', 
        location as string
      );

      if (!image) {
        return res.status(404).json({ error: "No image found" });
      }

      res.json(image);
    } catch (error) {
      console.error("Error fetching activity image:", error);
      res.status(500).json({ error: "Failed to fetch image" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
