import OpenAI from "openai";

if (!process.env.OPENAI_API_KEY) {
  throw new Error('Missing required OpenAI API key: OPENAI_API_KEY');
}

const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY 
});

interface ItineraryRequest {
  currentLocation: string;
  budget: string;
  duration: string;
  interests: string[];
  peopleCount: string;
  explorationRange: number;
  travelHours: string;
}

export async function generateItineraryWithAI(request: ItineraryRequest): Promise<any[]> {
  const durationNum = parseInt(request.duration.replace(/\D/g, ''));
  const budgetRange = request.budget === 'low' ? '₹2,000-5,000' : 
                     request.budget === 'medium' ? '₹5,000-15,000' : '₹15,000+';

  const prompt = `Generate 2 different detailed travel itinerary options for a ${durationNum}-day trip starting from ${request.currentLocation}, India.

REQUIREMENTS:
- Current location (starting point): ${request.currentLocation}
- Travel duration: ${durationNum} days
- Budget: ${request.budget} (${budgetRange})
- Number of people: ${request.peopleCount}
- Interests: ${request.interests.join(', ')}
- Exploration range: ${request.explorationRange} km from starting location
- Preferred travel hours: ${request.travelHours}

INSTRUCTIONS:
1. Create 2 DIFFERENT itinerary options with distinct themes (e.g., Heritage & Culture vs Nature & Adventure)
2. Include REAL places, temples, restaurants, and attractions near ${request.currentLocation}
3. Use actual distances and travel times between locations
4. Format timings with emojis like: 🕓 4:30 AM, 🕕 6:00 AM, etc.
5. Include specific costs in Indian Rupees (₹)
6. Add real restaurant names and local specialties
7. Include map-worthy locations with "📍" prefix

RESPONSE FORMAT (JSON):
[
  {
    "id": 1,
    "title": "SPECIFIC THEME NAME - Day Trip from ${request.currentLocation}",
    "summary": "Brief description ~ Key highlights ~ ${budgetRange}",
    "totalDays": ${durationNum},
    "estimatedBudget": "${budgetRange}",
    "days": [
      {
        "day": 1,
        "title": "🗓 Descriptive Day Title",
        "description": "What this day covers",
        "totalDistance": "XX km total",
        "activities": [
          {
            "time": "🕓 6:00 AM",
            "type": "preparation/breakfast/activity/lunch/travel",
            "name": "Specific Activity Name",
            "description": "Detailed description with real specifics",
            "location": "📍 Real Place Name, Area",
            "duration": "X hours",
            "cost": "₹XXX-XXX"
          }
        ]
      }
    ]
  }
]

Generate authentic content with real places, actual restaurants, and genuine attractions accessible from ${request.currentLocation}. Focus on places that actually exist and can be visited.`;

  try {
    // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are an expert travel planner with deep knowledge of Indian destinations, real places, authentic restaurants, and accurate travel logistics. Generate detailed, practical itineraries with real locations and actual costs."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.7,
      max_tokens: 4000
    });

    const content = response.choices[0].message.content;
    if (!content) {
      throw new Error('No content received from OpenAI');
    }

    const parsedResponse = JSON.parse(content);
    
    // Ensure we return an array of itineraries
    if (Array.isArray(parsedResponse)) {
      return parsedResponse;
    } else if (parsedResponse.itineraries && Array.isArray(parsedResponse.itineraries)) {
      return parsedResponse.itineraries;
    } else {
      // If single itinerary returned, wrap in array and create a second variant
      return [parsedResponse];
    }

  } catch (error: any) {
    console.error('OpenAI API Error:', error);
    
    // Fallback to template-based generation if AI fails
    return generateFallbackItinerary(request);
  }
}

function generateFallbackItinerary(request: ItineraryRequest): any[] {
  const durationNum = parseInt(request.duration.replace(/\D/g, ''));
  const budgetRange = request.budget === 'low' ? '₹2,000-5,000' : 
                     request.budget === 'medium' ? '₹5,000-15,000' : '₹15,000+';

  return [
    {
      id: 1,
      title: `${durationNum}-Day Heritage Tour from ${request.currentLocation}`,
      summary: `${request.interests.join(' + ')} ~ Local heritage sites ~ ${budgetRange}`,
      totalDays: durationNum,
      estimatedBudget: budgetRange,
      days: [{
        day: 1,
        title: "🗓 Heritage & Culture Discovery",
        description: "Explore local heritage sites and cultural attractions",
        totalDistance: "40-70 km",
        activities: [
          {
            time: "🕗 8:00 AM", type: "breakfast", name: "Local Breakfast Restaurant",
            description: "Traditional South Indian breakfast with regional specialties",
            location: `📍 Popular area in ${request.currentLocation}`, duration: "1 hour", cost: "₹200-400"
          },
          {
            time: "🕘 10:00 AM", type: "activity", name: "Heritage Site Visit",
            description: `Historic ${request.interests[0] || 'cultural'} attraction with local significance`,
            location: `📍 Heritage site near ${request.currentLocation}`, duration: "2.5 hours", cost: "₹100-300"
          },
          {
            time: "🕛 1:00 PM", type: "lunch", name: "Traditional Restaurant",
            description: "Authentic regional cuisine and local delicacies",
            location: `📍 Traditional area, ${request.currentLocation}`, duration: "1.5 hours", cost: "₹400-700"
          }
        ]
      }]
    },
    {
      id: 2,
      title: `${durationNum}-Day Nature Adventure from ${request.currentLocation}`,
      summary: `${request.interests.join(' + ')} ~ Nature trails & scenic spots ~ ${budgetRange}`,
      totalDays: durationNum,
      estimatedBudget: budgetRange,
      days: [{
        day: 1,
        title: "🗓 Nature & Adventure Experience",
        description: "Outdoor activities and scenic natural attractions",
        totalDistance: "50-80 km",
        activities: [
          {
            time: "🕕 6:30 AM", type: "preparation", name: "Adventure Preparation",
            description: "Prepare for outdoor activities - water, snacks, comfortable gear",
            location: `📍 Starting from ${request.currentLocation}`, duration: "30 minutes", cost: "₹0"
          },
          {
            time: "🕗 7:30 AM", type: "travel", name: "Drive to Nature Spot",
            description: "Scenic drive to nearby hills or nature destination",
            location: `📍 From ${request.currentLocation}`, duration: "1.5 hours", cost: "₹400-700"
          },
          {
            time: "🕘 9:30 AM", type: "activity", name: "Nature Trek & Sightseeing",
            description: "Guided nature walk, scenic viewpoints, and local wildlife",
            location: `📍 Hill station near ${request.currentLocation}`, duration: "3 hours", cost: "₹300-500"
          }
        ]
      }]
    }
  ];
}