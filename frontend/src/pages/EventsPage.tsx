import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { eventsApi } from '../services/eventsApi';
import type { Event, PaginatedResponse } from '../types';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import Pagination from '../components/Pagination';

export default function EventsPage() {
  const [data, setData] = useState<PaginatedResponse<Event> | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [page, setPage] = useState(1);

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    try {
      const result = await eventsApi.listPublic({ page, search, dateFrom: dateFrom || undefined });
      setData(result);
    } catch {
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [page, search, dateFrom]);

  useEffect(() => { fetchEvents(); }, [fetchEvents]);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Upcoming Events</h1>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <input
          type="text"
          placeholder="Search by title..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          className="flex-1 px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-800"
          aria-label="Search events"
        />
        <input
          type="date"
          value={dateFrom}
          onChange={(e) => { setDateFrom(e.target.value); setPage(1); }}
          className="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-800"
          aria-label="Filter from date"
        />
      </div>

      {loading && <LoadingSpinner />}
      {!loading && (!data || data.data.length === 0) && (
        <EmptyState title="No events found" description="Check back later for upcoming events." />
      )}
      {!loading && data && data.data.length > 0 && (
        <>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {data.data.map((event) => (
              <Link
                key={event.id}
                to={`/events/${event.id}`}
                className="block p-6 bg-white dark:bg-gray-800 rounded-lg shadow hover:shadow-md transition-shadow"
              >
                <h2 className="text-lg font-semibold mb-2">{event.title}</h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">
                  {new Date(event.start_date).toLocaleDateString()}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">{event.location}</p>
                <div className="flex justify-between items-center text-sm">
                  <span className={event.remaining_seats > 0 ? 'text-green-600' : 'text-red-600'}>
                    {event.remaining_seats > 0 ? `${event.remaining_seats} seats left` : 'Fully booked'}
                  </span>
                </div>
              </Link>
            ))}
          </div>
          <Pagination page={data.page} totalPages={data.totalPages} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
