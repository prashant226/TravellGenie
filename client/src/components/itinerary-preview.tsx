import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Clock, MapPin, Users, Calendar, Download } from "lucide-react";
import { useLocation } from "wouter";
import PricingPlans from "@/components/pricing-plans";
import type { Itinerary } from "@shared/schema";

interface ItineraryPreviewProps {
  itineraryId: string;
}

export default function ItineraryPreview({ itineraryId }: ItineraryPreviewProps) {
  const [, setLocation] = useLocation();
  const [showPricing, setShowPricing] = useState(false);
  const [selectedItinerary, setSelectedItinerary] = useState(0);

  const { data: itinerary, isLoading } = useQuery({
    queryKey: ["/api/itinerary", itineraryId],
    enabled: !!itineraryId,
  }) as { data: Itinerary | undefined, isLoading: boolean };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!itinerary) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h3 className="text-2xl font-bold text-gray-900 mb-4">Itinerary not found</h3>
          <Button onClick={() => setLocation("/")}>Go back home</Button>
        </div>
      </div>
    );
  }

  const generatedData = itinerary?.generatedItineraries || [];

  const handleProceedToPayment = () => {
    setShowPricing(true);
  };

  if (showPricing) {
    return <PricingPlans itineraryId={itineraryId} />;
  }

  return (
    <section className="py-16 bg-gray-50 min-h-screen">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h3 className="text-3xl font-bold text-gray-900 mb-4">Your Personalized Itineraries</h3>
          <p className="text-gray-600">Choose from {Array.isArray(generatedData) ? generatedData.length : 1} AI-generated trip options</p>
        </div>

        {/* Multiple Itinerary Selection */}
        {Array.isArray(generatedData) && generatedData.length > 1 && (
          <div className="mb-8">
            <div className="flex justify-center space-x-4">
              {generatedData.map((itineraryOption: any, index: number) => (
                <Button
                  key={index}
                  variant={selectedItinerary === index ? "default" : "outline"}
                  onClick={() => setSelectedItinerary(index)}
                  className="px-6 py-3"
                >
                  Option {index + 1}: {itineraryOption.title?.split(' from ')[0] || `Plan ${index + 1}`}
                </Button>
              ))}
            </div>
          </div>
        )}

        {/* Trip Summary */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="grid md:grid-cols-4 gap-4">
              <div className="flex items-center space-x-2">
                <MapPin className="text-primary w-5 h-5" />
                <div>
                  <div className="text-sm text-gray-600">Starting from</div>
                  <div className="font-medium">{itinerary.currentLocation}</div>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Calendar className="text-primary w-5 h-5" />
                <div>
                  <div className="text-sm text-gray-600">Duration</div>
                  <div className="font-medium">{Array.isArray(generatedData) ? (generatedData[selectedItinerary] as any)?.totalDays || itinerary?.duration : (generatedData as any)?.totalDays || itinerary?.duration} days</div>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Users className="text-primary w-5 h-5" />
                <div>
                  <div className="text-sm text-gray-600">People</div>
                  <div className="font-medium">{itinerary.peopleCount}</div>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-primary">💰</span>
                <div>
                  <div className="text-sm text-gray-600">Budget</div>
                  <div className="font-medium capitalize">{itinerary.budget}</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Interests */}
        <div className="mb-8">
          <h4 className="text-lg font-semibold mb-3">Your Interests</h4>
          <div className="flex flex-wrap gap-2">
            {itinerary?.interests?.map((interest: string) => (
              <Badge key={interest} variant="secondary" className="capitalize">
                {interest}
              </Badge>
            )) || []}
          </div>
        </div>

        {/* Current Selected Itinerary Details */}
        {Array.isArray(generatedData) && generatedData[selectedItinerary] && (
          <Card className="mb-8">
            <CardContent className="p-6">
              <h4 className="text-xl font-semibold mb-3">{generatedData[selectedItinerary].title}</h4>
              <p className="text-gray-600 mb-4">{generatedData[selectedItinerary].summary}</p>
              <div className="text-sm text-gray-500">
                Estimated Budget: <span className="font-medium text-gray-700">{generatedData[selectedItinerary].estimatedBudget}</span>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Day-wise Itinerary */}
        <div className="space-y-8 mb-16">
          {(Array.isArray(generatedData) ? (generatedData[selectedItinerary] as any)?.days : (generatedData as any)?.days)?.map((day: any, index: number) => (
            <Card key={index} className="overflow-hidden">
              <div className="gradient-primary text-white p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-2xl font-bold">Day {day.day}</h4>
                    <p className="text-blue-100">{day.title}</p>
                  </div>
                  {day.totalDistance && (
                    <div className="text-right">
                      <div className="text-sm text-blue-100">Distance</div>
                      <div className="text-lg font-semibold">{day.totalDistance}</div>
                    </div>
                  )}
                </div>
              </div>

              <CardContent className="p-6">
                <div className="space-y-6">
                  {day.activities?.map((activity: any, actIndex: number) => (
                    <div key={actIndex} className="flex items-start space-x-4">
                      <div className="flex-shrink-0 w-20 text-center">
                        <Badge 
                          variant={activity.type === 'breakfast' || activity.type === 'lunch' || activity.type === 'dinner' 
                            ? 'default' 
                            : activity.type === 'travel' 
                            ? 'secondary' 
                            : 'outline'
                          }
                          className="px-3 py-1 text-sm font-medium"
                        >
                          {activity.time}
                        </Badge>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-start space-x-4">
                          <img 
                            src={getActivityImage(activity.type, activity.name)} 
                            alt={activity.name}
                            className="w-20 h-16 object-cover rounded-lg"
                          />
                          <div>
                            <h5 className="font-semibold text-gray-900">{activity.name}</h5>
                            <p className="text-gray-600 text-sm">{activity.description}</p>
                            <div className="flex items-center text-sm text-gray-500 mt-1 space-x-4">
                              {activity.location && (
                                <div className="flex items-center">
                                  <MapPin className="w-3 h-3 mr-1" />
                                  {activity.location}
                                </div>
                              )}
                              {activity.duration && (
                                <div className="flex items-center">
                                  <Clock className="w-3 h-3 mr-1" />
                                  {activity.duration}
                                </div>
                              )}
                              {activity.cost && (
                                <div className="flex items-center">
                                  <span className="mr-1">₹</span>
                                  {activity.cost}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Call to Action */}
        <div className="text-center">
          <Card className="max-w-2xl mx-auto">
            <CardContent className="p-8">
              <h4 className="text-2xl font-bold text-gray-900 mb-4">Ready to get your complete itinerary?</h4>
              <p className="text-gray-600 mb-8">This is just a preview! Get the full detailed PDF with maps, contact information, booking links, and more.</p>
              
              <Button 
                onClick={handleProceedToPayment}
                size="lg"
                className="w-full gradient-primary"
              >
                <Download className="mr-2 w-5 h-5" />
                Download Complete Itinerary
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}

function getActivityImage(type: string, name: string): string {
  // Stock photos for different activity types
  const imageMap: Record<string, string> = {
    breakfast: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=300&h=200",
    lunch: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=300&h=200",
    dinner: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=300&h=200",
    activity: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=300&h=200",
    adventure: "https://images.unsplash.com/photo-1551632811-561732d1e306?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=300&h=200",
    nature: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=300&h=200",
    travel: "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=300&h=200",
  };
  
  return imageMap[type] || imageMap.activity;
}
