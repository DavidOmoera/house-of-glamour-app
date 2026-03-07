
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
    signInWithPopup,
    createUserWithEmailAndPassword, 
    AuthError, 
    updateProfile, 
    type User as FirebaseUser,
    getAdditionalUserInfo
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp, type Firestore } from "firebase/firestore";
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

const createOrUpdateUserProfileDocument = async (firestore: Firestore, user: FirebaseUser) => {
    const userRef = doc(firestore, 'users', user.uid);
    
    try {
        const docSnap = await getDoc(userRef);

        if (!docSnap.exists()) {
            // Document doesn't exist, so this is a new user signup.
            const userData = {
                id: user.uid,
                displayName: user.displayName,
                email: user.email,
                profileImageUrl: user.photoURL,
                role: 'customer' as const,
                status: 'active' as const,
                aiGenerationsUsed: 0, // Initialize the counter for new users
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
            };
            await setDoc(userRef, userData);
        } else {
            // Document exists, this is a returning user login (e.g. from Google sign-in)
            // We only update fields that might change.
             const userData: any = {
                displayName: user.displayName,
                email: user.email,
                profileImageUrl: user.photoURL,
                updatedAt: serverTimestamp(),
            };
            // IMPORTANT: Only add aiGenerationsUsed if it's missing. Do not overwrite it.
            if (docSnap.data().aiGenerationsUsed === undefined) {
                userData.aiGenerationsUsed = 0;
            }
            await setDoc(userRef, userData, { merge: true });
        }
    } catch (serverError) {
        const isNewUser = !(await getDoc(userRef)).exists();
        const permissionError = new FirestorePermissionError({
            path: userRef.path,
            operation: isNewUser ? 'create' : 'update',
        });
        errorEmitter.emit('permission-error', permissionError);
    }
};


export default function SignupPage() {
  const loginImage = PlaceHolderImages.find((img) => img.id === 'login-hero');
  const auth = useAuth();
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const { toast } = useToast();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isGoogleLoading, setGoogleLoading] = useState(false);
  const [isEmailLoading, setEmailLoading] = useState(false);

  useEffect(() => {
    if (!isUserLoading && user) {
      router.push('/');
    }
  }, [user, isUserLoading, router]);

  const handleGoogleSignIn = async () => {
    setGoogleLoading(true);
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    try {
      const result = await signInWithPopup(auth, provider);
      if (result) {
        await createOrUpdateUserProfileDocument(firestore, result.user);
        toast({ title: "Account created successfully!" });
        // The useEffect will handle redirection.
      }
    } catch (error) {
      console.error("Google Sign-Up Error:", error);
      const authError = error as AuthError;
       if (authError.code !== 'auth/popup-closed-by-user') {
        toast({
          title: "Uh oh! Something went wrong.",
          description: `Could not sign up with Google: ${authError.message}`,
          variant: "destructive",
        });
       }
    } finally {
        setGoogleLoading(false);
    }
  };

  const handleEmailSignUp = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setEmailLoading(true);
    const formData = new FormData(event.currentTarget);
    const displayName = formData.get('displayName') as string;
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;
    const confirmPassword = formData.get('confirmPassword') as string;
    
    if (!displayName || !email || !password || !confirmPassword) {
        toast({ title: "Please fill all fields.", variant: "destructive" });
        setEmailLoading(false);
        return;
    }

    if (password !== confirmPassword) {
      toast({ title: "Passwords do not match.", variant: "destructive" });
      setEmailLoading(false);
      return;
    }

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(userCredential.user, { displayName });
      
      const userWithDisplayName = {
        ...userCredential.user,
        displayName: displayName,
        photoURL: userCredential.user.photoURL 
      };
      
      await createOrUpdateUserProfileDocument(firestore, userWithDisplayName as FirebaseUser);

      toast({ title: "Account created successfully!" });
      // The useEffect for `user` will handle the redirect.
    } catch (error) {
        console.error(error);
        const authError = error as AuthError;
        toast({
            title: "Uh oh! Something went wrong.",
            description: authError.code === 'auth/email-already-in-use' 
              ? 'This email is already in use. Please sign in.'
              : authError.message,
            variant: "destructive",
        });
    } finally {
        setEmailLoading(false);
    }
  };

  if (isUserLoading) {
    return (
        <div className="w-full min-h-[calc(100vh-4rem)] flex items-center justify-center">
            <Loader2 className="h-16 w-16 animate-spin" />
        </div>
    );
  }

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
            <h1 className="text-3xl font-bold">Create an Account</h1>
            <p className="text-balance text-muted-foreground">
              Enter your details below to create your account.
            </p>
          </div>
          <form onSubmit={handleEmailSignUp}>
            <div className="grid gap-4">
                <div className="grid gap-2">
                    <Label htmlFor="displayName">Display Name</Label>
                    <Input id="displayName" name="displayName" type="text" placeholder="Jane Doe" required autoComplete="name" />
                </div>
                <div className="grid gap-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" name="email" type="email" placeholder="m@example.com" required autoComplete="email" />
                </div>
                <div className="grid gap-2 relative">
                    <Label htmlFor="password">Password</Label>
                    <Input id="password" name="password" type={showPassword ? "text" : "password"} required autoComplete="new-password" />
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
                <div className="grid gap-2 relative">
                    <Label htmlFor="confirmPassword">Confirm Password</Label>
                    <Input id="confirmPassword" name="confirmPassword" type={showConfirmPassword ? "text" : "password"} required autoComplete="new-password" />
                     <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute bottom-1 right-1 h-7 w-7"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      aria-label="Toggle confirm password visibility"
                    >
                      {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                </div>
                <Button type="submit" className="w-full" disabled={isEmailLoading || isGoogleLoading}>
                     {isEmailLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Create Account
                </Button>
            </div>
          </form>
           <div className="relative my-4">
            <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-2 text-muted-foreground">
                Or sign up with
                </span>
            </div>
          </div>
          <Button variant="outline" className="w-full" onClick={handleGoogleSignIn} disabled={isEmailLoading || isGoogleLoading}>
            {isGoogleLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <GoogleIcon className="mr-2 h-4 w-4" />}
            Sign up with Google
          </Button>
          <div className="mt-4 text-center text-sm">
            Already have an account?{" "}
            <Link href="/login" className="underline text-secondary">
              Sign in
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
