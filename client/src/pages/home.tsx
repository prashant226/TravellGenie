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
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/50 relative overflow-hidden">
      {/* Subtle background pattern */}
      <div className="absolute inset-0 opacity-30">
        <div className="absolute top-0 -left-4 w-72 h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl animate-blob"></div>
        <div className="absolute top-0 -right-4 w-72 h-72 bg-yellow-300 rounded-full mix-blend-multiply filter blur-xl animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-20 w-72 h-72 bg-pink-300 rounded-full mix-blend-multiply filter blur-xl animate-blob animation-delay-4000"></div>
      </div>
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md shadow-sm border-b border-white/20 relative z-50">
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
          <section className="relative hero-bg text-white min-h-screen flex items-center">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-900/40 via-transparent to-green-900/40"></div>
            <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
              <div className="text-center">
                <div className="inline-block mb-4">
                  <span className="glass-card px-4 py-2 text-sm font-medium text-white/90">
                    ✨ Powered by Advanced AI
                  </span>
                </div>
                <h2 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
                  Plan Your Perfect Trip with <span className="gradient-text">AI</span>
                </h2>
                <p className="text-xl md:text-2xl mb-10 text-white/90 max-w-4xl mx-auto leading-relaxed">
                  Get personalized day-by-day itineraries with real destinations, authentic restaurants, and detailed timing. Let AI handle the planning while you focus on the adventure.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
                  <Button 
                    onClick={handleStartPlanning}
                    size="lg"
                    className="bg-gradient-to-r from-blue-500 to-green-500 hover:from-blue-600 hover:to-green-600 text-white px-10 py-5 text-xl font-semibold transform hover:scale-105 transition-all duration-300 shadow-2xl border-0 rounded-2xl"
                  >
                    <Brain className="mr-3 w-6 h-6" />
                    Start Planning Your Trip
                  </Button>
                  <Button 
                    variant="outline"
                    size="lg"
                    className="glass-card text-white border-white/30 hover:bg-white/10 px-8 py-5 text-lg font-medium rounded-2xl"
                    onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
                  >
                    Learn More
                  </Button>
                </div>
                <div className="flex justify-center space-x-8 text-white/80">
                  <div className="text-center">
                    <div className="text-3xl font-bold">500+</div>
                    <div className="text-sm">Destinations</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold">10K+</div>
                    <div className="text-sm">Happy Travelers</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold">4.9★</div>
                    <div className="text-sm">User Rating</div>
                  </div>
                </div>
              </div>
            </div>
            <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
              <div className="w-6 h-10 border-2 border-white/50 rounded-full flex justify-center">
                <div className="w-1 h-3 bg-white/70 rounded-full mt-2 animate-pulse"></div>
              </div>
            </div>
          </section>

          {/* Features Section */}
          <section id="features" className="py-24 bg-gradient-to-b from-slate-50/80 via-white to-blue-50/30 relative overflow-hidden">
            <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1524654458049-e36be0721fa2?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80')] opacity-3 bg-cover bg-center"></div>
            {/* Subtle floating elements */}
            <div className="absolute top-20 right-20 w-32 h-32 bg-gradient-to-br from-blue-200/40 to-purple-200/40 rounded-full blur-2xl"></div>
            <div className="absolute bottom-20 left-20 w-32 h-32 bg-gradient-to-br from-green-200/40 to-blue-200/40 rounded-full blur-2xl"></div>
            <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center mb-20">
                <h3 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">Why Choose TravelGenie?</h3>
                <p className="text-xl text-gray-600 max-w-4xl mx-auto leading-relaxed">
                  Our AI-powered platform creates personalized itineraries that match your exact preferences and budget, with real destinations and authentic experiences
                </p>
              </div>

              <div className="grid md:grid-cols-3 gap-8 mb-16">
                <div className="feature-card p-8 rounded-3xl text-center">
                  <div className="relative mb-8">
                    <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                      <Brain className="text-3xl text-white" />
                    </div>
                    <div className="absolute -top-2 -right-2 w-6 h-6 bg-yellow-400 rounded-full flex items-center justify-center">
                      <span className="text-xs">✨</span>
                    </div>
                  </div>
                  <h4 className="text-2xl font-bold text-gray-900 mb-4">AI-Powered Planning</h4>
                  <p className="text-gray-600 leading-relaxed mb-6">
                    Advanced algorithms analyze thousands of real destinations, restaurants, and attractions to create your perfect personalized trip
                  </p>
                  <div className="flex justify-center space-x-2">
                    <span className="px-3 py-1 bg-blue-100 text-blue-600 rounded-full text-sm">Smart Routing</span>
                    <span className="px-3 py-1 bg-purple-100 text-purple-600 rounded-full text-sm">Real Places</span>
                  </div>
                </div>

                <div className="feature-card p-8 rounded-3xl text-center">
                  <div className="relative mb-8">
                    <div className="w-20 h-20 bg-gradient-to-br from-green-500 to-teal-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                      <Map className="text-3xl text-white" />
                    </div>
                    <div className="absolute -top-2 -right-2 w-6 h-6 bg-orange-400 rounded-full flex items-center justify-center">
                      <span className="text-xs">📍</span>
                    </div>
                  </div>
                  <h4 className="text-2xl font-bold text-gray-900 mb-4">Detailed Itineraries</h4>
                  <p className="text-gray-600 leading-relaxed mb-6">
                    Get comprehensive day-by-day plans with exact timings, real distances, authentic restaurant recommendations, and local attractions
                  </p>
                  <div className="flex justify-center space-x-2">
                    <span className="px-3 py-1 bg-green-100 text-green-600 rounded-full text-sm">Real Timing</span>
                    <span className="px-3 py-1 bg-teal-100 text-teal-600 rounded-full text-sm">Distances</span>
                  </div>
                </div>

                <div className="feature-card p-8 rounded-3xl text-center">
                  <div className="relative mb-8">
                    <div className="w-20 h-20 bg-gradient-to-br from-yellow-500 to-orange-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                      <DollarSign className="text-3xl text-white" />
                    </div>
                    <div className="absolute -top-2 -right-2 w-6 h-6 bg-green-400 rounded-full flex items-center justify-center">
                      <span className="text-xs">💰</span>
                    </div>
                  </div>
                  <h4 className="text-2xl font-bold text-gray-900 mb-4">Budget-Friendly</h4>
                  <p className="text-gray-600 leading-relaxed mb-6">
                    Plans carefully tailored to your exact budget with transparent pricing, real costs, and no hidden fees or surprises
                  </p>
                  <div className="flex justify-center space-x-2">
                    <span className="px-3 py-1 bg-yellow-100 text-yellow-600 rounded-full text-sm">Real Costs</span>
                    <span className="px-3 py-1 bg-orange-100 text-orange-600 rounded-full text-sm">No Hidden Fees</span>
                  </div>
                </div>
              </div>

              {/* Additional Features Row */}
              <div className="grid md:grid-cols-2 gap-8">
                <div className="feature-card p-6 rounded-2xl flex items-center space-x-4">
                  <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Calendar className="text-2xl text-white" />
                  </div>
                  <div>
                    <h5 className="text-xl font-bold text-gray-900 mb-2">Flexible Scheduling</h5>
                    <p className="text-gray-600">Customize your trip duration from 1-7 days with optimal activity timing</p>
                  </div>
                </div>

                <div className="feature-card p-6 rounded-2xl flex items-center space-x-4">
                  <div className="w-16 h-16 bg-gradient-to-br from-pink-500 to-red-600 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Users className="text-2xl text-white" />
                  </div>
                  <div>
                    <h5 className="text-xl font-bold text-gray-900 mb-2">Group-Friendly</h5>
                    <p className="text-gray-600">Perfect for solo travelers, couples, families, or large groups</p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Footer */}
          <footer className="bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 text-white py-12 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-600/10 via-transparent to-purple-600/10"></div>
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
        <section className="py-20 bg-gradient-to-br from-blue-50/40 via-white to-purple-50/40 min-h-screen flex items-center justify-center relative overflow-hidden">
          {/* Subtle background elements */}
          <div className="absolute top-20 left-20 w-40 h-40 bg-blue-200/30 rounded-full blur-2xl animate-blob"></div>
          <div className="absolute bottom-20 right-20 w-40 h-40 bg-purple-200/30 rounded-full blur-2xl animate-blob animation-delay-2000"></div>
          
          <div className="max-w-2xl mx-auto px-4 text-center relative z-10">
            <div className="relative mb-8">
              <div className="w-20 h-20 mx-auto mb-6 relative">
                <div className="absolute inset-0 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 animate-spin"></div>
                <div className="absolute inset-2 rounded-full bg-white"></div>
                <div className="absolute inset-6 rounded-full bg-gradient-to-r from-blue-500 to-purple-600"></div>
              </div>
            </div>
            <h3 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-4">Creating Your Perfect Itinerary</h3>
            <p className="text-gray-600 mb-8 text-lg">Our AI is analyzing thousands of destinations, restaurants, and activities to create your personalized trip...</p>
            <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
              <div className="bg-gradient-to-r from-blue-500 to-purple-600 h-3 rounded-full animate-pulse shadow-lg" style={{width: '75%'}}></div>
            </div>
            <p className="text-sm text-gray-500 mt-4">This usually takes 30-60 seconds</p>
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
