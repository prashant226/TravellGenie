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

  // Parse duration properly - extract number from duration string
  const durationMatch = request.duration.match(/(\d+)/);
  const durationNum = durationMatch ? parseInt(durationMatch[1]) : 1;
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

Generate 2 different themed itineraries with ${durationNum} days each:
1. Heritage & Culture focused
2. Nature & Food focused

CRITICAL: Create exactly ${durationNum} days for each itinerary. Each day must have 6-8 activities with proper timing.

Format as JSON array with this exact structure:
[
  {
    "id": 1,
    "title": "Heritage & Culture - ${durationNum} Day Trip from ${request.currentLocation}",
    "summary": "Cultural exploration ~ Real highlights ~ ${budgetRange}",
    "totalDays": ${durationNum},
    "estimatedBudget": "${budgetRange}",
    "days": [
      ${Array.from({length: durationNum}, (_, i) => `{
        "day": ${i + 1},
        "title": "🗓 Day ${i + 1} - Cultural Heritage",
        "description": "Day ${i + 1} cultural exploration activities",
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
          },
          {
            "time": "🕘 9:00 AM",
            "type": "activity",
            "name": "REAL CULTURAL SITE",
            "description": "Historical significance and activities",
            "location": "📍 Real Location, ${request.currentLocation}",
            "duration": "2 hours",
            "cost": "₹XXX-XXX"
          }
        ]
      }`).join(',\n      ')}
    ]
  },
  {
    "id": 2,
    "title": "Nature & Food - ${durationNum} Day Trip from ${request.currentLocation}",
    "summary": "Nature exploration + Food tour ~ Real places ~ ${budgetRange}",
    "totalDays": ${durationNum},
    "estimatedBudget": "${budgetRange}",
    "days": [
      ${Array.from({length: durationNum}, (_, i) => `{
        "day": ${i + 1},
        "title": "🗓 Day ${i + 1} - Nature & Food",
        "description": "Day ${i + 1} nature and culinary activities",
        "totalDistance": "XX km total",
        "activities": [
          {
            "time": "🕓 8:00 AM",
            "type": "activity",
            "name": "REAL NATURE SPOT",
            "description": "Natural attractions and activities",
            "location": "📍 Real Location, ${request.currentLocation}",
            "duration": "2 hours",
            "cost": "₹XXX-XXX"
          },
          {
            "time": "🕙 10:30 AM",
            "type": "breakfast",
            "name": "REAL LOCAL FOOD PLACE",
            "description": "Local specialties and dishes",
            "location": "📍 Real Address, ${request.currentLocation}",
            "duration": "1 hour",
            "cost": "₹XXX-XXX"
          }
        ]
      }`).join(',\n      ')}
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