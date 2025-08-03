import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Clock, MapPin, Users, Calendar, Download } from "lucide-react";
import { useLocation } from "wouter";
import PricingPlans from "@/components/pricing-plans";
import { generatePDF } from "@/lib/pdf-generator";
import { useToast } from "@/hooks/use-toast";
import type { Itinerary } from "@shared/schema";

interface ItineraryPreviewProps {
  itineraryId: string;
}

export default function ItineraryPreview({ itineraryId }: ItineraryPreviewProps) {
  const [, setLocation] = useLocation();
  const [showPricing, setShowPricing] = useState(false);
  const [selectedItinerary, setSelectedItinerary] = useState(0);
  const { toast } = useToast();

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

  const handleDownload = async () => {
    console.log('Download button clicked');
    console.log('Itinerary data:', itinerary);
    console.log('Generated data:', generatedData);
    console.log('Selected itinerary index:', selectedItinerary);
    
    if (!itinerary) {
      console.error('No itinerary data available');
      toast({
        title: "Download Error", 
        description: "No itinerary data available. Please try again.",
        variant: "destructive",
      });
      return;
    }
    
    try {
      // Create a complete itinerary object with the selected option
      const selectedOption = Array.isArray(generatedData) ? generatedData[selectedItinerary] : generatedData;
      console.log('Selected option:', selectedOption);
      
      const completeItinerary = {
        ...itinerary,
        generatedItinerary: selectedOption
      };
      
      console.log('Complete itinerary for PDF:', completeItinerary);
      
      await generatePDF(completeItinerary, selectedItinerary);
      toast({
        title: "Download Started",
        description: "Your complete itinerary PDF is being downloaded",
      });
    } catch (error) {
      console.error('PDF generation error:', error);
      toast({
        title: "Download Error", 
        description: "Failed to generate PDF. Please try again.",
        variant: "destructive",
      });
    }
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
            <div className="text-center mb-4">
              <h4 className="text-lg font-semibold text-gray-900">Choose Your Preferred Itinerary</h4>
              <p className="text-gray-600 text-sm">Select from {generatedData.length} AI-generated options</p>
              <div className="text-xs text-blue-600 mt-2">Currently showing: Option {selectedItinerary + 1}</div>
            </div>
            <div className="flex justify-center space-x-4 flex-wrap gap-2">
              {generatedData.map((itineraryOption: any, index: number) => (
                <Button
                  key={`option-${index}`}
                  variant={selectedItinerary === index ? "default" : "outline"}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    console.log('Button clicked for option:', index);
                    console.log('Current selectedItinerary:', selectedItinerary);
                    console.log('Itinerary option data:', itineraryOption);
                    setSelectedItinerary(index);
                    console.log('After setSelectedItinerary, new value should be:', index);
                  }}
                  className={`px-6 py-3 transition-all duration-200 cursor-pointer ${
                    selectedItinerary === index 
                      ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg transform scale-105' 
                      : 'hover:shadow-md border-2 border-gray-300 hover:border-blue-400'
                  }`}
                  style={{ 
                    minWidth: '200px',
                    pointerEvents: 'auto'
                  }}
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
            {/* Debug info */}
            <div className="mb-4 p-2 bg-blue-50 rounded text-xs text-blue-700">
              Debug: Selected Option {selectedItinerary + 1} | Total Options: {Array.isArray(generatedData) ? generatedData.length : 1}
            </div>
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
        <div className="space-y-10 mb-16">
          {(Array.isArray(generatedData) ? (generatedData[selectedItinerary] as any)?.days : (generatedData as any)?.days)?.map((day: any, index: number) => (
            <Card key={index} className="overflow-hidden shadow-xl border-0 rounded-3xl bg-gradient-to-br from-white to-gray-50">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-600/90 via-purple-600/90 to-green-600/90"></div>
                <div className="relative bg-[url('https://images.unsplash.com/photo-1488646953014-85cb44e25828?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80')] bg-cover bg-center">
                  <div className="backdrop-blur-sm bg-black/20 p-8">
                    <div className="flex items-center justify-between text-white">
                      <div>
                        <h4 className="text-3xl font-bold mb-2">Day {day.day}</h4>
                        <p className="text-white/90 text-lg">{day.title}</p>
                        {day.description && (
                          <p className="text-white/80 text-sm mt-2 max-w-2xl">{day.description}</p>
                        )}
                      </div>
                      {day.totalDistance && (
                        <div className="text-right glass-card p-4 rounded-2xl">
                          <div className="text-sm text-white/80">Total Distance</div>
                          <div className="text-2xl font-bold text-white">{day.totalDistance}</div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <CardContent className="p-8">
                <div className="space-y-6">
                  {day.activities?.map((activity: any, actIndex: number) => {
                    // Get activity type for styling
                    const activityType = activity.type || 'activity';
                    
                    // Enhanced image selection with multiple fallbacks
                    const getActivityImage = (type: string, name: string) => {
                      const nameStr = (name || '').toLowerCase();
                      const typeStr = (type || '').toLowerCase();
                      
                      // Food & Restaurants (Enhanced with Indian cuisine)
                      if (typeStr.includes('breakfast') || typeStr.includes('lunch') || typeStr.includes('dinner') || 
                          nameStr.includes('restaurant') || nameStr.includes('food') || nameStr.includes('cafe') || 
                          nameStr.includes('dosa') || nameStr.includes('idli') || nameStr.includes('biryani') ||
                          nameStr.includes('hotel') || nameStr.includes('darshini') || nameStr.includes('mess')) {
                        const foodImages = [
                          'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
                          'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
                          'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
                          'https://images.unsplash.com/photo-1627662236458-9d5a11d8e5b8?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
                          'https://images.unsplash.com/photo-1585937421612-70a008356fbe?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
                          'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80'
                        ];
                        return foodImages[Math.floor(Math.random() * foodImages.length)];
                      }
                      
                      // Temples & Heritage (Enhanced with Indian architecture)
                      if (nameStr.includes('temple') || nameStr.includes('heritage') || nameStr.includes('palace') || 
                          nameStr.includes('fort') || nameStr.includes('mosque') || nameStr.includes('church') ||
                          nameStr.includes('mandir') || nameStr.includes('gurdwara') || nameStr.includes('monastery')) {
                        const templeImages = [
                          'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
                          'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
                          'https://images.unsplash.com/photo-1548013146-72479768bada?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
                          'https://images.unsplash.com/photo-1578662996442-48f60103fc96?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
                          'https://images.unsplash.com/photo-1568849676085-51415703900f?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
                          'https://images.unsplash.com/photo-1544635012-6af1a7e9fb93?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80'
                        ];
                        return templeImages[Math.floor(Math.random() * templeImages.length)];
                      }
                      
                      // Nature & Hills (Enhanced with Indian landscapes)
                      if (nameStr.includes('hills') || nameStr.includes('nature') || nameStr.includes('garden') || 
                          nameStr.includes('park') || nameStr.includes('lake') || nameStr.includes('nandi') ||
                          nameStr.includes('botanical') || nameStr.includes('cubbon') || nameStr.includes('lalbagh')) {
                        const natureImages = [
                          'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
                          'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
                          'https://images.unsplash.com/photo-1506197603052-3cc9c3a201bd?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
                          'https://images.unsplash.com/photo-1580582932707-520aed937b7b?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
                          'https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
                          'https://images.unsplash.com/photo-1502780402662-acc01917c4eb?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80'
                        ];
                        return natureImages[Math.floor(Math.random() * natureImages.length)];
                      }
                      
                      // Travel & Transportation
                      if (typeStr.includes('travel') || nameStr.includes('travel') || nameStr.includes('journey') || 
                          nameStr.includes('drive') || nameStr.includes('taxi') || nameStr.includes('bus')) {
                        const travelImages = [
                          'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
                          'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
                          'https://images.unsplash.com/photo-1488646953014-85cb44e25828?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80'
                        ];
                        return travelImages[Math.floor(Math.random() * travelImages.length)];
                      }
                      
                      // Museums & Culture
                      if (nameStr.includes('museum') || nameStr.includes('gallery') || nameStr.includes('art') || 
                          nameStr.includes('cultural') || nameStr.includes('exhibition')) {
                        const cultureImages = [
                          'https://images.unsplash.com/photo-1554907984-15263bfd63bd?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
                          'https://images.unsplash.com/photo-1578662996442-48f60103fc96?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
                          'https://images.unsplash.com/photo-1571115764595-644a1f56a55c?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80'
                        ];
                        return cultureImages[Math.floor(Math.random() * cultureImages.length)];
                      }
                      
                      // Shopping & Markets
                      if (nameStr.includes('shop') || nameStr.includes('market') || nameStr.includes('mall') || 
                          nameStr.includes('bazaar') || nameStr.includes('street')) {
                        const shoppingImages = [
                          'https://images.unsplash.com/photo-1441986300917-64674bd600d8?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
                          'https://images.unsplash.com/photo-1563013544-824ae1b704d3?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
                          'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80'
                        ];
                        return shoppingImages[Math.floor(Math.random() * shoppingImages.length)];
                      }
                      
                      // Default activity images
                      const defaultImages = [
                        'https://images.unsplash.com/photo-1539650116574-75c0c6d73273?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
                        'https://images.unsplash.com/photo-1488646953014-85cb44e25828?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
                        'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80'
                      ];
                      return defaultImages[Math.floor(Math.random() * defaultImages.length)];
                    };

                    // Format time consistently
                    const formatTime = (timeStr?: string) => {
                      if (!timeStr) return '⏰';
                      
                      // Handle various time formats - remove clock emojis
                      const cleanTime = timeStr.replace(/🕐|🕑|🕒|🕓|🕔|🕕|🕖|🕗|🕘|🕙|🕚|🕛|🕜|🕝|🕞|🕟|🕠|🕡|🕢|🕣|🕤|🕥|🕦|🕧/g, '').trim();
                      
                      // If already in proper format, return as is
                      if (cleanTime.match(/^\d{1,2}:\d{2}\s?(AM|PM)$/i)) {
                        return cleanTime.toUpperCase();
                      }
                      
                      // If in 24-hour format, convert to 12-hour
                      const timeMatch = cleanTime.match(/(\d{1,2}):(\d{2})/);
                      if (timeMatch) {
                        const hours = parseInt(timeMatch[1]);
                        const minutes = timeMatch[2];
                        const ampm = hours >= 12 ? 'PM' : 'AM';
                        const displayHours = hours === 0 ? 12 : hours > 12 ? hours - 12 : hours;
                        return `${displayHours}:${minutes} ${ampm}`;
                      }
                      
                      return cleanTime || '⏰';
                    };

                    // Format cost to ensure proper currency display
                    const formatCost = (costStr?: string) => {
                      if (!costStr) return '';
                      
                      // Remove any existing currency symbols to avoid duplication
                      let cleanCost = costStr.replace(/₹/g, '').trim();
                      
                      // Handle range format (e.g., "400-500" or "400 - 500")
                      const rangeMatch = cleanCost.match(/(\d+)\s*[-–]\s*(\d+)/);
                      if (rangeMatch) {
                        return `₹${rangeMatch[1]} - ₹${rangeMatch[2]}`;
                      }
                      
                      // Handle single number (e.g., "400")
                      const singleMatch = cleanCost.match(/(\d+)/);
                      if (singleMatch) {
                        return `₹${singleMatch[1]}`;
                      }
                      
                      // If no number pattern found, add currency symbol to original
                      return costStr.startsWith('₹') ? costStr : `₹${costStr}`;
                    };



                    // Use real-time Unsplash image if available from server
                    const displayImageUrl = activity.image?.url || getActivityImage(activityType, activity.name || '');
                    const imageAlt = activity.image?.alt || activity.name || 'Activity';

                    return (
                      <div key={actIndex} className={`activity-card activity-type-${activityType} p-6 flex items-start space-x-6 bg-white rounded-2xl shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1`}>
                        <div className="flex-shrink-0">
                          <div className="relative">
                            <img 
                              src={displayImageUrl} 
                              alt={imageAlt} 
                              className="w-20 h-20 object-cover rounded-2xl shadow-lg"
                              onError={(e) => {
                                // Multiple fallback images for better reliability
                                const target = e.target as HTMLImageElement;
                                const fallbacks = [
                                  'https://images.unsplash.com/photo-1539650116574-75c0c6d73273?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
                                  'https://images.unsplash.com/photo-1488646953014-85cb44e25828?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
                                  'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
                                  'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80'
                                ];
                                
                                const currentSrc = target.src;
                                const currentIndex = fallbacks.findIndex(url => url === currentSrc);
                                const nextIndex = currentIndex + 1;
                                
                                if (nextIndex < fallbacks.length) {
                                  target.src = fallbacks[nextIndex];
                                } else {
                                  // Final fallback: create a colored placeholder
                                  target.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
                                  target.style.display = 'flex';
                                  target.style.alignItems = 'center';
                                  target.style.justifyContent = 'center';
                                  target.style.color = 'white';
                                  target.style.fontSize = '12px';
                                  target.style.fontWeight = 'bold';
                                  target.alt = '🗺️';
                                }
                              }}
                              loading="lazy"
                            />
                            {activity.image?.photographer && (
                              <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white text-xs px-1 py-0.5 text-center rounded-b-2xl">
                                📸 {activity.image.photographer}
                              </div>
                            )}
                            <div className="absolute -bottom-2 -right-2">
                              <Badge 
                                variant={activityType === 'breakfast' || activityType === 'lunch' || activityType === 'dinner' 
                                  ? 'default' 
                                  : activityType === 'travel' 
                                  ? 'secondary' 
                                  : 'outline'
                                }
                                className="px-3 py-1.5 text-xs font-bold shadow-lg bg-gradient-to-r from-blue-500 to-purple-600 text-white border-none"
                              >
                                🕐 {formatTime(activity.time)}
                              </Badge>
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <div className="space-y-3">
                            <div className="flex items-start justify-between">
                              <h5 className="text-xl font-bold text-gray-900 leading-tight">{activity.name}</h5>
                              <div className="flex-shrink-0 ml-3">
                                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-gradient-to-r from-green-100 to-blue-100 text-green-800 border border-green-200">
                                  {activity.duration || '1 hour'}
                                </span>
                              </div>
                            </div>
                            <p className="text-gray-600 leading-relaxed text-sm">{activity.description}</p>
                            <div className="flex flex-wrap items-center gap-2 pt-3">
                              {activity.location && (
                                <div className="flex items-center bg-gradient-to-r from-blue-50 to-blue-100 text-blue-800 px-3 py-1.5 rounded-full text-xs font-medium shadow-sm">
                                  <MapPin className="w-3 h-3 mr-1.5" />
                                  {activity.location.replace('📍 ', '')}
                                </div>
                              )}
                              {activity.cost && (
                                <div className="flex items-center bg-gradient-to-r from-green-50 to-green-100 text-green-800 px-3 py-1.5 rounded-full text-xs font-medium shadow-sm">
                                  {formatCost(activity.cost)}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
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
              <p className="text-gray-600 mb-8">Download your complete detailed PDF itinerary for free! Includes all activities, timings, locations, costs, and travel information.</p>
              
              <div className="space-y-4">
                <Button 
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleDownload();
                  }}
                  size="lg"
                  className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white cursor-pointer"
                  style={{ pointerEvents: 'auto' }}
                >
                  <Download className="mr-2 w-5 h-5" />
                  Download Complete Itinerary (FREE)
                </Button>
                <Button 
                  onClick={handleProceedToPayment}
                  size="lg"
                  variant="outline"
                  className="w-full"
                >
                  Get Premium Features
                </Button>
              </div>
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
