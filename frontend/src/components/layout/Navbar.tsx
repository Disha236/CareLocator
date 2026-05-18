import Link from 'next/link';
import { Stethoscope, Menu, X, User, LogOut } from 'lucide-react';
import { auth, signOut } from '@/auth';

const Navbar = async () => {
  const session = await auth();

  return (
    <nav className="fixed w-full z-50 top-0 start-0 border-b border-gray-200/20 bg-white/80 backdrop-blur-md dark:bg-gray-900/80 dark:border-gray-700/30 transition-all duration-300">
      <div className="max-w-7xl mx-auto flex items-center justify-between p-4">
        
        {/* Left Group: Logo & Desktop Links */}
        <div className="flex items-center gap-10">
          <Link href="/" className="flex items-center space-x-2 group">
            <div className="bg-blue-600 p-2 rounded-xl group-hover:bg-blue-700 transition-colors">
              <Stethoscope className="w-6 h-6 text-white" />
            </div>
            <span className="self-center text-2xl font-bold whitespace-nowrap dark:text-white tracking-tight">
              Care<span className="text-blue-600 dark:text-blue-500">Locator</span>
            </span>
          </Link>

          {/* Desktop Links */}
          <ul className="hidden md:flex items-center gap-8 font-medium">
            <li>
              <Link href="/search" className="text-gray-700 hover:text-blue-600 dark:text-gray-200 dark:hover:text-blue-400 transition-colors">
                Search
              </Link>
            </li>
            <li>
              <Link href="/doctors" className="text-gray-700 hover:text-blue-600 dark:text-gray-200 dark:hover:text-blue-400 transition-colors">
                Find Doctors
              </Link>
            </li>
            {session && (
              <li>
                <Link href="/dashboard" className="text-blue-600 dark:text-blue-400 font-semibold hover:text-blue-700 transition-colors">
                  Dashboard
                </Link>
              </li>
            )}
          </ul>
        </div>
        
        {/* Right Group: Auth Buttons & Mobile Toggle */}
        <div className="flex items-center gap-4">
          
          {/* Desktop Auth */}
          <div className="hidden md:block">
            {session ? (
              <div className="flex items-center gap-4">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-200">
                  Hi, {session.user?.name?.split(' ')[0]}
                </span>
                <form action={async () => {
                  "use server";
                  await signOut({ redirectTo: "/" });
                }}>
                  <button
                    type="submit"
                    className="flex items-center gap-2 text-white bg-red-600 hover:bg-red-700 focus:ring-4 focus:outline-none focus:ring-red-300 font-medium rounded-full text-sm px-5 py-2 text-center dark:bg-red-600 dark:hover:bg-red-700 transition-transform hover:scale-105 active:scale-95"
                  >
                    <LogOut className="w-4 h-4" />
                    Logout
                  </button>
                </form>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  href="/login"
                  className="text-gray-700 hover:text-blue-600 dark:text-gray-200 dark:hover:text-blue-400 font-medium text-sm px-4 py-2 transition-colors"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className="flex items-center gap-2 text-white bg-blue-600 hover:bg-blue-700 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-full text-sm px-5 py-2 text-center dark:bg-blue-600 dark:hover:bg-blue-700 transition-transform hover:scale-105 active:scale-95"
                >
                  <User className="w-4 h-4" />
                  Sign Up
                </Link>
              </div>
            )}
          </div>

          {/* CSS-based Mobile Menu Toggle */}
          <input type="checkbox" id="mobile-menu" className="peer hidden" />
          <label
            htmlFor="mobile-menu"
            className="inline-flex items-center p-2 w-10 h-10 justify-center text-gray-500 rounded-lg md:hidden hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-gray-200 dark:text-gray-400 dark:hover:bg-gray-800 cursor-pointer transition-colors"
          >
            <span className="sr-only">Open main menu</span>
            <Menu className="w-6 h-6 peer-checked:hidden block" />
            <X className="w-6 h-6 peer-checked:block hidden" />
          </label>

          {/* Mobile Menu Dropdown */}
          <div className="absolute top-full left-0 w-full bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 shadow-lg peer-checked:block hidden md:hidden">
            <ul className="flex flex-col p-4 font-medium space-y-4">
              <li>
                <Link href="/search" className="block text-gray-900 dark:text-white hover:text-blue-600 transition-colors">
                  Search
                </Link>
              </li>
              <li>
                <Link href="/doctors" className="block text-gray-900 dark:text-white hover:text-blue-600 transition-colors">
                  Find Doctors
                </Link>
              </li>
              {session && (
                <li>
                  <Link href="/dashboard" className="block text-blue-600 font-bold transition-colors">
                    Dashboard
                  </Link>
                </li>
              )}
              <li className="pt-4 border-t border-gray-200 dark:border-gray-700">
                {session ? (
                  <form action={async () => {
                    "use server";
                    await signOut({ redirectTo: "/" });
                  }}>
                    <button
                      type="submit"
                      className="w-full flex items-center justify-center gap-2 text-white bg-red-600 hover:bg-red-700 font-medium rounded-lg text-sm px-5 py-3 transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      Logout ({session.user?.name?.split(' ')[0]})
                    </button>
                  </form>
                ) : (
                  <div className="flex flex-col gap-3">
                    <Link
                      href="/login"
                      className="w-full text-center text-gray-700 dark:text-gray-200 hover:text-blue-600 font-medium text-sm px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg transition-colors"
                    >
                      Login
                    </Link>
                    <Link
                      href="/register"
                      className="w-full flex items-center justify-center gap-2 text-white bg-blue-600 hover:bg-blue-700 font-medium rounded-lg text-sm px-5 py-3 transition-colors"
                    >
                      <User className="w-4 h-4" />
                      Sign Up
                    </Link>
                  </div>
                )}
              </li>
            </ul>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
