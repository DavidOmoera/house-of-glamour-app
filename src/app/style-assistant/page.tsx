import { Sparkles } from "lucide-react";
import AssistantForm from "@/components/style-assistant/assistant-form";

export default function StyleAssistantPage() {
  return (
    <div className="container mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <Sparkles className="mx-auto h-12 w-12 text-secondary mb-4" />
        <h1 className="text-4xl md:text-5xl font-bold mb-4">Doam AI Style Assistant</h1>
        <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
          Let our generative AI stylist, Doam, create the perfect look for you. Simply describe the occasion and your style preferences to receive personalized outfit recommendations from our collections.
        </p>
      </div>
      
      <div className="max-w-4xl mx-auto">
        <AssistantForm />
      </div>
    </div>
  );
}
