import { Link } from 'react-router-dom';
import { HiOutlineMenu, HiOutlineSun, HiOutlineMoon, HiOutlineSearch, HiOutlineUpload, HiOutlineBell } from 'react-icons/hi';
import { useTheme } from '../../context/ThemeContext';

export default function Navbar({ onMenuClick, onUploadClick }) {
  const { dark, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-30 glass border-b border-gray-200/50 dark:border-gray-700/50">
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-3">
          <button onClick={onMenuClick} className="lg:hidden p-2 -ml-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 transition-colors">
            <HiOutlineMenu className="w-6 h-6" />
          </button>
          <Link to="/dashboard">
            <h1 className="text-xl font-bold text-gray-900 dark:text-white lg:hidden">PhotoStore</h1>
          </Link>
        </div>

        <div className="flex items-center gap-1">
          <Link to="/gallery" className="p-2.5 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 transition-colors">
            <HiOutlineSearch className="w-5 h-5" />
          </Link>
          <button onClick={onUploadClick} className="p-2.5 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 transition-colors">
            <HiOutlineUpload className="w-5 h-5" />
          </button>
          <button className="p-2.5 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 transition-colors relative">
            <HiOutlineBell className="w-5 h-5" />
          </button>
          <button onClick={toggleTheme} className="p-2.5 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 transition-colors">
            {dark ? <HiOutlineSun className="w-5 h-5" /> : <HiOutlineMoon className="w-5 h-5" />}
          </button>
        </div>
      </div>
    </header>
  );
}
