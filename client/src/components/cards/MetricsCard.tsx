import { Card, CardContent } from "@/components/ui/card";
import { DollarSign, FolderOpen, PieChart, Users } from "lucide-react";

interface MetricsCardProps {
  title: string;
  value: string;
  change: string;
  changeLabel: string;
  icon: "dollar-sign" | "project-diagram" | "chart-pie" | "users";
  loading?: boolean;
}

const iconMap = {
  "dollar-sign": DollarSign,
  "project-diagram": FolderOpen,
  "chart-pie": PieChart,
  "users": Users,
};

const iconColorMap = {
  "dollar-sign": "text-primary bg-primary/10",
  "project-diagram": "text-blue-500 bg-blue-50",
  "chart-pie": "text-orange-500 bg-orange-50",
  "users": "text-green-500 bg-green-50",
};

export default function MetricsCard({ 
  title, 
  value, 
  change, 
  changeLabel, 
  icon, 
  loading 
}: MetricsCardProps) {
  const IconComponent = iconMap[icon];
  const iconClasses = iconColorMap[icon];

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <div className="h-4 bg-gray-200 rounded animate-pulse w-20"></div>
              <div className="h-8 bg-gray-200 rounded animate-pulse w-16"></div>
            </div>
            <div className="p-3 bg-gray-100 rounded-full animate-pulse">
              <div className="h-6 w-6 bg-gray-200 rounded"></div>
            </div>
          </div>
          <div className="mt-4 flex items-center space-x-2">
            <div className="h-4 bg-gray-200 rounded animate-pulse w-12"></div>
            <div className="h-4 bg-gray-200 rounded animate-pulse w-24"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">{title}</p>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
          </div>
          <div className={`p-3 rounded-full ${iconClasses}`}>
            <IconComponent className="h-6 w-6" />
          </div>
        </div>
        <div className="mt-4 flex items-center">
          <span className="text-sm text-green-600">{change}</span>
          {changeLabel && <span className="text-sm text-gray-500 ml-2">{changeLabel}</span>}
        </div>
      </CardContent>
    </Card>
  );
}
