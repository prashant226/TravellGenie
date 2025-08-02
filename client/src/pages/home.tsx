import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { MapPin, Users, Calendar, Brain, Map, DollarSign } from "lucide-react";
import PlanningForm from "@/components/planning-form";
import ItineraryPreview from "@/components/itinerary-preview";

type AppState = "hero" | "planning" | "loading" | "preview";

export default function Home() {
  const [appState, setAppState] = useState<AppState>("hero");
  const [itineraryId, setItineraryId] = useState<string | null>(null);

  const handleStartPlanning = () => {
    setAppState("planning");
  };

  const handleItineraryGenerated = (id: string) => {
    setItineraryId(id);
    setAppState("preview");
  };

  const handleGenerateItinerary = () => {
    setAppState("loading");
  };

  const handleBackToHero = () => {
    setAppState("hero");
    setItineraryId(null);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center cursor-pointer" onClick={handleBackToHero}>
              <MapPin className="text-primary text-2xl mr-3" />
              <h1 className="text-xl font-bold text-gray-900">TravelGenie</h1>
            </div>
            <div className="hidden md:flex items-center space-x-6">
              <a href="#features" className="text-gray-600 hover:text-primary transition-colors">How it works</a>
              <a href="#pricing" className="text-gray-600 hover:text-primary transition-colors">Pricing</a>
              <Button onClick={handleStartPlanning} className="gradient-primary">
                Get Started
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      {appState === "hero" && (
        <>
          <section className="relative hero-bg text-white">
            <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
              <div className="text-center">
                <h2 className="text-4xl md:text-6xl font-bold mb-6">
                  Plan Your Perfect Trip with <span className="text-accent">AI</span>
                </h2>
                <p className="text-xl md:text-2xl mb-8 text-blue-100 max-w-3xl mx-auto">
                  Get personalized day-by-day itineraries based on your location, budget, and interests. Let AI handle the planning while you focus on the adventure.
                </p>
                <Button 
                  onClick={handleStartPlanning}
                  size="lg"
                  className="bg-accent hover:bg-accent/90 text-white px-8 py-4 text-lg font-semibold transform hover:scale-105 transition-all duration-200 shadow-lg"
                >
                  <Brain className="mr-2" />
                  Start Planning Your Trip
                </Button>
              </div>
            </div>
          </section>

          {/* Features Section */}
          <section id="features" className="py-20 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center mb-16">
                <h3 className="text-3xl font-bold text-gray-900 mb-4">Why Choose TravelGenie?</h3>
                <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                  Our AI-powered platform creates personalized itineraries that match your exact preferences and budget
                </p>
              </div>

              <div className="grid md:grid-cols-3 gap-8">
                <div className="text-center">
                  <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Brain className="text-2xl text-primary" />
                  </div>
                  <h4 className="text-xl font-semibold text-gray-900 mb-4">AI-Powered Planning</h4>
                  <p className="text-gray-600">
                    Advanced algorithms analyze thousands of destinations to create your perfect trip
                  </p>
                </div>

                <div className="text-center">
                  <div className="w-16 h-16 bg-secondary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Map className="text-2xl text-secondary" />
                  </div>
                  <h4 className="text-xl font-semibold text-gray-900 mb-4">Detailed Itineraries</h4>
                  <p className="text-gray-600">
                    Get day-by-day plans with timings, distances, and restaurant recommendations
                  </p>
                </div>

                <div className="text-center">
                  <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-6">
                    <DollarSign className="text-2xl text-accent" />
                  </div>
                  <h4 className="text-xl font-semibold text-gray-900 mb-4">Budget-Friendly</h4>
                  <p className="text-gray-600">
                    Plans tailored to your budget with transparent pricing and no hidden costs
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Footer */}
          <footer className="bg-gray-900 text-white py-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid md:grid-cols-4 gap-8">
                <div>
                  <div className="flex items-center mb-4">
                    <MapPin className="text-primary text-2xl mr-3" />
                    <h5 className="text-xl font-bold">TravelGenie</h5>
                  </div>
                  <p className="text-gray-400">
                    AI-powered trip planning made simple and affordable
                  </p>
                </div>

                <div>
                  <h6 className="font-semibold mb-4">Company</h6>
                  <div className="space-y-2">
                    <a href="#" className="block text-gray-400 hover:text-white transition-colors">About Us</a>
                    <a href="#" className="block text-gray-400 hover:text-white transition-colors">How it Works</a>
                    <a href="#" className="block text-gray-400 hover:text-white transition-colors">Pricing</a>
                  </div>
                </div>

                <div>
                  <h6 className="font-semibold mb-4">Support</h6>
                  <div className="space-y-2">
                    <a href="#" className="block text-gray-400 hover:text-white transition-colors">Help Center</a>
                    <a href="#" className="block text-gray-400 hover:text-white transition-colors">Contact Us</a>
                    <a href="#" className="block text-gray-400 hover:text-white transition-colors">Privacy Policy</a>
                  </div>
                </div>

                <div>
                  <h6 className="font-semibold mb-4">Connect</h6>
                  <div className="flex space-x-4">
                    <a href="#" className="text-gray-400 hover:text-white transition-colors">
                      Twitter
                    </a>
                    <a href="#" className="text-gray-400 hover:text-white transition-colors">
                      Instagram
                    </a>
                    <a href="#" className="text-gray-400 hover:text-white transition-colors">
                      Facebook
                    </a>
                  </div>
                </div>
              </div>

              <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
                <p>&copy; 2024 TravelGenie. All rights reserved.</p>
              </div>
            </div>
          </footer>
        </>
      )}

      {/* Planning Form */}
      {appState === "planning" && (
        <PlanningForm 
          onGenerate={handleGenerateItinerary}
          onItineraryGenerated={handleItineraryGenerated}
        />
      )}

      {/* Loading State */}
      {appState === "loading" && (
        <section className="py-20 bg-white min-h-screen flex items-center justify-center">
          <div className="max-w-2xl mx-auto px-4 text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary mx-auto mb-6"></div>
            <h3 className="text-2xl font-bold text-gray-900 mb-4">Creating Your Perfect Itinerary</h3>
            <p className="text-gray-600 mb-8">Our AI is analyzing thousands of destinations, restaurants, and activities to create your personalized trip...</p>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div className="bg-primary h-2 rounded-full animate-pulse" style={{width: '75%'}}></div>
            </div>
          </div>
        </section>
      )}

      {/* Itinerary Preview */}
      {appState === "preview" && itineraryId && (
        <ItineraryPreview itineraryId={itineraryId} />
      )}
    </div>
  );
}
