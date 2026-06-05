import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { eventsApi } from '../../services/eventsApi';
import { ApiRequestError } from '../../services/apiClient';
import LoadingSpinner from '../../components/LoadingSpinner';

interface EventFormData {
  title: string;
  description: string;
  location: string;
  start_date: string;
  end_date: string;
  registration_deadline: string;
  seat_limit: number;
  status: 'DRAFT' | 'PUBLISHED' | 'CLOSED';
}

export default function EventFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id;
  const navigate = useNavigate();
  const [loading, setLoading] = useState(isEdit);
  const [error, setError] = useState('');
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<EventFormData>();

  useEffect(() => {
    if (!isEdit) return;
    eventsApi.getById(Number(id))
      .then((event) => {
        reset({
          title: event.title,
          description: event.description,
          location: event.location,
          start_date: event.start_date.slice(0, 16),
          end_date: event.end_date.slice(0, 16),
          registration_deadline: event.registration_deadline.slice(0, 16),
          seat_limit: event.seat_limit,
          status: event.status,
        });
      })
      .finally(() => setLoading(false));
  }, [id, isEdit, reset]);

  const onSubmit = async (data: EventFormData) => {
    setError('');
    try {
      const payload = {
        ...data,
        start_date: new Date(data.start_date).toISOString(),
        end_date: new Date(data.end_date).toISOString(),
        registration_deadline: new Date(data.registration_deadline).toISOString(),
      };
      if (isEdit) {
        await eventsApi.update(Number(id), payload);
      } else {
        await eventsApi.create(payload);
      }
      navigate('/admin/events');
    } catch (err) {
      if (err instanceof ApiRequestError) {
        setError(err.body.error);
      } else {
        setError('Something went wrong.');
      }
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">{isEdit ? 'Edit Event' : 'Create Event'}</h1>
      {error && (
        <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-700 text-red-700 dark:text-red-300 p-3 rounded mb-4 text-sm">
          {error}
        </div>
      )}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
        <div>
          <label htmlFor="title" className="block text-sm font-medium mb-1">Title *</label>
          <input id="title" {...register('title', { required: 'Required' })} className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 dark:bg-gray-700" />
          {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title.message}</p>}
        </div>
        <div>
          <label htmlFor="description" className="block text-sm font-medium mb-1">Description *</label>
          <textarea id="description" rows={4} {...register('description', { required: 'Required' })} className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 dark:bg-gray-700" />
          {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description.message}</p>}
        </div>
        <div>
          <label htmlFor="location" className="block text-sm font-medium mb-1">Location *</label>
          <input id="location" {...register('location', { required: 'Required' })} className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 dark:bg-gray-700" />
          {errors.location && <p className="text-red-500 text-xs mt-1">{errors.location.message}</p>}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="start_date" className="block text-sm font-medium mb-1">Start Date *</label>
            <input id="start_date" type="datetime-local" {...register('start_date', { required: 'Required' })} className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 dark:bg-gray-700" />
          </div>
          <div>
            <label htmlFor="end_date" className="block text-sm font-medium mb-1">End Date *</label>
            <input id="end_date" type="datetime-local" {...register('end_date', { required: 'Required' })} className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 dark:bg-gray-700" />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="registration_deadline" className="block text-sm font-medium mb-1">Registration Deadline *</label>
            <input id="registration_deadline" type="datetime-local" {...register('registration_deadline', { required: 'Required' })} className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 dark:bg-gray-700" />
          </div>
          <div>
            <label htmlFor="seat_limit" className="block text-sm font-medium mb-1">Seat Limit *</label>
            <input id="seat_limit" type="number" min={1} {...register('seat_limit', { required: 'Required', valueAsNumber: true, min: 1 })} className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 dark:bg-gray-700" />
          </div>
        </div>
        <div>
          <label htmlFor="status" className="block text-sm font-medium mb-1">Status</label>
          <select id="status" {...register('status')} className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 dark:bg-gray-700">
            <option value="DRAFT">Draft</option>
            <option value="PUBLISHED">Published</option>
            <option value="CLOSED">Closed</option>
          </select>
        </div>
        <div className="flex gap-3 pt-2">
          <button type="submit" disabled={isSubmitting} className="flex-1 py-2.5 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50">
            {isSubmitting ? 'Saving...' : isEdit ? 'Update Event' : 'Create Event'}
          </button>
          <button type="button" onClick={() => navigate('/admin/events')} className="px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700">
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
