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
        <div className="text-center mb-16">
          <div className="relative inline-block">
            <h2 className="text-5xl font-black bg-gradient-to-r from-blue-600 via-purple-600 to-emerald-600 bg-clip-text text-transparent mb-6">
              Choose Your Perfect Plan
            </h2>
            <div className="absolute -inset-2 bg-gradient-to-r from-blue-600/20 via-purple-600/20 to-emerald-600/20 blur-2xl -z-10 rounded-full animate-pulse"></div>
          </div>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto font-medium">
            Unlock premium features and get your beautifully formatted travel itinerary
          </p>
          <div className="mt-4 flex justify-center space-x-2">
            <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></div>
            <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
          </div>
        </div>

        {!showPaymentForm ? (
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {plans.map((plan) => (
              <Card 
                key={plan.id} 
                className={`relative group transition-all duration-500 hover:scale-105 cursor-pointer border-0 shadow-xl hover:shadow-2xl overflow-hidden ${
                  plan.popular ? 'ring-4 ring-purple-500/50 shadow-purple-500/25 transform scale-105' : 'hover:shadow-blue-500/20'
                }`}
              >
                {/* Gradient Background */}
                <div className={`absolute inset-0 bg-gradient-to-br ${
                  plan.id === 'basic' ? 'from-blue-50 via-indigo-50 to-purple-50' :
                  plan.id === 'standard' ? 'from-purple-50 via-pink-50 to-rose-100' :
                  'from-emerald-50 via-teal-50 to-cyan-100'
                } opacity-80`}></div>
                
                {/* Animated border effect */}
                <div className={`absolute inset-0 bg-gradient-to-r ${
                  plan.id === 'basic' ? 'from-blue-400/20 to-indigo-500/20' :
                  plan.id === 'standard' ? 'from-purple-500/20 via-pink-500/20 to-rose-500/20' :
                  'from-emerald-500/20 via-teal-500/20 to-cyan-500/20'
                } opacity-0 group-hover:opacity-100 transition-all duration-300 blur-xl`}></div>

                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 z-20">
                    <Badge className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-4 py-2 text-sm font-bold shadow-lg animate-bounce">
                      ⭐ Most Popular
                    </Badge>
                  </div>
                )}

                <div className="relative z-10">
                  <CardHeader className="text-center pb-4">
                    <CardTitle className={`text-2xl font-bold mb-4 bg-gradient-to-r ${
                      plan.id === 'basic' ? 'from-blue-600 to-indigo-600' :
                      plan.id === 'standard' ? 'from-purple-600 to-pink-600' :
                      'from-emerald-600 to-teal-600'
                    } bg-clip-text text-transparent`}>
                      {plan.name}
                    </CardTitle>
                    <div className="mb-4">
                      <span className={`text-5xl font-black bg-gradient-to-r ${
                        plan.id === 'basic' ? 'from-blue-600 to-indigo-600' :
                        plan.id === 'standard' ? 'from-purple-600 to-pink-600' :
                        'from-emerald-600 to-teal-600'
                      } bg-clip-text text-transparent`}>
                        ₹{plan.price}
                      </span>
                    </div>
                    <p className="text-gray-600 font-medium">{plan.description}</p>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-4 mb-8">
                      {plan.features.map((feature, index) => (
                        <li key={index} className="flex items-center group/item">
                          <div className={`mr-3 p-1.5 rounded-full bg-gradient-to-r ${
                            plan.id === 'basic' ? 'from-blue-500 to-indigo-500' :
                            plan.id === 'standard' ? 'from-purple-500 to-pink-500' :
                            'from-emerald-500 to-teal-500'
                          } shadow-lg`}>
                            <Check className="h-4 w-4 text-white" />
                          </div>
                          <span className="text-gray-700 font-medium group-hover/item:text-gray-900 transition-colors">
                            {feature}
                          </span>
                        </li>
                      ))}
                    </ul>
                    <Button
                      onClick={() => handleSelectPlan(plan.id)}
                      className={`w-full py-4 font-bold text-lg transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 bg-gradient-to-r ${
                        plan.id === 'basic' ? 'from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700' :
                        plan.id === 'standard' ? 'from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700' :
                        'from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700'
                      } text-white border-0 rounded-xl`}
                    >
                      <Download className="w-5 h-5 mr-2" />
                      Get Premium PDF
                    </Button>
                  </CardContent>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <div className="max-w-lg mx-auto">
            <Card className="border-0 shadow-2xl overflow-hidden bg-gradient-to-br from-white via-gray-50 to-blue-50">
              {/* Animated background */}
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 via-purple-500/5 to-emerald-500/5 animate-pulse"></div>
              
              <CardHeader className="text-center relative z-10 bg-gradient-to-r from-blue-600 to-purple-600 text-white pb-8">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-white/20 rounded-full">
                      <CreditCard className="w-6 h-6" />
                    </div>
                    <CardTitle className="text-2xl font-bold">Secure Payment</CardTitle>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowPaymentForm(false)}
                    className="text-white hover:bg-white/20 rounded-full"
                  >
                    <X className="w-5 h-5" />
                  </Button>
                </div>
                <div className="bg-white/20 rounded-2xl p-4 backdrop-blur-sm">
                  <p className="text-xl font-bold">
                    {plans.find(p => p.id === selectedPlan)?.name} Plan
                  </p>
                  <p className="text-3xl font-black mt-2">
                    ₹{plans.find(p => p.id === selectedPlan)?.price}
                  </p>
                </div>
              </CardHeader>
              <CardContent className="space-y-6 p-8 relative z-10">
                {/* Demo notice */}
                <div className="bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200 rounded-xl p-4 mb-6">
                  <p className="text-sm text-yellow-800 font-medium text-center">
                    🎭 Demo Payment - No real charges will be made. Enter any test values.
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="cardNumber" className="text-gray-700 font-semibold">Card Number</Label>
                  <Input
                    id="cardNumber"
                    placeholder="1234 5678 9012 3456"
                    value={paymentData.cardNumber}
                    onChange={(e) => setPaymentData(prev => ({ ...prev, cardNumber: e.target.value }))}
                    className="h-12 border-2 border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-300 rounded-xl"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="expiryDate" className="text-gray-700 font-semibold">Expiry Date</Label>
                    <Input
                      id="expiryDate"
                      placeholder="MM/YY"
                      value={paymentData.expiryDate}
                      onChange={(e) => setPaymentData(prev => ({ ...prev, expiryDate: e.target.value }))}
                      className="h-12 border-2 border-gray-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all duration-300 rounded-xl"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="cvv" className="text-gray-700 font-semibold">CVV</Label>
                    <Input
                      id="cvv"
                      placeholder="123"
                      value={paymentData.cvv}
                      onChange={(e) => setPaymentData(prev => ({ ...prev, cvv: e.target.value }))}
                      className="h-12 border-2 border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 transition-all duration-300 rounded-xl"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="holderName" className="text-gray-700 font-semibold">Cardholder Name</Label>
                  <Input
                    id="holderName"
                    placeholder="John Doe"
                    value={paymentData.holderName}
                    onChange={(e) => setPaymentData(prev => ({ ...prev, holderName: e.target.value }))}
                    className="h-12 border-2 border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-300 rounded-xl"
                  />
                </div>
                
                <Button
                  onClick={handlePayment}
                  disabled={createPaymentMutation.isPending}
                  className="w-full h-14 text-lg font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-emerald-600 hover:from-blue-700 hover:via-purple-700 hover:to-emerald-700 text-white border-0 rounded-xl shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300 disabled:opacity-70 disabled:transform-none"
                >
                  {createPaymentMutation.isPending ? (
                    <div className="flex items-center space-x-2">
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Processing Payment...</span>
                    </div>
                  ) : (
                    <div className="flex items-center space-x-2">
                      <CreditCard className="w-6 h-6" />
                      <span>Pay ₹{plans.find(p => p.id === selectedPlan)?.price} Securely</span>
                    </div>
                  )}
                </Button>
                
                {/* Security badges */}
                <div className="flex items-center justify-center space-x-4 pt-4 border-t border-gray-200">
                  <div className="flex items-center space-x-1 text-gray-500 text-xs">
                    <div className="w-4 h-4 bg-green-500 rounded-full flex items-center justify-center">
                      <Check className="w-2 h-2 text-white" />
                    </div>
                    <span>256-bit SSL</span>
                  </div>
                  <div className="flex items-center space-x-1 text-gray-500 text-xs">
                    <div className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
                      <Check className="w-2 h-2 text-white" />
                    </div>
                    <span>Secure Payment</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </section>
  );
}