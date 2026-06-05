import { Link } from 'react-router-dom';

export default function HomePage() {
  return (
    <div className="text-center py-20">
      <h1 className="text-4xl font-bold mb-4">Welcome to EventReg</h1>
      <p className="text-lg text-gray-600 dark:text-gray-400 mb-8 max-w-md mx-auto">
        Discover and register for upcoming events. Simple, fast, and secure.
      </p>
      <Link
        to="/events"
        className="inline-block px-6 py-3 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors"
      >
        Browse Events
      </Link>
    </div>
  );
}
