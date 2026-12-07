"use client";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { LogOut, HelpCircle } from "lucide-react";
import { authApi } from "@/api/auth/index";
import { useRouter } from "next/navigation";
import { useUser } from "@/store/authStore";

export function HeaderAdmin() {
  const router = useRouter();
  const user = useUser();

  const handleLogout = async () => {
    try {
      await authApi.logout();
      router.push("/auth");
    } catch (error) {
      console.error("Logout failed:", error);
      router.push("/auth");
    }
  };

  if (!user) {
    return null;
  }

  return (
    <header className="flex h-14 items-center justify-end  border-gray-200 bg-white px-4">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm">
          <HelpCircle className="h-4 w-4" />
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="relative h-8 w-8 rounded-full">
              <Avatar className="h-8 w-8">
                <AvatarImage
                  src={user.avatar || "/placeholder.svg"}
                  alt={user.avatar}
                />
                <AvatarFallback className="bg-blue-600 text-white text-sm">
                  {user.firstName
                    ? user.firstName[0].toUpperCase() +
                      (user.lastName ? user.lastName[0].toUpperCase() : "")
                    : "U"}
                </AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-80" align="end" forceMount>
            <DropdownMenuLabel className="font-normal">
              <div className="flex items-center gap-3 p-2">
                <Avatar className="h-12 w-12">
                  <AvatarImage
                    src={user.avatar || "/placeholder.svg"}
                    alt={user.firstName}
                  />
                  <AvatarFallback className="bg-blue-600 text-white">
                    {user.firstName
                      ? user.firstName[0].toUpperCase() +
                        (user.lastName ? user.lastName[0].toUpperCase() : "")
                      : "U"}
                  </AvatarFallback>
                </Avatar>
                <div className="flex flex-col space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium leading-none">
                      {user.firstName} {user.lastName}
                    </span>
                  </div>
                  <span className="text-xs leading-none text-muted-foreground">
                    {user.email}
                  </span>
                </div>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="cursor-pointer text-red-600 focus:text-red-600"
              onClick={handleLogout}
            >
              <LogOut className="mr-2 h-4 w-4" />
              <span>Log out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
