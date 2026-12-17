import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Mail, MapPin, Phone, Send } from 'lucide-react';
import { publicService } from '../../services/publicService';

export default function Contact() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm();

  const onSubmit = async (values) => {
    try {
      const res = await publicService.submitContact(values);
      toast.success(res.message || 'Your message has been sent!');
      reset();
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not send message. Please try again.');
    }
  };

  return (
    <div className="py-12">
      <div className="container-page">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-widest text-teal-700">
            Travel Desk & Support
          </p>
          <h1 className="mt-1.5 text-3xl font-extrabold tracking-tight text-forest-800 sm:text-4xl">
            Contact Ceylon Escape
          </h1>
          <p className="mt-2 text-sm text-forest-600">
            Questions about Sri Lankan itineraries, partner hotel verification, or guide bookings?
            Send our Colombo travel desk a note below.
          </p>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-2xl border border-sand-200 bg-white p-6 shadow-card">
              <h2 className="text-lg font-bold text-forest-800">Colombo Head Office</h2>
              <div className="mt-4 space-y-4 text-sm text-forest-700">
                <p className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-teal-700" />
                  <span>42 Galle Face Terrace, Colombo 03, Western Province, Sri Lanka</span>
                </p>
                <p className="flex items-center gap-3">
                  <Phone className="h-5 w-5 shrink-0 text-teal-700" />
                  <span>+94 11 245 8900 (Daily 8:00 AM – 8:00 PM IST)</span>
                </p>
                <p className="flex items-center gap-3">
                  <Mail className="h-5 w-5 shrink-0 text-teal-700" />
                  <span>concierge@ceylonescape.lk</span>
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit(onSubmit)}
              className="space-y-5 rounded-2xl border border-sand-200 bg-white p-6 shadow-card sm:p-8"
            >
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-forest-700">
                    Full Name
                  </label>
                  <input
                    type="text"
                    {...register('name', {
                      required: 'Please enter your name',
                      minLength: { value: 2, message: 'Name must be at least 2 characters' },
                    })}
                    placeholder="Amaya Silva"
                    className="mt-1.5 w-full rounded-xl border border-sand-300 bg-ivory-100 px-3.5 py-2.5 text-sm text-forest-800 focus:border-teal-600 focus:bg-white focus:outline-none"
                  />
                  {errors.name && (
                    <p className="mt-1 text-xs font-medium text-red-600">{errors.name.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-forest-700">
                    Email Address
                  </label>
                  <input
                    type="email"
                    {...register('email', {
                      required: 'Please enter your email',
                      pattern: { value: /^\S+@\S+\.\S+$/, message: 'Invalid email format' },
                    })}
                    placeholder="amaya@example.com"
                    className="mt-1.5 w-full rounded-xl border border-sand-300 bg-ivory-100 px-3.5 py-2.5 text-sm text-forest-800 focus:border-teal-600 focus:bg-white focus:outline-none"
                  />
                  {errors.email && (
                    <p className="mt-1 text-xs font-medium text-red-600">{errors.email.message}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-forest-700">
                  Subject
                </label>
                <input
                  type="text"
                  {...register('subject', {
                    required: 'Subject is required',
                    minLength: { value: 3, message: 'Subject must be at least 3 characters' },
                  })}
                  placeholder="Custom 10-day Sri Lanka itinerary inquiry"
                  className="mt-1.5 w-full rounded-xl border border-sand-300 bg-ivory-100 px-3.5 py-2.5 text-sm text-forest-800 focus:border-teal-600 focus:bg-white focus:outline-none"
                />
                {errors.subject && (
                  <p className="mt-1 text-xs font-medium text-red-600">{errors.subject.message}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-forest-700">
                  Message
                </label>
                <textarea
                  rows={5}
                  {...register('message', {
                    required: 'Please write your message',
                    minLength: { value: 10, message: 'Message must be at least 10 characters' },
                  })}
                  placeholder="Tell us about your travel dates, preferred provinces, or partner question..."
                  className="mt-1.5 w-full rounded-xl border border-sand-300 bg-ivory-100 px-3.5 py-2.5 text-sm text-forest-800 focus:border-teal-600 focus:bg-white focus:outline-none"
                />
                {errors.message && (
                  <p className="mt-1 text-xs font-medium text-red-600">{errors.message.message}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-primary w-full sm:w-auto"
              >
                <Send className="h-4 w-4" />
                {isSubmitting ? 'Sending Message...' : 'Send Message'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
