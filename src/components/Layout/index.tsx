import DownloadCart, { DownloadCartButton } from '@app/components/DownloadCart';
import MobileMenu from '@app/components/Layout/MobileMenu';
import PullToRefresh from '@app/components/Layout/PullToRefresh';
import SearchInput from '@app/components/Layout/SearchInput';
import Sidebar, { TopNav } from '@app/components/Layout/Sidebar';
import UserDropdown from '@app/components/Layout/UserDropdown';
import type { AvailableLocale } from '@app/context/LanguageContext';
import useLocale from '@app/hooks/useLocale';
import useSettings from '@app/hooks/useSettings';
import { useUser } from '@app/hooks/useUser';
import {
  ArrowLeftIcon,
  Bars3BottomLeftIcon,
  MagnifyingGlassIcon,
} from '@heroicons/react/24/solid';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { defineMessages, useIntl } from 'react-intl';
import useSWR from 'swr';

const messages = defineMessages({
  search: 'Search',
  back: 'Back',
});

// Pages reached from the tab bar. Every other page gets a back button on phones.
const ROOT_PAGES = [
  '/',
  '/discover/movies',
  '/discover/tv',
  '/requests',
  '/issues',
  '/users',
];

type LayoutProps = {
  children: React.ReactNode;
};

const Layout = ({ children }: LayoutProps) => {
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isSearchOpen, setSearchOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const intl = useIntl();
  const { user } = useUser();
  const router = useRouter();
  const { currentSettings } = useSettings();
  const { setLocale } = useLocale();
  const { data: requestResponse, mutate: revalidateRequestsCount } = useSWR(
    '/api/v1/request/count',
    {
      revalidateOnMount: true,
    }
  );
  const { data: issueResponse, mutate: revalidateIssueCount } = useSWR(
    '/api/v1/issue/count',
    {
      revalidateOnMount: true,
    }
  );

  useEffect(() => {
    if (setLocale && user) {
      setLocale(
        (user?.settings?.locale
          ? user.settings.locale
          : currentSettings.locale) as AvailableLocale
      );
    }
  }, [setLocale, currentSettings.locale, user]);

  // On phones the search field replaces the header, and stays on the results page
  useEffect(() => {
    setSearchOpen(router.pathname.startsWith('/search'));
  }, [router.pathname]);

  const openSearch = () => {
    // iOS only opens the keyboard if the field is focused within the tap itself
    flushSync(() => setSearchOpen(true));
    searchRef.current?.focus();
  };

  const isRootPage = ROOT_PAGES.includes(router.pathname);

  const goBack = () => {
    // Opened from a notification or a shared link: there is nothing to go back to
    if (window.history.length > 1) {
      router.back();
    } else {
      router.push('/');
    }
  };

  useEffect(() => {
    const updateScrolled = () => {
      if (window.pageYOffset > 20) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener('scroll', updateScrolled, { passive: true });

    return () => {
      window.removeEventListener('scroll', updateScrolled);
    };
  }, []);

  return (
    <div className="flex h-full min-h-full min-w-0 bg-gray-900">
      <div className="pwa-only fixed inset-0 z-20 h-1 w-full border-gray-700 md:border-t" />
      <Sidebar
        open={isSidebarOpen}
        setClosed={() => setSidebarOpen(false)}
        pendingRequestsCount={requestResponse?.pending ?? 0}
        openIssuesCount={issueResponse?.open ?? 0}
        revalidateIssueCount={() => revalidateIssueCount()}
        revalidateRequestsCount={() => revalidateRequestsCount()}
      />
      <div className="sm:hidden">
        <MobileMenu
          pendingRequestsCount={requestResponse?.pending ?? 0}
          openIssuesCount={issueResponse?.open ?? 0}
          revalidateIssueCount={() => revalidateIssueCount()}
          revalidateRequestsCount={() => revalidateRequestsCount()}
        />
      </div>

      <div className="relative mb-16 flex w-0 min-w-0 flex-1 flex-col">
        <PullToRefresh />
        <div
          className={`searchbar fixed left-0 right-0 top-0 z-10 flex flex-shrink-0 border-b transition-colors duration-200 ${
            isScrolled
              ? 'border-gray-700 bg-gray-900 bg-opacity-90 backdrop-blur'
              : 'border-transparent bg-transparent'
          }`}
        >
          <div className="page-gutter flex flex-1 items-center">
            <button
              className="-ml-2 mr-2 hidden h-10 w-10 items-center justify-center rounded-md text-gray-200 hover:text-white sm:flex xl:hidden"
              aria-label="Open sidebar"
              onClick={() => setSidebarOpen(true)}
              data-testid="sidebar-toggle"
            >
              <Bars3BottomLeftIcon className="h-6 w-6" />
            </button>
            <button
              className="pwa-only mr-2 text-gray-200 hover:text-white max-sm:hidden"
              aria-label={intl.formatMessage(messages.back)}
              onClick={() => router.back()}
            >
              <ArrowLeftIcon className="w-6" />
            </button>
            <div
              className={`flex-1 sm:hidden ${isSearchOpen ? 'hidden' : 'flex'}`}
            >
              {isRootPage ? (
                <Link href="/">
                  <a className="flex h-11 items-center">
                    <img src="/logo_full.svg" alt="Logo" className="h-8" />
                  </a>
                </Link>
              ) : (
                <button
                  className="header-button -ml-2"
                  aria-label={intl.formatMessage(messages.back)}
                  onClick={goBack}
                >
                  <ArrowLeftIcon className="h-6 w-6" />
                </button>
              )}
            </div>
            <TopNav
              pendingRequestsCount={requestResponse?.pending ?? 0}
              openIssuesCount={issueResponse?.open ?? 0}
            />
            <div
              className={`min-w-0 flex-1 items-center sm:flex xl:ml-auto xl:max-w-sm xl:pl-6 ${
                isSearchOpen ? 'flex' : 'hidden'
              }`}
            >
              <SearchInput
                ref={searchRef}
                onCancel={() => setSearchOpen(false)}
              />
            </div>
            <div
              className={`items-center sm:flex ${
                isSearchOpen ? 'hidden' : 'flex'
              }`}
            >
              <button
                className="header-button sm:hidden"
                aria-label={intl.formatMessage(messages.search)}
                onClick={openSearch}
              >
                <MagnifyingGlassIcon className="h-6 w-6" />
              </button>
              <DownloadCartButton className="header-button sm:hidden" />
              <UserDropdown />
            </div>
          </div>
        </div>

        <main className="relative top-16 z-0 focus:outline-none" tabIndex={0}>
          <div className="mb-6">
            <div className="page-gutter">{children}</div>
          </div>
        </main>
      </div>
      <DownloadCart />
    </div>
  );
};

export default Layout;
