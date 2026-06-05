import { createBrowserRouter } from 'react-router-dom';
import RootLayout from '../layouts/RootLayout';
import PublicLayout from '../layouts/PublicLayout';
import AdminLayout from '../layouts/AdminLayout';
import ProtectedRoute from '../components/ProtectedRoute';
import HomePage from '../pages/HomePage';
import EventsPage from '../pages/EventsPage';
import EventDetailPage from '../pages/EventDetailPage';
import LoginPage from '../pages/admin/LoginPage';
import DashboardPage from '../pages/admin/DashboardPage';
import EventsManagementPage from '../pages/admin/EventsManagementPage';
import EventFormPage from '../pages/admin/EventFormPage';
import RegistrationsManagementPage from '../pages/admin/RegistrationsManagementPage';

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      {
        element: <PublicLayout />,
        children: [
          { path: '/', element: <HomePage /> },
          { path: '/events', element: <EventsPage /> },
          { path: '/events/:id', element: <EventDetailPage /> },
          { path: '/admin/login', element: <LoginPage /> },
        ],
      },
      {
        element: (
          <ProtectedRoute>
            <AdminLayout />
          </ProtectedRoute>
        ),
        children: [
          { path: '/admin', element: <DashboardPage /> },
          { path: '/admin/events', element: <EventsManagementPage /> },
          { path: '/admin/events/new', element: <EventFormPage /> },
          { path: '/admin/events/:id/edit', element: <EventFormPage /> },
          { path: '/admin/registrations', element: <RegistrationsManagementPage /> },
        ],
      },
    ],
  },
]);
