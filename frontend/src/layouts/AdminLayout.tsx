import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function AdminLayout() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
      <header className="bg-white dark:bg-gray-800 shadow-sm">
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/admin" className="text-xl font-bold text-indigo-600 dark:text-indigo-400">
            Admin Panel
          </Link>
          <div className="flex items-center gap-4">
            <Link to="/admin" className="hover:text-indigo-600 dark:hover:text-indigo-400">
              Dashboard
            </Link>
            <Link to="/admin/events" className="hover:text-indigo-600 dark:hover:text-indigo-400">
              Events
            </Link>
            <Link to="/admin/registrations" className="hover:text-indigo-600 dark:hover:text-indigo-400">
              Registrations
            </Link>
            <button
              onClick={handleLogout}
              className="px-3 py-1.5 text-sm rounded-md bg-red-600 text-white hover:bg-red-700"
            >
              Logout
            </button>
          </div>
        </nav>
      </header>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>
    </div>
  );
}
