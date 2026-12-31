import MiniQuotaDisplay from '@app/components/Layout/UserDropdown/MiniQuotaDisplay';
import VersionStatus from '@app/components/Layout/VersionStatus';
import { Permission, useUser } from '@app/hooks/useUser';
import { Menu, Transition } from '@headlessui/react';
import {
  ArrowRightOnRectangleIcon,
  ClockIcon,
} from '@heroicons/react/24/outline';
import { CogIcon, UserIcon } from '@heroicons/react/24/solid';
import axios from 'axios';
import type { LinkProps } from 'next/link';
import Link from 'next/link';
import { forwardRef, Fragment } from 'react';
import { defineMessages, useIntl } from 'react-intl';

const messages = defineMessages({
  myprofile: 'Profile',
  settings: 'Settings',
  requests: 'Requests',
  signout: 'Sign Out',
});

const ForwardedLink = forwardRef<
  HTMLAnchorElement,
  LinkProps & React.ComponentPropsWithoutRef<'a'>
>(({ href, children, ...rest }, ref) => {
  return (
    <Link href={href}>
      <a ref={ref} {...rest}>
        {children}
      </a>
    </Link>
  );
});

ForwardedLink.displayName = 'ForwardedLink';

const UserDropdown = () => {
  const intl = useIntl();
  const { user, revalidate, hasPermission } = useUser();

  const logout = async () => {
    const response = await axios.post('/api/v1/auth/logout');

    if (response.data?.status === 'ok') {
      revalidate();
    }
  };

  return (
    <Menu as="div" className="relative ml-3">
      <div>
        <Menu.Button
          className="flex max-w-xs items-center rounded-full text-sm ring-2 ring-transparent transition hover:ring-gray-500"
          data-testid="user-menu"
        >
          <img
            className="h-9 w-9 rounded-full object-cover"
            src={user?.avatar}
            alt=""
          />
        </Menu.Button>
      </div>
      <Transition
        as={Fragment}
        enter="transition ease-out duration-100"
        enterFrom="opacity-0 scale-95"
        enterTo="opacity-100 scale-100"
        leave="transition ease-in duration-75"
        leaveFrom="opacity-100 scale-100"
        leaveTo="opacity-0 scale-95"
        appear
      >
        <Menu.Items className="absolute right-0 mt-2 w-72 origin-top-right shadow-2xl focus:outline-none">
          <div className="panel divide-y divide-gray-700">
            <div className="flex flex-col space-y-4 px-4 py-4">
              <div className="flex items-center space-x-2">
                <img
                  className="h-8 w-8 rounded-full object-cover sm:h-10 sm:w-10"
                  src={user?.avatar}
                  alt=""
                />
                <div className="flex min-w-0 flex-col">
                  <span className="truncate text-base font-semibold text-white">
                    {user?.displayName}
                  </span>
                  <span className="truncate text-sm text-gray-400">
                    {user?.email}
                  </span>
                </div>
              </div>
              {user && <MiniQuotaDisplay userId={user?.id} />}
            </div>
            <div className="p-1">
              <Menu.Item>
                {({ active }) => (
                  <ForwardedLink
                    href={`/profile`}
                    className={`flex items-center rounded-md px-3 py-2.5 text-sm font-medium text-gray-200 transition duration-150 ease-in-out ${
                      active ? 'bg-gray-700 text-white' : ''
                    }`}
                    data-testid="user-menu-profile"
                  >
                    <UserIcon className="mr-3 inline h-5 w-5 text-gray-400" />
                    <span>{intl.formatMessage(messages.myprofile)}</span>
                  </ForwardedLink>
                )}
              </Menu.Item>
              <Menu.Item>
                {({ active }) => (
                  <ForwardedLink
                    href={`/users/${user?.id}/requests?filter=all`}
                    className={`flex items-center rounded-md px-3 py-2.5 text-sm font-medium text-gray-200 transition duration-150 ease-in-out ${
                      active ? 'bg-gray-700 text-white' : ''
                    }`}
                    data-testid="user-menu-settings"
                  >
                    <ClockIcon className="mr-3 inline h-5 w-5 text-gray-400" />
                    <span>{intl.formatMessage(messages.requests)}</span>
                  </ForwardedLink>
                )}
              </Menu.Item>
              <Menu.Item>
                {({ active }) => (
                  <ForwardedLink
                    href={`/profile/settings`}
                    className={`flex items-center rounded-md px-3 py-2.5 text-sm font-medium text-gray-200 transition duration-150 ease-in-out ${
                      active ? 'bg-gray-700 text-white' : ''
                    }`}
                    data-testid="user-menu-settings"
                  >
                    <CogIcon className="mr-3 inline h-5 w-5 text-gray-400" />
                    <span>{intl.formatMessage(messages.settings)}</span>
                  </ForwardedLink>
                )}
              </Menu.Item>
              <Menu.Item>
                {({ active }) => (
                  <a
                    href="#"
                    className={`flex items-center rounded-md px-3 py-2.5 text-sm font-medium text-gray-200 transition duration-150 ease-in-out ${
                      active ? 'bg-gray-700 text-white' : ''
                    }`}
                    onClick={() => logout()}
                  >
                    <ArrowRightOnRectangleIcon className="mr-3 inline h-5 w-5 text-gray-400" />
                    <span>{intl.formatMessage(messages.signout)}</span>
                  </a>
                )}
              </Menu.Item>
            </div>
            {hasPermission(Permission.ADMIN) && (
              <div className="p-1">
                <VersionStatus />
              </div>
            )}
          </div>
        </Menu.Items>
      </Transition>
    </Menu>
  );
};

export default UserDropdown;
