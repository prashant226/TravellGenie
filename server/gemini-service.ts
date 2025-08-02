import { GoogleGenAI } from "@google/genai";
import type { insertItinerarySchema } from "@shared/schema";
import type { z } from "zod";

type ItineraryRequest = z.infer<typeof insertItinerarySchema>;

// Initialize Gemini with API key
const genAI = process.env.GEMINI_API_KEY ? new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
}) : null;

export async function generateItineraryWithGemini(request: ItineraryRequest) {
  if (!genAI) {
    throw new Error('Gemini API key not configured');
  }

  const durationNum = request.duration.includes('3') ? 3 : request.duration.includes('2') ? 2 : 1;
  const budgetRange = request.budget === 'low' ? '₹1000-2000' : request.budget === 'medium' ? '₹2000-5000' : '₹5000+';

  const prompt = `Create 2 different authentic travel itineraries for ${request.currentLocation} with real places, actual restaurants, and genuine attractions.

Requirements:
- Starting location: ${request.currentLocation}
- Budget: ${budgetRange} per person
- People: ${request.peopleCount}
- Duration: ${durationNum} day(s)
- Interests: ${request.interests.join(', ')}
- Range: ${request.explorationRange}km from current location
- Travel hours per day: ${request.travelHours}

CRITICAL: Use only REAL places that exist in ${request.currentLocation}. Include:
- Actual restaurant names with real addresses
- Real temples, monuments, and attractions
- Authentic local businesses and markets
- Real distances and travel times
- Genuine costs based on current prices

Generate 2 different themed itineraries:
1. Heritage & Culture focused
2. Nature & Food focused

Format as JSON array with this exact structure:
[
  {
    "id": 1,
    "title": "Heritage & Culture - Day Trip from ${request.currentLocation}",
    "summary": "Cultural exploration ~ Real highlights ~ ${budgetRange}",
    "totalDays": ${durationNum},
    "estimatedBudget": "${budgetRange}",
    "days": [
      {
        "day": 1,
        "title": "🗓 Cultural Heritage Tour",
        "description": "Authentic cultural exploration",
        "totalDistance": "XX km total",
        "activities": [
          {
            "time": "🕓 7:00 AM",
            "type": "breakfast",
            "name": "REAL RESTAURANT NAME",
            "description": "Specific dishes and specialties",
            "location": "📍 Real Address, ${request.currentLocation}",
            "duration": "1 hour",
            "cost": "₹XXX-XXX"
          }
        ]
      }
    ]
  },
  {
    "id": 2,
    "title": "Nature & Food - Day Trip from ${request.currentLocation}",
    "summary": "Nature exploration + Food tour ~ Real places ~ ${budgetRange}",
    "totalDays": ${durationNum},
    "estimatedBudget": "${budgetRange}",
    "days": [
      {
        "day": 1,
        "title": "🗓 Nature & Culinary Adventure",
        "description": "Nature spots and authentic food",
        "totalDistance": "XX km total",
        "activities": [
          {
            "time": "🕓 8:00 AM",
            "type": "activity",
            "name": "REAL NATURE SPOT/PARK NAME",
            "description": "What you can do there",
            "location": "📍 Real Location, ${request.currentLocation}",
            "duration": "2 hours",
            "cost": "₹XXX-XXX"
          }
        ]
      }
    ]
  }
]

Generate authentic itineraries with real places that people can actually visit in ${request.currentLocation}.`;

  try {
    const model = genAI.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [
        {
          role: "user",
          parts: [{ text: prompt }]
        }
      ],
      config: {
        responseMimeType: "application/json"
      }
    });

    const response = await model;
    const content = response.text;
    
    if (!content) {
      throw new Error('No content received from Gemini');
    }

    console.log('✅ Gemini generated authentic itinerary for:', request.currentLocation);
    const parsedResponse = JSON.parse(content);
    
    // Ensure we return an array of itineraries
    if (Array.isArray(parsedResponse)) {
      return parsedResponse;
    } else if (parsedResponse.itineraries && Array.isArray(parsedResponse.itineraries)) {
      return parsedResponse.itineraries;
    } else {
      // If single itinerary returned, wrap in array
      return [parsedResponse];
    }

  } catch (error: any) {
    console.error('Gemini API Error:', error);
    throw new Error(`Failed to generate authentic itinerary: ${error.message}`);
  }
}