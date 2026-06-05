import { useEffect, useState, useCallback } from 'react';
import { registrationsApi } from '../../services/registrationsApi';
import type { Registration, PaginatedResponse } from '../../types';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import Pagination from '../../components/Pagination';

export default function RegistrationsManagementPage() {
  const [data, setData] = useState<PaginatedResponse<Registration> | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');

  const fetchRegistrations = useCallback(async () => {
    setLoading(true);
    try {
      const result = await registrationsApi.list({ page, search: search || undefined });
      setData(result);
    } catch {
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => { fetchRegistrations(); }, [fetchRegistrations]);

  const handleCancel = async (id: number) => {
    if (!confirm('Cancel this registration?')) return;
    try {
      await registrationsApi.cancel(id);
      fetchRegistrations();
    } catch { /* ignore */ }
  };

  const handleResend = async (id: number) => {
    try {
      await registrationsApi.resendEmail(id);
      alert('Confirmation email resent.');
    } catch { /* ignore */ }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Registrations</h1>

      <div className="mb-4">
        <input
          type="text"
          placeholder="Search by name or email..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          className="w-full sm:w-80 px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-800"
          aria-label="Search registrations"
        />
      </div>

      {loading && <LoadingSpinner />}
      {!loading && (!data || data.data.length === 0) && <EmptyState title="No registrations found" />}
      {!loading && data && data.data.length > 0 && (
        <>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th className="text-left px-4 py-3 font-medium">Name</th>
                  <th className="text-left px-4 py-3 font-medium">Email</th>
                  <th className="text-left px-4 py-3 font-medium">Event</th>
                  <th className="text-left px-4 py-3 font-medium">Code</th>
                  <th className="text-left px-4 py-3 font-medium">Status</th>
                  <th className="text-right px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                {data.data.map((reg) => (
                  <tr key={reg.id}>
                    <td className="px-4 py-3">{reg.first_name} {reg.last_name}</td>
                    <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{reg.email}</td>
                    <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{reg.Event?.title ?? '—'}</td>
                    <td className="px-4 py-3 font-mono text-xs">{reg.registration_code.slice(0, 8)}...</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                        reg.status === 'CONFIRMED' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300' :
                        'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
                      }`}>
                        {reg.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right space-x-2">
                      <button onClick={() => handleResend(reg.id)} className="text-indigo-600 hover:underline text-xs">Resend</button>
                      {reg.status === 'CONFIRMED' && (
                        <button onClick={() => handleCancel(reg.id)} className="text-red-600 hover:underline text-xs">Cancel</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={data.page} totalPages={data.totalPages} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
