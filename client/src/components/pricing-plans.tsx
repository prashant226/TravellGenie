import { useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check } from "lucide-react";

interface PricingPlansProps {
  itineraryId: string;
}

export default function PricingPlans({ itineraryId }: PricingPlansProps) {
  const [selectedPlan, setSelectedPlan] = useState("standard");
  const [, setLocation] = useLocation();

  const plans = [
    {
      id: "basic",
      name: "Basic Plan",
      price: 49,
      features: ["PDF Download", "Basic Maps", "Day-wise Itinerary"],
    },
    {
      id: "standard",
      name: "Standard Plan",
      price: 99,
      features: ["PDF Download", "Detailed Maps", "Contact Information", "Day-wise Itinerary", "Distance Calculations"],
      popular: true,
    },
    {
      id: "premium",
      name: "Premium Plan",
      price: 149,
      features: ["Everything in Standard", "Booking Links", "Weather Information", "Local Tips", "24/7 Support"],
    },
  ];

  const handleProceedToCheckout = () => {
    setLocation(`/checkout?itineraryId=${itineraryId}&plan=${selectedPlan}`);
  };

  return (
    <section className="py-16 bg-gray-50 min-h-screen">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h3 className="text-3xl font-bold text-gray-900 mb-4">Choose Your Plan</h3>
          <p className="text-gray-600">Select the best plan for your travel needs</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-12">
          {plans.map((plan) => (
            <Card 
              key={plan.id}
              className={`cursor-pointer transition-all duration-200 ${
                selectedPlan === plan.id 
                  ? 'ring-2 ring-primary border-primary bg-primary/5' 
                  : 'hover:border-primary/50'
              }`}
              onClick={() => setSelectedPlan(plan.id)}
            >
              <CardContent className="p-6 text-center relative">
                {plan.popular && (
                  <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-primary">
                    Most Popular
                  </Badge>
                )}
                
                <h4 className="text-xl font-semibold text-gray-900 mb-2">{plan.name}</h4>
                <div className="text-3xl font-bold text-primary mb-4">
                  ₹{plan.price}
                </div>
                
                <ul className="space-y-3 text-sm text-gray-600">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-center justify-center">
                      <Check className="w-4 h-4 text-green-500 mr-2" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="text-center">
          <Card className="max-w-md mx-auto">
            <CardContent className="p-6">
              <div className="mb-6">
                <h4 className="text-lg font-semibold mb-2">Order Summary</h4>
                <div className="flex justify-between items-center">
                  <span className="capitalize">{plans.find(p => p.id === selectedPlan)?.name}</span>
                  <span className="font-bold text-primary">
                    ₹{plans.find(p => p.id === selectedPlan)?.price}
                  </span>
                </div>
              </div>
              
              <Button 
                onClick={handleProceedToCheckout}
                size="lg"
                className="w-full gradient-primary"
              >
                Proceed to Payment
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}