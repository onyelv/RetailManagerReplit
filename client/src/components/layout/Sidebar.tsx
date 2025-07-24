import { Link, useLocation } from "wouter";
import { 
  BarChart3, 
  FolderOpen, 
  DollarSign, 
  Users, 
  FileBarChart, 
  UserCog, 
  Shield, 
  Download 
} from "lucide-react";
import { cn } from "@/lib/utils";

const navigation = [
  { name: "Dashboard", href: "/", icon: BarChart3 },
  { name: "Projects", href: "/projects", icon: FolderOpen },
  { name: "Budget Tracking", href: "/budget-tracking", icon: DollarSign },
  { name: "Resource Allocation", href: "/resource-allocation", icon: Users },
  { name: "Reports & Analytics", href: "/reports", icon: FileBarChart },
  { name: "User Management", href: "/user-management", icon: UserCog },
];

const secondaryNavigation = [
  { name: "Security Settings", href: "/security", icon: Shield },
  { name: "Export Data", href: "/export", icon: Download },
];

export default function Sidebar() {
  const [location] = useLocation();

  return (
    <div className="w-64 bg-white shadow-sm h-screen fixed left-0 overflow-y-auto">
      <div className="p-6">
        <nav className="space-y-2">
          {navigation.map((item) => {
            const isActive = location === item.href;
            return (
              <Link key={item.name} href={item.href}>
                <a
                  className={cn(
                    "group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors",
                    isActive
                      ? "bg-primary/10 text-primary"
                      : "text-gray-700 hover:bg-gray-50 hover:text-gray-900"
                  )}
                >
                  <item.icon
                    className={cn(
                      "mr-3 h-5 w-5 transition-colors",
                      isActive ? "text-primary" : "text-gray-400 group-hover:text-gray-500"
                    )}
                  />
                  {item.name}
                </a>
              </Link>
            );
          })}
          
          <div className="pt-6 mt-6 border-t border-gray-200">
            {secondaryNavigation.map((item) => {
              const isActive = location === item.href;
              return (
                <Link key={item.name} href={item.href}>
                  <a
                    className={cn(
                      "group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors",
                      isActive
                        ? "bg-primary/10 text-primary"
                        : "text-gray-700 hover:bg-gray-50 hover:text-gray-900"
                    )}
                  >
                    <item.icon
                      className={cn(
                        "mr-3 h-5 w-5 transition-colors",
                        isActive ? "text-primary" : "text-gray-400 group-hover:text-gray-500"
                      )}
                    />
                    {item.name}
                  </a>
                </Link>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
}
