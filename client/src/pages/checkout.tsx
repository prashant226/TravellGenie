import { useEffect, useState } from 'react';
import { useLocation } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, CreditCard, CheckCircle } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { generatePDF } from "@/lib/pdf-generator";

const CheckoutForm = ({ itineraryId, plan, onSuccess }: { itineraryId: string, plan: string, onSuccess: () => void }) => {
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [cvv, setCvv] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !cardNumber || !expiryDate || !cvv) {
      toast({
        title: "Missing Information",
        description: "Please fill in all payment details",
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);

    try {
      // Create fake payment
      const createResponse = await apiRequest("POST", "/api/create-payment", { 
        itineraryId, 
        plan, 
        email 
      });
      const { paymentId } = await createResponse.json();

      // Simulate processing delay
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Complete fake payment
      await apiRequest("POST", "/api/complete-payment", { paymentId });

      toast({
        title: "Payment Successful",
        description: "Thank you for your purchase!",
      });
      onSuccess();
    } catch (error) {
      toast({
        title: "Payment Failed",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
      setIsProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <Label htmlFor="email">Email Address</Label>
        <Input
          id="email"
          type="email"
          placeholder="your@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>
      
      <div className="space-y-4">
        <div>
          <Label htmlFor="cardNumber">Card Number</Label>
          <Input
            id="cardNumber"
            type="text"
            placeholder="1234 5678 9012 3456"
            value={cardNumber}
            onChange={(e) => setCardNumber(e.target.value)}
            required
          />
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="expiryDate">Expiry Date</Label>
            <Input
              id="expiryDate"
              type="text"
              placeholder="MM/YY"
              value={expiryDate}
              onChange={(e) => setExpiryDate(e.target.value)}
              required
            />
          </div>
          <div>
            <Label htmlFor="cvv">CVV</Label>
            <Input
              id="cvv"
              type="text"
              placeholder="123"
              value={cvv}
              onChange={(e) => setCvv(e.target.value)}
              required
            />
          </div>
        </div>
      </div>
      
      <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
        <p className="text-sm text-yellow-800">
          🎭 This is a demo payment form. No real charges will be made. Enter any test values.
        </p>
      </div>
      
      <Button 
        type="submit" 
        className="w-full gradient-primary" 
        disabled={isProcessing}
        size="lg"
      >
        {isProcessing ? "Processing Payment..." : `Pay ₹${plan === 'basic' ? '49' : plan === 'standard' ? '99' : '149'}`}
      </Button>
    </form>
  );
};

const SuccessModal = ({ onClose, onDownload }: { onClose: () => void, onDownload: () => void }) => (
  <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
    <Card className="max-w-md w-full">
      <CardContent className="p-8 text-center">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle className="text-2xl text-green-600" />
        </div>
        <h4 className="text-2xl font-bold text-gray-900 mb-2">Payment Successful!</h4>
        <p className="text-gray-600 mb-6">Your complete itinerary is ready for download</p>

        <div className="space-y-4">
          <Button onClick={onDownload} className="w-full gradient-primary">
            Download PDF Itinerary
          </Button>
          <Button onClick={onClose} variant="outline" className="w-full">
            Plan Another Trip
          </Button>
        </div>
      </CardContent>
    </Card>
  </div>
);

export default function Checkout() {
  const [, setLocation] = useLocation();
  const [showSuccess, setShowSuccess] = useState(false);
  const { toast } = useToast();

  // Get URL parameters
  const urlParams = new URLSearchParams(window.location.search);
  const itineraryId = urlParams.get('itineraryId');
  const plan = urlParams.get('plan');

  useEffect(() => {
    if (!itineraryId || !plan) {
      setLocation('/');
      return;
    }
  }, [itineraryId, plan]);

  const handleSuccess = () => {
    setShowSuccess(true);
  };

  const handleDownload = async () => {
    if (!itineraryId) return;
    
    try {
      const response = await fetch(`/api/itinerary/${itineraryId}`);
      const itinerary = await response.json();
      await generatePDF(itinerary, plan || 'standard');
      toast({
        title: "Download Started",
        description: "Your PDF is being generated and downloaded",
      });
    } catch (error) {
      toast({
        title: "Download Error",
        description: "Failed to generate PDF",
        variant: "destructive",
      });
    }
  };

  const handleCloseSuccess = () => {
    setShowSuccess(false);
    setLocation('/');
  };

  if (!itineraryId || !plan) {
    return null;
  }

  const planDetails = {
    basic: { name: "Basic Plan", price: 49, description: "PDF with basic maps" },
    standard: { name: "Standard Plan", price: 99, description: "Complete itinerary PDF with maps and contact info" },
    premium: { name: "Premium Plan", price: 149, description: "Everything plus booking links and premium support" },
  };

  const currentPlan = planDetails[plan as keyof typeof planDetails];

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-2xl mx-auto px-4">
        <Button 
          variant="outline" 
          onClick={() => setLocation('/')}
          className="mb-8"
        >
          <ArrowLeft className="mr-2 w-4 h-4" />
          Back to Itinerary
        </Button>

        <Card>
          <CardContent className="p-8">
            <div className="text-center mb-8">
              <CreditCard className="text-4xl text-primary mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Complete Your Purchase</h2>
              <p className="text-gray-600">Secure payment powered by Stripe</p>
            </div>

            <div className="bg-gray-50 rounded-lg p-6 mb-8">
              <div className="flex justify-between items-center mb-2">
                <span className="font-medium">{currentPlan.name}</span>
                <span className="font-bold text-primary">₹{currentPlan.price}</span>
              </div>
              <div className="text-sm text-gray-600">{currentPlan.description}</div>
            </div>

            <CheckoutForm 
              itineraryId={itineraryId}
              plan={plan}
              onSuccess={handleSuccess}
            />
          </CardContent>
        </Card>
      </div>

      {showSuccess && (
        <SuccessModal 
          onClose={handleCloseSuccess}
          onDownload={handleDownload}
        />
      )}
    </div>
  );
}
