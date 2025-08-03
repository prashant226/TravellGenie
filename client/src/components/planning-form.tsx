import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { ArrowRight, ArrowLeft, MapPin, Heart } from "lucide-react";
import { insertItinerarySchema } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface PlanningFormProps {
  onGenerate: () => void;
  onItineraryGenerated: (id: string) => void;
}

export default function PlanningForm({ onGenerate, onItineraryGenerated }: PlanningFormProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [explorationRange, setExplorationRange] = useState([200]);
  const { toast } = useToast();

  const form = useForm({
    resolver: zodResolver(insertItinerarySchema.extend({
      interests: insertItinerarySchema.shape.interests.min(1, "Please select at least one interest")
    })),
    defaultValues: {
      currentLocation: "",
      budget: "",
      peopleCount: "",
      duration: "",
      interests: [] as string[],
      explorationRange: 200,
      travelHours: "",
    },
  });

  const generateMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/generate-itinerary", data);
      return response.json();
    },
    onSuccess: (data) => {
      onItineraryGenerated(data.id);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: "Failed to generate itinerary. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: any) => {
    onGenerate();
    generateMutation.mutate({
      ...data,
      explorationRange: explorationRange[0],
    });
  };

  const nextStep = () => {
    setCurrentStep(2);
  };

  const prevStep = () => {
    setCurrentStep(1);
  };

  const interests = [
    { id: "nature", label: "🌲 Nature" },
    { id: "food", label: "🍽️ Food" },
    { id: "adventure", label: "🏔️ Adventure" },
    { id: "culture", label: "🏛️ Culture" },
    { id: "relaxation", label: "🧘 Relaxation" },
    { id: "nightlife", label: "🌃 Nightlife" },
  ];

  return (
    <section className="py-16 bg-gradient-to-br from-blue-50/60 via-white to-indigo-50/60 min-h-screen relative overflow-hidden">
      {/* Subtle background elements */}
      <div className="absolute inset-0 opacity-40">
        <div className="absolute top-20 left-10 w-64 h-64 bg-blue-200 rounded-full mix-blend-multiply filter blur-xl animate-blob"></div>
        <div className="absolute top-40 right-10 w-64 h-64 bg-purple-200 rounded-full mix-blend-multiply filter blur-xl animate-blob animation-delay-2000"></div>
        <div className="absolute bottom-20 left-1/2 w-64 h-64 bg-pink-200 rounded-full mix-blend-multiply filter blur-xl animate-blob animation-delay-4000"></div>
      </div>
      <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">Plan Your Adventure</h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">Tell us about your travel preferences and we'll create the perfect personalized itinerary just for you</p>
        </div>

        {/* Progress Steps */}
        <div className="mb-16">
          <div className="flex justify-between items-center max-w-2xl mx-auto">
            <div className="flex items-center">
              <div className="flex items-center text-primary">
                <div className={`rounded-full w-12 h-12 flex items-center justify-center text-lg font-bold shadow-lg transition-all duration-300 ${
                  currentStep >= 1 ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white transform scale-110' : 'bg-gray-200 text-gray-600'
                }`}>
                  {currentStep >= 1 ? '✓' : '1'}
                </div>
                <span className="ml-3 font-semibold text-lg">Basic Info</span>
              </div>
            </div>
            <div className="flex-1 h-2 bg-gray-200 mx-6 rounded-full overflow-hidden">
              <div className={`h-2 bg-gradient-to-r from-blue-500 to-purple-600 transition-all duration-500 ${
                currentStep >= 2 ? 'w-full' : 'w-0'
              }`}></div>
            </div>
            <div className="flex items-center">
              <div className="flex items-center">
                <div className={`rounded-full w-12 h-12 flex items-center justify-center text-lg font-bold shadow-lg transition-all duration-300 ${
                  currentStep >= 2 ? 'bg-gradient-to-r from-purple-600 to-green-500 text-white transform scale-110' : 'bg-gray-200 text-gray-600'
                }`}>
                  {currentStep >= 2 ? '✓' : '2'}
                </div>
                <span className="ml-3 font-semibold text-lg">Preferences</span>
              </div>
            </div>
          </div>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            {/* Step 1: Basic Information */}
            {currentStep === 1 && (
              <Card className="feature-card p-10 rounded-3xl border-0 shadow-2xl bg-gradient-to-br from-white to-blue-50">
                <div className="text-center mb-10">
                  <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                    <MapPin className="text-3xl text-white" />
                  </div>
                  <h3 className="text-3xl font-bold text-gray-900 mb-3">Let's start with the basics</h3>
                  <p className="text-lg text-gray-600">Tell us about your travel preferences and we'll create something amazing</p>
                </div>

                <div className="grid md:grid-cols-2 gap-8">
                  <div className="space-y-8">
                    <FormField
                      control={form.control}
                      name="currentLocation"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="flex items-center text-lg font-semibold text-gray-800 mb-3">
                            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                              <span className="text-blue-600">📍</span>
                            </div>
                            Your Current Location
                          </FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="e.g., Malleswaram, Bangalore" 
                              {...field} 
                              className="h-14 text-lg border-2 border-gray-200 focus:border-blue-500 rounded-xl px-4 shadow-sm"
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="peopleCount"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="flex items-center text-lg font-semibold text-gray-800 mb-3">
                            <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center mr-3">
                              <span className="text-green-600">👥</span>
                            </div>
                            Number of People
                          </FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger className="h-14 text-lg border-2 border-gray-200 focus:border-green-500 rounded-xl px-4 shadow-sm">
                                <SelectValue placeholder="Select group size" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="1">Just me (Solo Travel)</SelectItem>
                              <SelectItem value="2">2 people (Couple)</SelectItem>
                              <SelectItem value="3-4">3-4 people (Small Group)</SelectItem>
                              <SelectItem value="5+">5+ people (Large Group)</SelectItem>
                            </SelectContent>
                          </Select>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="duration"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="flex items-center">
                            <span className="mr-2">📅</span>
                            Trip Duration
                          </FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select days" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="1">1 day</SelectItem>
                              <SelectItem value="2">2 days</SelectItem>
                              <SelectItem value="3">3 days</SelectItem>
                              <SelectItem value="4-5">4-5 days</SelectItem>
                              <SelectItem value="7+">1 week+</SelectItem>
                            </SelectContent>
                          </Select>
                        </FormItem>
                      )}
                    />
                  </div>

                  <div>
                    <FormField
                      control={form.control}
                      name="budget"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="flex items-center mb-3">
                            <span className="mr-2">💰</span>
                            Budget Range
                          </FormLabel>
                          <FormControl>
                            <RadioGroup
                              onValueChange={field.onChange}
                              defaultValue={field.value}
                              className="space-y-3"
                            >
                              <div className="flex items-center space-x-2 p-4 border border-gray-200 rounded-lg hover:bg-gray-50">
                                <RadioGroupItem value="low" id="low" />
                                <Label htmlFor="low" className="flex-1 cursor-pointer">
                                  <div className="font-medium text-gray-900">Budget Friendly</div>
                                  <div className="text-sm text-gray-600">₹1,000 - ₹3,000 per day</div>
                                </Label>
                              </div>
                              <div className="flex items-center space-x-2 p-4 border border-gray-200 rounded-lg hover:bg-gray-50">
                                <RadioGroupItem value="medium" id="medium" />
                                <Label htmlFor="medium" className="flex-1 cursor-pointer">
                                  <div className="font-medium text-gray-900">Comfortable</div>
                                  <div className="text-sm text-gray-600">₹3,000 - ₹7,000 per day</div>
                                </Label>
                              </div>
                              <div className="flex items-center space-x-2 p-4 border border-gray-200 rounded-lg hover:bg-gray-50">
                                <RadioGroupItem value="high" id="high" />
                                <Label htmlFor="high" className="flex-1 cursor-pointer">
                                  <div className="font-medium text-gray-900">Luxury</div>
                                  <div className="text-sm text-gray-600">₹7,000+ per day</div>
                                </Label>
                              </div>
                            </RadioGroup>
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button type="button" onClick={nextStep} className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white px-8 py-3 rounded-xl font-semibold shadow-lg transform hover:scale-105 transition-all">
                    Next Step <ArrowRight className="ml-2 w-4 h-4" />
                  </Button>
                </div>
              </Card>
            )}

            {/* Step 2: Preferences */}
            {currentStep === 2 && (
              <Card className="feature-card p-10 rounded-3xl border-0 shadow-2xl bg-gradient-to-br from-white to-green-50">
                <div className="text-center mb-10">
                  <div className="w-20 h-20 bg-gradient-to-br from-green-500 to-blue-600 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                    <Heart className="text-3xl text-white" />
                  </div>
                  <h3 className="text-3xl font-bold text-gray-900 mb-3">What interests you most?</h3>
                  <p className="text-lg text-gray-600">Select your travel preferences to create the perfect personalized experience</p>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <FormField
                      control={form.control}
                      name="interests"
                      render={() => (
                        <FormItem>
                          <FormLabel className="flex items-center mb-3">
                            <span className="mr-2">❤️</span>
                            Your Interests
                          </FormLabel>
                          <div className="grid grid-cols-2 gap-3">
                            {interests.map((interest) => (
                              <FormField
                                key={interest.id}
                                control={form.control}
                                name="interests"
                                render={({ field }) => {
                                  return (
                                    <FormItem
                                      key={interest.id}
                                      className="flex flex-row items-start space-x-3 space-y-0"
                                    >
                                      <FormControl>
                                        <div className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer w-full">
                                          <Checkbox
                                            checked={field.value?.includes(interest.id)}
                                            onCheckedChange={(checked) => {
                                              return checked
                                                ? field.onChange([...field.value, interest.id])
                                                : field.onChange(
                                                    field.value?.filter(
                                                      (value: string) => value !== interest.id
                                                    )
                                                  )
                                            }}
                                          />
                                          <span className="ml-2 text-sm">{interest.label}</span>
                                        </div>
                                      </FormControl>
                                    </FormItem>
                                  )
                                }}
                              />
                            ))}
                          </div>
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="space-y-6">
                    <div>
                      <Label className="flex items-center mb-2">
                        <span className="mr-2">🗺️</span>
                        Exploration Range ({explorationRange[0]}km)
                      </Label>
                      <Slider
                        value={explorationRange}
                        onValueChange={setExplorationRange}
                        max={500}
                        min={50}
                        step={10}
                        className="w-full"
                      />
                      <div className="flex justify-between text-sm text-gray-600 mt-1">
                        <span>50km</span>
                        <span>500km</span>
                      </div>
                    </div>

                    <FormField
                      control={form.control}
                      name="travelHours"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="flex items-center">
                            <span className="mr-2">🕐</span>
                            Daily Travel Hours
                          </FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select hours" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="2-3">2-3 hours</SelectItem>
                              <SelectItem value="4-5">4-5 hours</SelectItem>
                              <SelectItem value="6-7">6-7 hours</SelectItem>
                              <SelectItem value="8+">8+ hours</SelectItem>
                            </SelectContent>
                          </Select>
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                <div className="flex justify-between">
                  <Button type="button" variant="outline" onClick={prevStep} className="px-6 py-3 rounded-xl font-medium">
                    <ArrowLeft className="mr-2 w-4 h-4" />
                    Previous Step
                  </Button>
                  <Button type="submit" disabled={generateMutation.isPending} className="bg-gradient-to-r from-green-500 to-blue-600 hover:from-green-600 hover:to-blue-700 text-white px-8 py-3 rounded-xl font-semibold shadow-lg transform hover:scale-105 transition-all">
                    {generateMutation.isPending ? "Generating..." : "Generate My Itinerary"}
                  </Button>
                </div>
              </Card>
            )}
          </form>
        </Form>
      </div>
    </section>
  );
}