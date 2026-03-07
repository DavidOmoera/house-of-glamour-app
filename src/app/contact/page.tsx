
import { Mail } from 'lucide-react';
import ContactForm from '@/components/contact/contact-form';

export default function ContactPage() {
  return (
    <div className="container mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <Mail className="mx-auto h-12 w-12 text-secondary mb-4" />
        <h1 className="text-4xl md:text-5xl font-bold mb-4">Contact Us</h1>
        <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
          Have a question or a project in mind? We'd love to hear from you. Fill out the form below or reach out to us directly.
        </p>
      </div>
      
      <div className="max-w-2xl mx-auto">
        <div className="grid md:grid-cols-2 gap-8 mb-12 text-center">
            <div>
                <h3 className="text-xl font-semibold mb-2">General Inquiries</h3>
                <a href="mailto:info@houseofglamourfashion.com" className="text-secondary hover:underline">info@houseofglamourfashion.com</a>
            </div>
            <div>
                <h3 className="text-xl font-semibold mb-2">Consultations</h3>
                <a href="tel:08034501188" className="text-muted-foreground hover:text-secondary">08034501188</a>
                <a href="tel:08092486173" className="block text-muted-foreground hover:text-secondary">08092486173</a>
            </div>
        </div>
        <ContactForm />
      </div>
    </div>
  );
}
