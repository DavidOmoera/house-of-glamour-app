
"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { LogOut, User as UserIcon, Shield, Replace } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useUser, useAuth } from "@/firebase"
import { signOut } from "firebase/auth"
import { useToast } from "@/hooks/use-toast"
import { Skeleton } from "../ui/skeleton"
import { useAdmin } from "@/hooks/use-admin"

export function UserNav() {
  const { user, isUserLoading } = useUser();
  const { isAdmin, isLoading: isAdminLoading } = useAdmin();
  const auth = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const handleLogout = async (options: { switchAccount?: boolean } = {}) => {
    try {
      await signOut(auth);
      if (!options.switchAccount) {
        toast({ title: "Signed out." });
      }
      router.push(options.switchAccount ? '/login' : '/');
      router.refresh(); // Force a refresh to ensure state is cleared
    } catch (error) {
      console.error(error);
      toast({ title: "Failed to sign out.", variant: "destructive" });
    }
  }

  if (isUserLoading || isAdminLoading) {
    return <Skeleton className="h-8 w-8 rounded-full" />
  }

  if (!user) {
    return (
      <Button asChild variant="secondary" className="hidden md:flex">
        <Link href="/login">Login</Link>
      </Button>
    )
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-8 w-8 rounded-full">
          <Avatar className="h-8 w-8">
            <AvatarImage src={user.photoURL ?? ""} alt={user.displayName ?? ""} />
            <AvatarFallback>{user.displayName?.[0].toUpperCase() ?? user.email?.[0].toUpperCase()}</AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="end" forceMount>
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium leading-none">{user.displayName}</p>
            <p className="text-xs leading-none text-muted-foreground">
              {user.email}
            </p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          {isAdmin && (
            <DropdownMenuItem asChild>
              <Link href="/admin">
                <Shield className="mr-2 h-4 w-4" />
                Admin
              </Link>
            </DropdownMenuItem>
          )}
          <DropdownMenuItem asChild>
             <Link href="/profile">
                <UserIcon className="mr-2 h-4 w-4" />
                Profile
             </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
             <Link href="/orders">Order History</Link>
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => handleLogout({ switchAccount: true })}>
          <Replace className="mr-2 h-4 w-4" />
          <span>Switch account</span>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handleLogout()}>
          <LogOut className="mr-2 h-4 w-4" />
          <span>Log out</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
