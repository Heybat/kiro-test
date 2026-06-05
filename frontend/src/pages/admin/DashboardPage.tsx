import { useEffect, useState } from 'react';
import { dashboardApi } from '../../services/dashboardApi';
import type { DashboardStats } from '../../types';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardApi.getStats()
      .then(setStats)
      .catch(() => setStats(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;
  if (!stats) return <div className="text-center py-12 text-red-500">Failed to load dashboard stats.</div>;

  const cards = [
    { label: 'Total Events', value: stats.totalEvents, color: 'bg-blue-500' },
    { label: 'Published Events', value: stats.publishedEvents, color: 'bg-green-500' },
    { label: 'Total Registrations', value: stats.totalRegistrations, color: 'bg-indigo-500' },
    { label: 'Fully Booked', value: stats.fullyBookedEvents, color: 'bg-orange-500' },
    { label: 'Available Seats', value: stats.availableSeats, color: 'bg-teal-500' },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Dashboard</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {cards.map((card) => (
          <div key={card.label} className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <div className={`w-3 h-3 rounded-full ${card.color} mb-3`} />
            <p className="text-sm text-gray-500 dark:text-gray-400">{card.label}</p>
            <p className="text-3xl font-bold mt-1">{card.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
