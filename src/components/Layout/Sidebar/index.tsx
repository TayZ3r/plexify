import VersionStatus from '@app/components/Layout/VersionStatus';
import useClickOutside from '@app/hooks/useClickOutside';
import { Permission, useUser } from '@app/hooks/useUser';
import { Transition } from '@headlessui/react';
import {
  ClockIcon,
  CogIcon,
  ExclamationTriangleIcon,
  FilmIcon,
  SparklesIcon,
  TvIcon,
  UsersIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { Fragment, useEffect, useRef } from 'react';
import { defineMessages, useIntl } from 'react-intl';

export const menuMessages = defineMessages({
  dashboard: 'Discover',
  browsemovies: 'Movies',
  browsetv: 'Series',
  requests: 'Requests',
  issues: 'Issues',
  users: 'Users',
  settings: 'Settings',
});

interface SidebarProps {
  open?: boolean;
  setClosed: () => void;
  pendingRequestsCount: number;
  openIssuesCount: number;
  revalidateIssueCount: () => void;
  revalidateRequestsCount: () => void;
}

interface SidebarLinkProps {
  href: string;
  svgIcon: React.ReactNode;
  messagesKey: keyof typeof menuMessages;
  activeRegExp: RegExp;
  as?: string;
  requiredPermission?: Permission | Permission[];
  permissionType?: 'and' | 'or';
  dataTestId?: string;
}

const SidebarLinks: SidebarLinkProps[] = [
  {
    href: '/',
    messagesKey: 'dashboard',
    svgIcon: <SparklesIcon className="mr-3 h-5 w-5 text-gray-400" />,
    activeRegExp: /^\/(discover\/?)?$/,
  },
  {
    href: '/discover/movies',
    messagesKey: 'browsemovies',
    svgIcon: <FilmIcon className="mr-3 h-5 w-5 text-gray-400" />,
    activeRegExp: /^\/discover\/movies$/,
  },
  {
    href: '/discover/tv',
    messagesKey: 'browsetv',
    svgIcon: <TvIcon className="mr-3 h-5 w-5 text-gray-400" />,
    activeRegExp: /^\/discover\/tv$/,
  },
  {
    href: '/requests',
    messagesKey: 'requests',
    svgIcon: <ClockIcon className="mr-3 h-5 w-5 text-gray-400" />,
    activeRegExp: /^\/requests/,
  },
  {
    href: '/issues',
    messagesKey: 'issues',
    svgIcon: <ExclamationTriangleIcon className="mr-3 h-5 w-5 text-gray-400" />,
    activeRegExp: /^\/issues/,
    requiredPermission: [
      Permission.MANAGE_ISSUES,
      Permission.CREATE_ISSUES,
      Permission.VIEW_ISSUES,
    ],
    permissionType: 'or',
  },
  {
    href: '/users',
    messagesKey: 'users',
    svgIcon: <UsersIcon className="mr-3 h-5 w-5 text-gray-400" />,
    activeRegExp: /^\/users/,
    requiredPermission: Permission.MANAGE_USERS,
    dataTestId: 'sidebar-menu-users',
  },
  {
    href: '/settings',
    messagesKey: 'settings',
    svgIcon: <CogIcon className="mr-3 h-5 w-5 text-gray-400" />,
    activeRegExp: /^\/settings/,
    requiredPermission: Permission.ADMIN,
    dataTestId: 'sidebar-menu-settings',
  },
];

const useVisibleLinks = () => {
  const { hasPermission } = useUser();

  return SidebarLinks.filter((link) =>
    link.requiredPermission
      ? hasPermission(link.requiredPermission, {
          type: link.permissionType ?? 'and',
        })
      : true
  );
};

interface NavCountProps {
  messagesKey: SidebarLinkProps['messagesKey'];
  pendingRequestsCount: number;
  openIssuesCount: number;
  className?: string;
}

const NavCount = ({
  messagesKey,
  pendingRequestsCount,
  openIssuesCount,
  className = '',
}: NavCountProps) => {
  const { hasPermission } = useUser();

  if (
    messagesKey === 'requests' &&
    pendingRequestsCount > 0 &&
    hasPermission(Permission.MANAGE_REQUESTS)
  ) {
    return (
      <span className={`count-pill ${className}`}>{pendingRequestsCount}</span>
    );
  }

  if (
    messagesKey === 'issues' &&
    openIssuesCount > 0 &&
    hasPermission(Permission.MANAGE_ISSUES)
  ) {
    return <span className={`count-pill ${className}`}>{openIssuesCount}</span>;
  }

  return null;
};

type TopNavProps = Pick<
  SidebarProps,
  'pendingRequestsCount' | 'openIssuesCount'
>;

export const TopNav = ({
  pendingRequestsCount,
  openIssuesCount,
}: TopNavProps) => {
  const router = useRouter();
  const intl = useIntl();
  const links = useVisibleLinks();

  return (
    <div className="hidden flex-shrink-0 items-center xl:flex">
      <a href="/" className="mr-6 block flex-shrink-0">
        <img src="/logo_full.svg" alt="Logo" className="h-9 w-auto" />
      </a>
      <nav className="flex items-center">
        {links.map((link) => {
          const isActive = !!router.pathname.match(link.activeRegExp);

          return (
            <Link
              key={`desktop-${link.messagesKey}`}
              href={link.href}
              as={link.as}
            >
              <a
                className={`nav-link ${isActive ? 'nav-link-active' : ''}`}
                aria-current={isActive ? 'page' : undefined}
                data-testid={link.dataTestId}
              >
                {isActive && <span className="chevron-mark mr-2" />}
                {intl.formatMessage(menuMessages[link.messagesKey])}
                <NavCount
                  messagesKey={link.messagesKey}
                  pendingRequestsCount={pendingRequestsCount}
                  openIssuesCount={openIssuesCount}
                  className="ml-2"
                />
              </a>
            </Link>
          );
        })}
      </nav>
    </div>
  );
};

const Sidebar = ({
  open,
  setClosed,
  pendingRequestsCount,
  openIssuesCount,
  revalidateIssueCount,
  revalidateRequestsCount,
}: SidebarProps) => {
  const navRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const intl = useIntl();
  const { hasPermission } = useUser();
  const links = useVisibleLinks();
  useClickOutside(navRef, () => setClosed());

  useEffect(() => {
    if (openIssuesCount) {
      revalidateIssueCount();
    }

    if (pendingRequestsCount) {
      revalidateRequestsCount();
    }
  }, [
    revalidateIssueCount,
    revalidateRequestsCount,
    pendingRequestsCount,
    openIssuesCount,
  ]);

  return (
    <div className="xl:hidden">
      <Transition as={Fragment} show={open}>
        <div className="fixed inset-0 z-40 flex">
          <Transition.Child
            as="div"
            enter="transition-opacity ease-linear duration-200"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="transition-opacity ease-linear duration-200"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-black opacity-70"></div>
          </Transition.Child>
          <Transition.Child
            as="div"
            enter="transition-transform ease-out duration-200"
            enterFrom="-translate-x-full"
            enterTo="translate-x-0"
            leave="transition-transform ease-in duration-200"
            leaveFrom="translate-x-0"
            leaveTo="-translate-x-full"
          >
            <div className="sidebar relative flex h-full w-72 flex-col border-r border-gray-700">
              <div
                ref={navRef}
                className="flex flex-1 flex-col overflow-y-auto px-4 pt-4 pb-4"
              >
                <div className="flex flex-shrink-0 items-center justify-between pl-2">
                  <a href="/">
                    <img
                      src="/logo_full.svg"
                      alt="Logo"
                      className="h-10 w-auto"
                    />
                  </a>
                  <button
                    className="flex h-10 w-10 items-center justify-center rounded-md text-gray-300 hover:bg-gray-800 hover:text-white"
                    aria-label="Close sidebar"
                    onClick={() => setClosed()}
                  >
                    <XMarkIcon className="h-6 w-6" />
                  </button>
                </div>
                <nav className="mt-8 flex-1 space-y-1">
                  {links.map((sidebarLink) => {
                    const isActive = !!router.pathname.match(
                      sidebarLink.activeRegExp
                    );

                    return (
                      <Link
                        key={`mobile-${sidebarLink.messagesKey}`}
                        href={sidebarLink.href}
                        as={sidebarLink.as}
                      >
                        <a
                          onClick={() => setClosed()}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              setClosed();
                            }
                          }}
                          role="button"
                          tabIndex={0}
                          className={`flex h-11 items-center rounded-md px-3 text-base transition-colors ${
                            isActive
                              ? 'bg-gray-800 font-semibold text-white'
                              : 'font-medium text-gray-300 hover:bg-gray-800 hover:text-white'
                          }`}
                          data-testid={`${sidebarLink.dataTestId}-mobile`}
                        >
                          {sidebarLink.svgIcon}
                          {intl.formatMessage(
                            menuMessages[sidebarLink.messagesKey]
                          )}
                          <NavCount
                            messagesKey={sidebarLink.messagesKey}
                            pendingRequestsCount={pendingRequestsCount}
                            openIssuesCount={openIssuesCount}
                            className="ml-auto"
                          />
                        </a>
                      </Link>
                    );
                  })}
                </nav>
                {hasPermission(Permission.ADMIN) && (
                  <VersionStatus onClick={() => setClosed()} />
                )}
              </div>
            </div>
          </Transition.Child>
        </div>
      </Transition>
    </div>
  );
};

export default Sidebar;
