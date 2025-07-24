import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import TopNavigation from "@/components/layout/TopNavigation";
import Sidebar from "@/components/layout/Sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function Reports() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  if (isLoading || !isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <TopNavigation />
      
      <div className="flex pt-16">
        <Sidebar />
        
        <div className="flex-1 ml-64 p-8">
          {/* Page Header */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900">Reports & Analytics</h2>
            <p className="text-gray-600">Generate comprehensive reports and analyze performance</p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Reports & Analytics Dashboard</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">
                Reports and analytics functionality will be implemented here. This will include:
              </p>
              <ul className="mt-4 space-y-2 text-sm text-gray-600">
                <li>• Project performance reports</li>
                <li>• Budget utilization analysis</li>
                <li>• Resource efficiency metrics</li>
                <li>• ROI calculations and forecasts</li>
                <li>• Custom report generation</li>
                <li>• Data export capabilities (PDF, Excel, CSV)</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
