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
import { ArrowRight, ArrowLeft } from "lucide-react";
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
    <section className="py-16 bg-white min-h-screen">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Progress Steps */}
        <div className="mb-12">
          <div className="flex justify-between items-center">
            <div className="flex items-center">
              <div className="flex items-center text-primary">
                <div className={`rounded-full w-8 h-8 flex items-center justify-center text-sm font-semibold ${
                  currentStep >= 1 ? 'bg-primary text-white' : 'bg-gray-200 text-gray-600'
                }`}>1</div>
                <span className="ml-2 font-medium">Basic Info</span>
              </div>
            </div>
            <div className="flex-1 h-1 bg-gray-200 mx-4">
              <div className={`h-1 bg-primary transition-all duration-300 ${
                currentStep >= 2 ? 'w-full' : 'w-0'
              }`}></div>
            </div>
            <div className="flex items-center">
              <div className="flex items-center">
                <div className={`rounded-full w-8 h-8 flex items-center justify-center text-sm font-semibold ${
                  currentStep >= 2 ? 'bg-primary text-white' : 'bg-gray-200 text-gray-600'
                }`}>2</div>
                <span className="ml-2 font-medium">Preferences</span>
              </div>
            </div>
          </div>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            {/* Step 1: Basic Information */}
            {currentStep === 1 && (
              <div className="space-y-8">
                <div className="text-center mb-8">
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">Let's start with the basics</h3>
                  <p className="text-gray-600">Tell us about your trip preferences</p>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-6">
                    <FormField
                      control={form.control}
                      name="currentLocation"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="flex items-center">
                            <span className="mr-2">📍</span>
                            Your Current Location
                          </FormLabel>
                          <FormControl>
                            <Input placeholder="e.g., Malleswaram, Bangalore" {...field} />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="peopleCount"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="flex items-center">
                            <span className="mr-2">👥</span>
                            Number of People
                          </FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="1">Just me</SelectItem>
                              <SelectItem value="2">2 people</SelectItem>
                              <SelectItem value="3-4">3-4 people</SelectItem>
                              <SelectItem value="5+">5+ people</SelectItem>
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
                  <Button type="button" onClick={nextStep}>
                    Next Step <ArrowRight className="ml-2 w-4 h-4" />
                  </Button>
                </div>
              </div>
            )}

            {/* Step 2: Preferences */}
            {currentStep === 2 && (
              <div className="space-y-8">
                <div className="text-center mb-8">
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">What interests you most?</h3>
                  <p className="text-gray-600">Select your travel preferences</p>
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
                  <Button type="button" variant="outline" onClick={prevStep}>
                    <ArrowLeft className="mr-2 w-4 h-4" />
                    Previous Step
                  </Button>
                  <Button type="submit" disabled={generateMutation.isPending}>
                    {generateMutation.isPending ? "Generating..." : "Generate My Itinerary"}
                  </Button>
                </div>
              </div>
            )}
          </form>
        </Form>
      </div>
    </section>
  );
}