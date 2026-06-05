import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { eventsApi } from '../services/eventsApi';
import { registrationsApi, type CreateRegistrationPayload } from '../services/registrationsApi';
import type { Event, RegistrationConfirmation } from '../types';
import { ApiRequestError } from '../services/apiClient';
import LoadingSpinner from '../components/LoadingSpinner';

export default function EventDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [confirmation, setConfirmation] = useState<RegistrationConfirmation | null>(null);
  const [submitError, setSubmitError] = useState('');

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<CreateRegistrationPayload>();

  useEffect(() => {
    if (!id) return;
    eventsApi.getById(Number(id))
      .then(setEvent)
      .catch(() => setEvent(null))
      .finally(() => setLoading(false));
  }, [id]);

  const onSubmit = async (data: CreateRegistrationPayload) => {
    setSubmitError('');
    try {
      const result = await registrationsApi.create({ ...data, event_id: Number(id) });
      setConfirmation(result);
    } catch (err) {
      if (err instanceof ApiRequestError) {
        setSubmitError(err.body.error);
      } else {
        setSubmitError('Something went wrong. Please try again.');
      }
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!event) return <div className="text-center py-12">Event not found.</div>;

  if (confirmation) {
    return (
      <div className="max-w-lg mx-auto bg-white dark:bg-gray-800 p-8 rounded-lg shadow text-center">
        <h1 className="text-2xl font-bold text-green-600 mb-4">Registration Confirmed!</h1>
        <p className="mb-2">Your registration code:</p>
        <p className="text-lg font-mono font-bold mb-4">{confirmation.registrationCode}</p>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">{confirmation.eventName}</p>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">{confirmation.eventLocation}</p>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
          A confirmation email has been sent to {confirmation.email}
        </p>
        <Link to="/events" className="text-indigo-600 hover:underline">
          Back to events
        </Link>
      </div>
    );
  }

  const registrationOpen = event.remaining_seats > 0 && new Date(event.registration_deadline) > new Date();

  return (
    <div className="max-w-3xl mx-auto">
      <Link to="/events" className="text-indigo-600 hover:underline text-sm mb-4 inline-block">&larr; Back to events</Link>
      <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow mb-8">
        <h1 className="text-3xl font-bold mb-4">{event.title}</h1>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-gray-600 dark:text-gray-400 mb-4">
          <div><span className="font-medium">Date:</span> {new Date(event.start_date).toLocaleString()} — {new Date(event.end_date).toLocaleString()}</div>
          <div><span className="font-medium">Location:</span> {event.location}</div>
          <div><span className="font-medium">Seats:</span> {event.registered_seats}/{event.seat_limit} (remaining: {event.remaining_seats})</div>
          <div><span className="font-medium">Deadline:</span> {new Date(event.registration_deadline).toLocaleString()}</div>
        </div>
        <p className="text-gray-700 dark:text-gray-300 whitespace-pre-line">{event.description}</p>
      </div>

      {!registrationOpen ? (
        <div className="bg-yellow-50 dark:bg-yellow-900/30 border border-yellow-200 dark:border-yellow-700 p-4 rounded-lg text-center">
          {event.remaining_seats <= 0 ? 'This event is fully booked.' : 'Registration deadline has passed.'}
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow">
          <h2 className="text-xl font-bold mb-6">Register</h2>
          {submitError && (
            <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-700 text-red-700 dark:text-red-300 p-3 rounded mb-4 text-sm">
              {submitError}
            </div>
          )}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="first_name" className="block text-sm font-medium mb-1">First Name *</label>
                <input id="first_name" {...register('first_name', { required: 'Required' })} className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 dark:bg-gray-700" />
                {errors.first_name && <p className="text-red-500 text-xs mt-1">{errors.first_name.message}</p>}
              </div>
              <div>
                <label htmlFor="last_name" className="block text-sm font-medium mb-1">Last Name *</label>
                <input id="last_name" {...register('last_name', { required: 'Required' })} className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 dark:bg-gray-700" />
                {errors.last_name && <p className="text-red-500 text-xs mt-1">{errors.last_name.message}</p>}
              </div>
            </div>
            <div>
              <label htmlFor="email" className="block text-sm font-medium mb-1">Email *</label>
              <input id="email" type="email" {...register('email', { required: 'Required', pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Invalid email' } })} className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 dark:bg-gray-700" />
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
            </div>
            <div>
              <label htmlFor="phone" className="block text-sm font-medium mb-1">Phone *</label>
              <input id="phone" type="tel" {...register('phone', { required: 'Required', pattern: { value: /^[+]?[\d\s()-]{7,20}$/, message: 'Invalid phone' } })} className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 dark:bg-gray-700" />
              {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone.message}</p>}
            </div>
            <div>
              <label htmlFor="company" className="block text-sm font-medium mb-1">Company</label>
              <input id="company" {...register('company')} className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 dark:bg-gray-700" />
            </div>
            <div>
              <label htmlFor="notes" className="block text-sm font-medium mb-1">Notes</label>
              <textarea id="notes" {...register('notes')} rows={3} className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 dark:bg-gray-700" />
            </div>
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'Registering...' : 'Register'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
