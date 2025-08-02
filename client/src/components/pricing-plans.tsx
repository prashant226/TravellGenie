import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Check, Download, CreditCard, X } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { generatePDF } from "@/lib/pdf-generator";
import { useQuery } from "@tanstack/react-query";
import type { Itinerary } from "@shared/schema";

interface PricingPlansProps {
  itineraryId: string;
}

const plans = [
  {
    id: "basic",
    name: "Basic",
    price: 99,
    description: "Perfect for simple trips",
    features: [
      "Basic itinerary PDF",
      "Day-by-day schedule",
      "Activity details",
      "Cost estimates"
    ]
  },
  {
    id: "standard",
    name: "Standard",
    price: 199,
    description: "Enhanced trip planning",
    features: [
      "Everything in Basic",
      "Detailed maps included",
      "Contact information",
      "Distance calculations",
      "Priority email support"
    ],
    popular: true
  },
  {
    id: "premium",
    name: "Premium",
    price: 299,
    description: "Complete travel solution",
    features: [
      "Everything in Standard",
      "Direct booking links",
      "Weather information",
      "Local tips & recommendations",
      "24/7 phone support"
    ]
  }
];

export default function PricingPlans({ itineraryId }: PricingPlansProps) {
  const [selectedPlan, setSelectedPlan] = useState("standard");
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [paymentData, setPaymentData] = useState({
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    holderName: ''
  });
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: itinerary } = useQuery({
    queryKey: ["/api/itinerary", itineraryId],
    enabled: !!itineraryId,
  }) as { data: Itinerary | undefined };

  const createPaymentMutation = useMutation({
    mutationFn: async (plan: string) => {
      // Simulate processing time
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Simulate payment success
      return { success: true, plan };
    },
    onSuccess: async (data) => {
      toast({
        title: "Payment Successful!",
        description: "Your PDF will download shortly.",
      });
      
      setShowPaymentForm(false);
      
      // Generate and download PDF
      if (itinerary && Array.isArray(itinerary.generatedItineraries) && itinerary.generatedItineraries[0]) {
        const itineraryData = {
          ...itinerary,
          generatedItinerary: itinerary.generatedItineraries[0] as any
        };
        await generatePDF(itineraryData, selectedPlan);
      }
    },
    onError: () => {
      toast({
        title: "Payment Failed",
        description: "Please try again.",
        variant: "destructive"
      });
    }
  });

  const handleSelectPlan = (planId: string) => {
    setSelectedPlan(planId);
    setShowPaymentForm(true);
  };

  const handlePayment = () => {
    if (!paymentData.cardNumber || !paymentData.expiryDate || !paymentData.cvv || !paymentData.holderName) {
      toast({
        title: "Invalid Details",
        description: "Please fill all payment details.",
        variant: "destructive"
      });
      return;
    }
    createPaymentMutation.mutate(selectedPlan);
  };

  return (
    <section className="py-16 bg-gray-50 min-h-screen">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Choose Your Plan</h2>
          <p className="text-gray-600">Download your personalized travel itinerary</p>
        </div>

        {!showPaymentForm ? (
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {plans.map((plan) => (
              <Card key={plan.id} className={`relative ${plan.popular ? 'ring-2 ring-primary' : ''}`}>
                {plan.popular && (
                  <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                    Most Popular
                  </Badge>
                )}
                <CardHeader className="text-center">
                  <CardTitle className="text-xl">{plan.name}</CardTitle>
                  <div className="text-3xl font-bold text-primary">
                    ₹{plan.price}
                  </div>
                  <p className="text-sm text-gray-600">{plan.description}</p>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3 mb-6">
                    {plan.features.map((feature, index) => (
                      <li key={index} className="flex items-center">
                        <Check className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                        <span className="text-sm">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Button
                    onClick={() => handleSelectPlan(plan.id)}
                    className="w-full"
                    variant={plan.popular ? "default" : "outline"}
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Download PDF
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="max-w-md mx-auto">
            <Card>
              <CardHeader className="text-center">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <CreditCard className="w-5 h-5" />
                    <CardTitle className="text-xl">Payment Details</CardTitle>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowPaymentForm(false)}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
                <p className="text-gray-600">
                  {plans.find(p => p.id === selectedPlan)?.name} Plan - ₹{plans.find(p => p.id === selectedPlan)?.price}
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="cardNumber">Card Number</Label>
                  <Input
                    id="cardNumber"
                    placeholder="1234 5678 9012 3456"
                    value={paymentData.cardNumber}
                    onChange={(e) => setPaymentData(prev => ({ ...prev, cardNumber: e.target.value }))}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="expiryDate">Expiry Date</Label>
                    <Input
                      id="expiryDate"
                      placeholder="MM/YY"
                      value={paymentData.expiryDate}
                      onChange={(e) => setPaymentData(prev => ({ ...prev, expiryDate: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="cvv">CVV</Label>
                    <Input
                      id="cvv"
                      placeholder="123"
                      value={paymentData.cvv}
                      onChange={(e) => setPaymentData(prev => ({ ...prev, cvv: e.target.value }))}
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="holderName">Cardholder Name</Label>
                  <Input
                    id="holderName"
                    placeholder="John Doe"
                    value={paymentData.holderName}
                    onChange={(e) => setPaymentData(prev => ({ ...prev, holderName: e.target.value }))}
                  />
                </div>
                <Button
                  onClick={handlePayment}
                  disabled={createPaymentMutation.isPending}
                  className="w-full"
                >
                  {createPaymentMutation.isPending ? "Processing..." : `Pay ₹${plans.find(p => p.id === selectedPlan)?.price}`}
                </Button>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </section>
  );
}