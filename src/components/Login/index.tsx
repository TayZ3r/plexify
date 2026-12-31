import Accordion from '@app/components/Common/Accordion';
import PageTitle from '@app/components/Common/PageTitle';
import EntryLayout from '@app/components/Layout/EntryLayout';
import LocalLogin from '@app/components/Login/LocalLogin';
import PlexLoginButton from '@app/components/PlexLoginButton';
import useSettings from '@app/hooks/useSettings';
import { useUser } from '@app/hooks/useUser';
import { Transition } from '@headlessui/react';
import { XCircleIcon } from '@heroicons/react/24/solid';
import axios from 'axios';
import { useRouter } from 'next/dist/client/router';
import { useEffect, useState } from 'react';
import { defineMessages, useIntl } from 'react-intl';

const messages = defineMessages({
  signin: 'Sign In',
  signinheader: 'Sign in to continue',
  signinwithplex: 'Use your Plex account',
  signinwithoverseerr: 'Use your {applicationTitle} account',
});

const Login = () => {
  const intl = useIntl();
  const [error, setError] = useState('');
  const [isProcessing, setProcessing] = useState(false);
  const [authToken, setAuthToken] = useState<string | undefined>(undefined);
  const { user, revalidate } = useUser();
  const router = useRouter();
  const settings = useSettings();

  // Effect that is triggered when the `authToken` comes back from the Plex OAuth
  // We take the token and attempt to sign in. If we get a success message, we will
  // ask swr to revalidate the user which _should_ come back with a valid user.
  useEffect(() => {
    const login = async () => {
      setProcessing(true);
      try {
        const response = await axios.post('/api/v1/auth/plex', { authToken });

        if (response.data?.id) {
          revalidate();
        }
      } catch (e) {
        setError(e.response.data.message);
        setAuthToken(undefined);
        setProcessing(false);
      }
    };
    if (authToken) {
      login();
    }
  }, [authToken, revalidate]);

  // Effect that is triggered whenever `useUser`'s user changes. If we get a new
  // valid user, we redirect the user to the home page as the login was successful.
  useEffect(() => {
    if (user) {
      router.push('/');
    }
  }, [user, router]);

  return (
    <>
      <PageTitle title={intl.formatMessage(messages.signin)} />
      <EntryLayout title={intl.formatMessage(messages.signinheader)}>
        <Transition
          as="div"
          show={!!error}
          enter="transition-opacity duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="transition-opacity duration-300"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="mb-4 rounded-lg bg-red-900 p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <XCircleIcon className="h-5 w-5 text-red-200" />
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-200">{error}</h3>
              </div>
            </div>
          </div>
        </Transition>
        <Accordion single atLeastOne>
          {({ openIndexes, handleClick, AccordionContent }) => (
            <>
              <button
                className={`flex w-full items-center justify-between border-t border-gray-700 py-4 text-left text-base font-semibold transition-colors ${
                  openIndexes.includes(0) ? 'text-white' : 'text-gray-400'
                } ${
                  settings.currentSettings.localLogin
                    ? 'cursor-pointer hover:text-white'
                    : 'cursor-default'
                }`}
                onClick={() => handleClick(0)}
                disabled={!settings.currentSettings.localLogin}
              >
                {intl.formatMessage(messages.signinwithplex)}
              </button>
              <AccordionContent isOpen={openIndexes.includes(0)}>
                <div className="pt-1 pb-6">
                  <PlexLoginButton
                    isProcessing={isProcessing}
                    onAuthToken={(authToken) => setAuthToken(authToken)}
                  />
                </div>
              </AccordionContent>
              {settings.currentSettings.localLogin && (
                <div>
                  <button
                    className={`flex w-full cursor-pointer items-center justify-between border-t border-gray-700 py-4 text-left text-base font-semibold transition-colors hover:text-white ${
                      openIndexes.includes(1) ? 'text-white' : 'text-gray-400'
                    }`}
                    onClick={() => handleClick(1)}
                  >
                    {intl.formatMessage(messages.signinwithoverseerr, {
                      applicationTitle:
                        settings.currentSettings.applicationTitle,
                    })}
                  </button>
                  <AccordionContent isOpen={openIndexes.includes(1)}>
                    <div className="pt-1 pb-6">
                      <LocalLogin revalidate={revalidate} />
                    </div>
                  </AccordionContent>
                </div>
              )}
            </>
          )}
        </Accordion>
      </EntryLayout>
    </>
  );
};

export default Login;
