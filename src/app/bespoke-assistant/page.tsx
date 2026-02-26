
import { Sparkles } from "lucide-react";
import BespokeAssistantForm from "@/components/bespoke-assistant/bespoke-form";

export default function BespokeAssistantPage() {
  return (
    <div className="container mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <Sparkles className="mx-auto h-12 w-12 text-secondary mb-4" />
        <h1 className="text-4xl md:text-5xl font-bold mb-4">Bespoke Design Assistant</h1>
        <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
          Co-create your dream garment. Describe your vision, and our AI assistant will provide tailored suggestions for fabrics, design elements, and styling to bring it to life.
        </p>
      </div>
      
      <div className="max-w-4xl mx-auto">
        <BespokeAssistantForm />
      </div>
    </div>
  );
}
