import { menuMessages } from '@app/components/Layout/Sidebar';
import useClickOutside from '@app/hooks/useClickOutside';
import { Permission, useUser } from '@app/hooks/useUser';
import { Transition } from '@headlessui/react';
import {
  ClockIcon,
  CogIcon,
  EllipsisHorizontalIcon,
  ExclamationTriangleIcon,
  FilmIcon,
  SparklesIcon,
  TvIcon,
  UsersIcon,
} from '@heroicons/react/24/outline';
import {
  ClockIcon as FilledClockIcon,
  CogIcon as FilledCogIcon,
  ExclamationTriangleIcon as FilledExclamationTriangleIcon,
  FilmIcon as FilledFilmIcon,
  SparklesIcon as FilledSparklesIcon,
  TvIcon as FilledTvIcon,
  UsersIcon as FilledUsersIcon,
  XMarkIcon,
} from '@heroicons/react/24/solid';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { cloneElement, useEffect, useRef, useState } from 'react';
import { defineMessages, useIntl } from 'react-intl';

const messages = defineMessages({
  more: 'More',
});

interface MobileMenuProps {
  pendingRequestsCount: number;
  openIssuesCount: number;
  revalidateIssueCount: () => void;
  revalidateRequestsCount: () => void;
}

interface MenuLink {
  href: string;
  svgIcon: JSX.Element;
  svgIconSelected: JSX.Element;
  content: React.ReactNode;
  activeRegExp: RegExp;
  as?: string;
  requiredPermission?: Permission | Permission[];
  permissionType?: 'and' | 'or';
  dataTestId?: string;
}

const MobileMenu = ({
  pendingRequestsCount,
  openIssuesCount,
  revalidateIssueCount,
  revalidateRequestsCount,
}: MobileMenuProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const intl = useIntl();
  const [isOpen, setIsOpen] = useState(false);
  const { hasPermission } = useUser();
  const router = useRouter();
  useClickOutside(ref, () => setIsOpen(false));

  useEffect(() => {
    const close = () => setIsOpen(false);

    router.events.on('routeChangeStart', close);

    return () => router.events.off('routeChangeStart', close);
  }, [router.events]);

  const toggle = () => setIsOpen(!isOpen);

  const menuLinks: MenuLink[] = [
    {
      href: '/',
      content: intl.formatMessage(menuMessages.dashboard),
      svgIcon: <SparklesIcon className="h-6 w-6" />,
      svgIconSelected: <FilledSparklesIcon className="h-6 w-6" />,
      activeRegExp: /^\/(discover\/?)?$/,
    },
    {
      href: '/discover/movies',
      content: intl.formatMessage(menuMessages.browsemovies),
      svgIcon: <FilmIcon className="h-6 w-6" />,
      svgIconSelected: <FilledFilmIcon className="h-6 w-6" />,
      activeRegExp: /^\/discover\/movies$/,
    },
    {
      href: '/discover/tv',
      content: intl.formatMessage(menuMessages.browsetv),
      svgIcon: <TvIcon className="h-6 w-6" />,
      svgIconSelected: <FilledTvIcon className="h-6 w-6" />,
      activeRegExp: /^\/discover\/tv$/,
    },
    {
      href: '/requests',
      content: intl.formatMessage(menuMessages.requests),
      svgIcon: <ClockIcon className="h-6 w-6" />,
      svgIconSelected: <FilledClockIcon className="h-6 w-6" />,
      activeRegExp: /^\/requests/,
    },
    {
      href: '/issues',
      content: intl.formatMessage(menuMessages.issues),
      svgIcon: <ExclamationTriangleIcon className="h-6 w-6" />,
      svgIconSelected: <FilledExclamationTriangleIcon className="h-6 w-6" />,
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
      content: intl.formatMessage(menuMessages.users),
      svgIcon: <UsersIcon className="mr-3 h-6 w-6" />,
      svgIconSelected: <FilledUsersIcon className="mr-3 h-6 w-6" />,
      activeRegExp: /^\/users/,
      requiredPermission: Permission.MANAGE_USERS,
      dataTestId: 'sidebar-menu-users',
    },
    {
      href: '/settings',
      content: intl.formatMessage(menuMessages.settings),
      svgIcon: <CogIcon className="mr-3 h-6 w-6" />,
      svgIconSelected: <FilledCogIcon className="mr-3 h-6 w-6" />,
      activeRegExp: /^\/settings/,
      requiredPermission: Permission.ADMIN,
      dataTestId: 'sidebar-menu-settings',
    },
  ];

  const filteredLinks = menuLinks.filter(
    (link) =>
      !link.requiredPermission ||
      hasPermission(link.requiredPermission, {
        type: link.permissionType ?? 'and',
      })
  );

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

  // Five links fit in the bar. Beyond that, the last slot opens the others.
  const tabCount = filteredLinks.length > 5 ? 4 : 5;
  const tabs = filteredLinks.slice(0, tabCount);
  const otherLinks = filteredLinks.slice(tabCount);
  const isOtherActive = otherLinks.some((link) =>
    router.pathname.match(link.activeRegExp)
  );

  const getCount = (href: string) => {
    if (href === '/requests' && hasPermission(Permission.MANAGE_REQUESTS)) {
      return pendingRequestsCount;
    }

    if (href === '/issues' && hasPermission(Permission.MANAGE_ISSUES)) {
      return openIssuesCount;
    }

    return 0;
  };

  const otherCount = otherLinks.reduce(
    (total, link) => total + getCount(link.href),
    0
  );

  const renderTab = (
    icon: JSX.Element,
    label: React.ReactNode,
    isActive: boolean,
    count: number
  ) => (
    <>
      <span className="tab-icon">
        {cloneElement(icon, { className: 'h-6 w-6' })}
        {count > 0 && (
          <span className="count-pill absolute -top-1 right-1.5 !h-[1.125rem] !min-w-[1.125rem] !px-1 !text-[11px]">
            {count > 99 ? '99+' : count}
          </span>
        )}
      </span>
      <span className={isActive ? 'font-semibold' : 'font-medium'}>
        {label}
      </span>
    </>
  );

  return (
    <div ref={ref}>
      <Transition
        show={isOpen}
        as="div"
        enter="transition-opacity duration-200"
        enterFrom="opacity-0"
        enterTo="opacity-100"
        leave="transition-opacity duration-200"
        leaveFrom="opacity-100"
        leaveTo="opacity-0"
        className="fixed inset-0 z-40 bg-black bg-opacity-60"
        onClick={() => setIsOpen(false)}
      />
      <div className="fixed bottom-0 left-0 right-0 z-50">
        <Transition
          show={isOpen}
          as="div"
          enter="transition duration-200 ease-out"
          enterFrom="opacity-0 translate-y-4"
          enterTo="opacity-100 translate-y-0"
          leave="transition duration-150 ease-in"
          leaveFrom="opacity-100 translate-y-0"
          leaveTo="opacity-0 translate-y-4"
          className="panel absolute bottom-full left-3 right-3 mb-3 p-2 shadow-2xl"
        >
          {otherLinks.map((link) => {
            const isActive = !!router.pathname.match(link.activeRegExp);
            const count = getCount(link.href);

            return (
              <Link key={`mobile-menu-link-${link.href}`} href={link.href}>
                <a
                  className={`flex h-14 items-center rounded-lg px-4 text-base active:bg-gray-700 ${
                    isActive
                      ? 'bg-gray-700 font-semibold text-white'
                      : 'font-medium text-gray-200'
                  }`}
                  aria-current={isActive ? 'page' : undefined}
                >
                  {cloneElement(
                    isActive ? link.svgIconSelected : link.svgIcon,
                    {
                      className: 'mr-4 h-6 w-6',
                    }
                  )}
                  {link.content}
                  {count > 0 && (
                    <span className="count-pill ml-auto">{count}</span>
                  )}
                </a>
              </Link>
            );
          })}
        </Transition>
        <nav className="tab-bar">
          {tabs.map((link) => {
            const isActive =
              !!router.pathname.match(link.activeRegExp) && !isOpen;

            return (
              <Link key={`mobile-menu-link-${link.href}`} href={link.href}>
                <a
                  className={`tab ${isActive ? 'tab-active' : ''}`}
                  aria-current={isActive ? 'page' : undefined}
                >
                  {renderTab(
                    isActive ? link.svgIconSelected : link.svgIcon,
                    link.content,
                    isActive,
                    getCount(link.href)
                  )}
                </a>
              </Link>
            );
          })}
          {otherLinks.length > 0 && (
            <button
              type="button"
              className={`tab ${isOpen || isOtherActive ? 'tab-active' : ''}`}
              aria-expanded={isOpen}
              onClick={() => toggle()}
            >
              {renderTab(
                isOpen ? <XMarkIcon /> : <EllipsisHorizontalIcon />,
                intl.formatMessage(messages.more),
                isOpen || isOtherActive,
                isOpen ? 0 : otherCount
              )}
            </button>
          )}
        </nav>
      </div>
    </div>
  );
};

export default MobileMenu;
