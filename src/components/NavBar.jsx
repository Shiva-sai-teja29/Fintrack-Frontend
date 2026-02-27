import {
  Disclosure,
  DisclosureButton,
  DisclosurePanel,
  Menu,
  MenuButton,
  MenuItem,
  MenuItems
} from '@headlessui/react'
import {
  Bars3Icon,
  XMarkIcon,
  BellIcon,
  ChevronDownIcon,
  HomeIcon,
  PlusCircleIcon,
  ClipboardDocumentListIcon,
  CurrencyRupeeIcon,
  SunIcon,
  MoonIcon
} from '@heroicons/react/24/outline'
import { useNavigate, useLocation } from 'react-router-dom'
import { logout, isAuthenticated } from '../services/auth'
import { useTheme } from '../context/ThemeContext'
import avtar from '../assests/avtar.png'

const navigation = [
  { name: 'Add', href: '/edit', icon: PlusCircleIcon },
  { name: 'Budgets', href: '/MonthlyBudgets', icon: ClipboardDocumentListIcon },
  { name: 'Transactions', href: '/transactions', icon: CurrencyRupeeIcon }
]

export default function NavBar() {
  const navigate = useNavigate()
  const location = useLocation()
  const auth = isAuthenticated()
  const { dark, toggle } = useTheme()

  const goTo = (path, close) => {
    navigate(path)
    close?.()
  }

  const doLogout = async close => {
    await logout()
    close?.()
    navigate('/login', { replace: true })
  }

  return (
    <>
      {/* TOP NAVBAR */}
      <Disclosure as="nav" className="bg-slate-900 dark:bg-slate-950 sticky top-0 z-50 border-b border-slate-800">
        {({ open, close }) => (
          <>
            <div className="max-w-7xl mx-auto px-4">
              <div className="flex h-16 items-center justify-between">

                {/* LEFT */}
                <div className="flex items-center gap-6">
                  <h1
                    onClick={() => navigate('/')}
                    className="text-xl font-bold text-white cursor-pointer tracking-tight"
                  >
                    FinTrack
                  </h1>

                  {/* DESKTOP MENU */}
                  {auth && (
                    <div className="hidden md:flex gap-4">
                      {navigation.map(item => (
                        <button
                          key={item.name}
                          onClick={() => navigate(item.href)}
                          className={`font-medium transition-colors ${
                            location.pathname === item.href
                              ? 'text-white'
                              : 'text-gray-400 hover:text-white'
                          }`}
                        >
                          {item.name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* RIGHT */}
                <div className="flex items-center gap-3">

                  {/* DARK MODE TOGGLE */}
                  <button
                    onClick={toggle}
                    className="relative flex items-center w-14 h-7 rounded-full transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-slate-900"
                    style={{ backgroundColor: dark ? '#3B82F6' : '#4B5563' }}
                    aria-label="Toggle dark mode"
                  >
                    <span
                      className={`absolute flex items-center justify-center w-5 h-5 bg-white rounded-full shadow-md transform transition-transform duration-300 ${
                        dark ? 'translate-x-8' : 'translate-x-1'
                      }`}
                    >
                      {dark
                        ? <MoonIcon className="w-3 h-3 text-blue-600" />
                        : <SunIcon className="w-3 h-3 text-yellow-500" />
                      }
                    </span>
                  </button>

                  {!auth ? (
                    <button
                      onClick={() => navigate('/login')}
                      className="px-6 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-semibold"
                    >
                      Login
                    </button>
                  ) : (
                    <>
                      <button className="hidden md:block text-gray-400 hover:text-white">
                        <BellIcon className="h-6 w-6" />
                      </button>

                      {/* PROFILE MENU */}
                      <Menu as="div" className="relative hidden md:block">
                        <MenuButton className="flex items-center gap-2">
                          <img src={avtar} className="h-10 w-10 rounded-xl" />
                          <ChevronDownIcon className="h-4 w-4 text-gray-300" />
                        </MenuButton>

                        <MenuItems className="absolute right-0 mt-3 w-48 bg-white dark:bg-slate-800 rounded-xl shadow-xl border dark:border-slate-700">
                          <MenuItem>
                            <button
                              onClick={() => navigate('/profile')}
                              className="w-full px-4 py-3 text-left text-gray-800 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-slate-700"
                            >
                              Profile
                            </button>
                          </MenuItem>
                          <MenuItem>
                            <button
                              onClick={() => navigate('/settings')}
                              className="w-full px-4 py-3 text-left text-gray-800 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-slate-700"
                            >
                              Settings
                            </button>
                          </MenuItem>
                          <MenuItem>
                            <button
                              onClick={() => doLogout()}
                              className="w-full px-4 py-3 text-left text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                            >
                              Logout
                            </button>
                          </MenuItem>
                        </MenuItems>
                      </Menu>
                    </>
                  )}

                  {/* MOBILE TOGGLE */}
                  <DisclosureButton className="md:hidden text-gray-300">
                    {open ? (
                      <XMarkIcon className="h-6 w-6" />
                    ) : (
                      <Bars3Icon className="h-6 w-6" />
                    )}
                  </DisclosureButton>
                </div>
              </div>
            </div>

            {/* MOBILE DROPDOWN MENU */}
            {auth && (
              <DisclosurePanel className="md:hidden bg-slate-800 dark:bg-slate-950 px-4 pb-4 space-y-2 border-t border-slate-700">
                {navigation.map(item => (
                  <button
                    key={item.name}
                    onClick={() => goTo(item.href, close)}
                    className="block w-full text-left px-4 py-3 rounded-lg text-gray-200 hover:bg-slate-700 dark:hover:bg-slate-800"
                  >
                    {item.name}
                  </button>
                ))}

                <hr className="border-slate-700" />

                <button
                  onClick={() => goTo('/profile', close)}
                  className="block w-full text-left px-4 py-3 text-gray-200 hover:bg-slate-700 dark:hover:bg-slate-800 rounded-lg"
                >
                  Profile
                </button>

                <button
                  onClick={() => goTo('/settings', close)}
                  className="block w-full text-left px-4 py-3 text-gray-200 hover:bg-slate-700 dark:hover:bg-slate-800 rounded-lg"
                >
                  Settings
                </button>

                <button
                  onClick={() => doLogout(close)}
                  className="block w-full text-left px-4 py-3 text-red-400 hover:bg-red-500/10 rounded-lg"
                >
                  Logout
                </button>
              </DisclosurePanel>
            )}
          </>
        )}
      </Disclosure>

      {/* MOBILE BOTTOM TAB BAR */}
      {auth && (
        <div className="fixed bottom-0 left-0 right-0 md:hidden bg-white dark:bg-slate-900 border-t dark:border-slate-700 shadow-lg z-50">
          <div className="flex justify-around py-2">
            {navigation.map(item => {
              const Icon = item.icon
              const active = location.pathname === item.href
              return (
                <button
                  key={item.name}
                  onClick={() => navigate(item.href)}
                  className={`flex flex-col items-center text-xs ${
                    active ? 'text-blue-600 dark:text-blue-400' : 'text-gray-500 dark:text-gray-400'
                  }`}
                >
                  <Icon className="h-6 w-6" />
                  {item.name}
                </button>
              )
            })}
          </div>
        </div>
      )}
    </>
  )
}
