
'use client';

import Image from "next/image";
import Link from "next/link";
import { useRouter } from 'next/navigation';
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import Logo from "@/components/logo";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useAuth, useFirestore, useUser } from "@/firebase";
import { 
    GoogleAuthProvider, 
    signInWithRedirect, 
    signInWithEmailAndPassword, 
    AuthError,
    getRedirectResult,
    getAdditionalUserInfo,
    type User as FirebaseUser
} from 'firebase/auth';
import { doc, setDoc, serverTimestamp, type Firestore } from "firebase/firestore";
import { errorEmitter } from "@/firebase/error-emitter";
import { FirestorePermissionError } from "@/firebase/errors";
import { Eye, EyeOff, Loader2 } from "lucide-react";

function GoogleIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 48 48" {...props}>
        <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
        <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
        <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
        <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
        <path fill="none" d="M0 0h48v48H0z"></path>
    </svg>
  );
}

const createOrUpdateUserProfileDocument = (firestore: Firestore, user: FirebaseUser, isNewUser: boolean) => {
    const userRef = doc(firestore, 'users', user.uid);

    const providerData = {
        displayName: user.displayName,
        profileImageUrl: user.photoURL,
        email: user.email,
        updatedAt: serverTimestamp(),
    };

    let userData;
    let options = {};

    if (isNewUser) {
        userData = {
            ...providerData,
            id: user.uid,
            role: 'customer' as const,
            status: 'active' as const,
            aiGenerationsUsed: 0,
            createdAt: serverTimestamp(),
        };
    } else {
        userData = providerData;
        options = { merge: true };
    }

    setDoc(userRef, userData, options).catch(async (serverError) => {
        const permissionError = new FirestorePermissionError({
            path: userRef.path,
            operation: isNewUser ? 'create' : 'update',
            requestResourceData: userData,
        });
        errorEmitter.emit('permission-error', permissionError);
    });
};


export default function LoginPage() {
  const loginImage = PlaceHolderImages.find((img) => img.id === 'login-hero');
  const auth = useAuth();
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const { toast } = useToast();
  const [showPassword, setShowPassword] = useState(false);
  const [isProcessingRedirect, setIsProcessingRedirect] = useState(true); // Start as true

  useEffect(() => {
    // This effect runs once on mount to handle the redirect result from Google.
    getRedirectResult(auth)
      .then((result) => {
        if (result) {
          const additionalUserInfo = getAdditionalUserInfo(result);
          // Always sync profile data from Google, but only set creation-time fields for new users.
          createOrUpdateUserProfileDocument(firestore, result.user, additionalUserInfo?.isNewUser ?? false);
          toast({ title: "Signed in successfully!" });
          router.push('/');
        } else {
          // If there's no result, it means the user is just visiting the login page,
          // not returning from a redirect. We can stop the redirect processing spinner.
          setIsProcessingRedirect(false);
        }
      })
      .catch((error) => {
        console.error("Google Sign-In Redirect Error:", error);
        const authError = error as AuthError;
        toast({
          title: "Uh oh! Something went wrong.",
          description: `Could not sign in with Google: ${authError.message}`,
          variant: "destructive",
        });
        setIsProcessingRedirect(false); // Stop processing on error too.
      });
  }, [auth, toast, firestore, router]);

  useEffect(() => {
    // This effect handles the case where a user who is ALREADY logged in
    // navigates to the login page. We should redirect them to the homepage.
    if (!isUserLoading && !isProcessingRedirect && user) {
      router.push('/');
    }
  }, [user, isUserLoading, isProcessingRedirect, router]);
  
  const handleGoogleSignIn = async () => {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    try {
      await signInWithRedirect(auth, provider);
    } catch (error) {
      console.error("Google Sign-In Error:", error);
      const authError = error as AuthError;
      toast({
        title: "Uh oh! Something went wrong.",
        description: `Could not start Google Sign-In: ${authError.message}`,
        variant: "destructive",
      });
    }
  };

  const handleEmailSignIn = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    if (!email || !password) {
        toast({ title: "Please enter email and password.", variant: "destructive" });
        return;
    }

    try {
      await signInWithEmailAndPassword(auth, email, password);
      // The useEffect for `user` will handle the redirect.
      toast({ title: "Signed in successfully!" });
    } catch (error) {
        console.error(error);
        const authError = error as AuthError;
        let description = authError.message;
        if (authError.code === 'auth/invalid-credential' || authError.code === 'auth/user-not-found' || authError.code === 'auth/wrong-password') {
            description = 'Invalid email or password. Please try again.';
        }
        toast({
            title: "Sign in failed",
            description: description,
            variant: "destructive",
        });
    }
  };

  // Show a loading spinner if we are still checking the auth state OR processing a redirect.
  // This prevents the login form from flashing before we redirect.
  if (isUserLoading || isProcessingRedirect) {
    return (
        <div className="w-full min-h-[calc(100vh-4rem)] flex items-center justify-center">
            <Loader2 className="h-16 w-16 animate-spin" />
        </div>
    );
  }

  // If we're done loading and there's still a user, they should have been redirected.
  // But as a fallback, don't render the form if they are logged in.
  if (user) {
    return null;
  }

  return (
    <div className="w-full lg:grid lg:min-h-[calc(100vh-4rem)] lg:grid-cols-2 xl:min-h-[calc(100vh-4rem)]">
      <div className="flex items-center justify-center py-12 px-4">
        <div className="mx-auto grid w-full max-w-sm gap-6">
          <div className="grid gap-2 text-center">
             <div className="flex justify-center mb-4">
                <Logo />
             </div>
            <h1 className="text-3xl font-bold">Welcome Back</h1>
            <p className="text-balance text-muted-foreground">
              Sign in to access your account.
            </p>
          </div>
          <form onSubmit={handleEmailSignIn}>
            <div className="grid gap-4">
                <div className="grid gap-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" name="email" type="email" placeholder="m@example.com" required />
                </div>
                <div className="grid gap-2 relative">
                    <div className="flex items-center">
                      <Label htmlFor="password">Password</Label>
                      <Link href="#" className="ml-auto inline-block text-sm underline">
                        Forgot your password?
                      </Link>
                    </div>
                    <Input id="password" name="password" type={showPassword ? "text" : "password"} required />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute bottom-1 right-1 h-7 w-7"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label="Toggle password visibility"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                </div>
                <Button type="submit" className="w-full">
                    Sign in
                </Button>
            </div>
          </form>
          <div className="relative my-4">
            <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-2 text-muted-foreground">
                Or continue with
                </span>
            </div>
          </div>
          <Button variant="outline" className="w-full" onClick={handleGoogleSignIn}>
            <GoogleIcon className="mr-2 h-4 w-4" />
            Sign in with Google
          </Button>
          <div className="mt-4 text-center text-sm">
            Don&apos;t have an account?{" "}
            <Link href="/signup" className="underline text-secondary">
              Sign up
            </Link>
          </div>
        </div>
      </div>
      <div className="hidden bg-muted lg:block relative">
        {loginImage && (
            <Image
            src={loginImage.imageUrl}
            alt={loginImage.description}
            fill
            className="object-cover"
            data-ai-hint={loginImage.imageHint}
            />
        )}
         <div className="absolute inset-0 bg-gradient-to-t from-background/50 to-transparent" />
      </div>
    </div>
  )
}
