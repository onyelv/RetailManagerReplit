
import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Briefcase, Plane, PlusCircle, Package } from "lucide-react";

const accountTypes = [
  {
    id: "Corporate Transport",
    title: "Corporate Transport",
    description: "Professional rides in and around the city for business purposes",
    icon: Briefcase,
    color: "#272938"
  },
  {
    id: "Airport Transport",
    title: "Airport Transport", 
    description: "Get to the airport on time for your flights",
    icon: Plane,
    color: "#272938"
  },
  {
    id: "NEMT",
    title: "NEMT",
    description: "Non-Emergency Medical Transportation services",
    icon: PlusCircle,
    color: "#272938"
  },
  {
    id: "Pharmacy Deliveries",
    title: "Pharmacy Deliveries",
    description: "Prescription and medical supply delivery services",
    icon: Package,
    color: "#272938"
  }
];

export default function AccountSetup() {
  const [selectedAccountType, setSelectedAccountType] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (!isAuthenticated) {
      window.location.href = "/api/login";
      return;
    }
    
    // If user already has an account type, redirect to main app
    if (user?.accountType && user.accountType !== "Corporate Transport") {
      window.location.href = "/";
      return;
    }
  }, [isAuthenticated, user]);

  const handleAccountTypeSelect = async () => {
    if (!selectedAccountType) {
      toast({
        title: "Please select an account type",
        description: "Choose the service type that best fits your needs",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch("/api/users/account-type", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ accountType: selectedAccountType }),
      });

      if (!response.ok) {
        throw new Error("Failed to update account type");
      }

      toast({
        title: "Account setup complete!",
        description: `Your account is now configured for ${selectedAccountType}`,
      });

      // Redirect to main app
      setTimeout(() => {
        window.location.href = "/";
      }, 1000);
    } catch (error) {
      toast({
        title: "Setup failed",
        description: "There was an error setting up your account. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-4xl">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-bold text-gray-900 mb-2">
            Welcome to TransportPro!
          </CardTitle>
          <p className="text-gray-600 text-lg">
            Let's set up your account. What type of transportation service do you need?
          </p>
        </CardHeader>
        <CardContent className="p-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            {accountTypes.map((type) => {
              const IconComponent = type.icon;
              return (
                <button
                  key={type.id}
                  onClick={() => setSelectedAccountType(type.id)}
                  className={`p-6 rounded-xl border-2 transition-all duration-200 text-left hover:shadow-lg ${
                    selectedAccountType === type.id
                      ? 'border-blue-500 bg-blue-50 shadow-md'
                      : 'border-gray-200 bg-white hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-start space-x-4">
                    <div className="flex-shrink-0">
                      <IconComponent 
                        className="w-8 h-8" 
                        style={{ color: type.color }} 
                      />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold text-gray-900 mb-2">
                        {type.title}
                      </h3>
                      <p className="text-gray-600 text-sm leading-relaxed">
                        {type.description}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
          
          <div className="text-center">
            <Button
              onClick={handleAccountTypeSelect}
              disabled={!selectedAccountType || isLoading}
              className="px-8 py-3 text-lg font-semibold"
              style={{ backgroundColor: "#272938" }}
            >
              {isLoading ? "Setting up..." : "Continue"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
