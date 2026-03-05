
'use client';

import { useFormStatus } from 'react-dom';
import { useActionState, useEffect, useRef } from 'react';
import { useToast } from '@/hooks/use-toast';
import { submitInquiry, type ContactFormState } from '@/app/actions/contact';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Loader2, Send } from 'lucide-react';
import { useUser } from '@/firebase';


function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} size="lg" className="w-full">
      {pending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Submitting...
        </>
      ) : (
        <>
          Send Message <Send className="ml-2 h-4 w-4" />
        </>
      )}
    </Button>
  );
}


export default function ContactForm() {
  const initialState: ContactFormState = { message: '' };
  const [state, formAction] = useActionState(submitInquiry, initialState);
  const { toast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);
  const { user } = useUser();

  useEffect(() => {
    if (state.message === 'success') {
      toast({
        title: 'Inquiry Submitted!',
        description: "Thank you for reaching out. We'll get back to you soon.",
      });
      formRef.current?.reset();
    } else if (state.message && state.message !== '') {
       toast({
        title: 'Error',
        description: state.message,
        variant: 'destructive',
      });
    }
  }, [state, toast]);

  return (
    <form ref={formRef} action={formAction} className="space-y-6">
       <div className="grid md:grid-cols-2 gap-6">
        <div className="space-y-2">
            <Label htmlFor="name">Full Name</Label>
            <Input id="name" name="name" defaultValue={user?.displayName ?? state.fields?.name} required />
        </div>
         <div className="space-y-2">
            <Label htmlFor="email">Email Address</Label>
            <Input id="email" name="email" type="email" defaultValue={user?.email ?? state.fields?.email} required />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="subject">Subject</Label>
        <Input id="subject" name="subject" defaultValue={state.fields?.subject} required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="message">Message</Label>
        <Textarea id="message" name="message" rows={6} defaultValue={state.fields?.message} required />
      </div>
      <div className="text-center">
        <SubmitButton />
      </div>
       {state.issues && (
          <div className="text-destructive text-sm">
            <ul>
              {state.issues.map((issue) => (
                <li key={issue}>- {issue}</li>
              ))}
            </ul>
          </div>
        )}
    </form>
  );
}
