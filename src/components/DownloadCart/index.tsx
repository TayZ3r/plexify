import Button from '@app/components/Common/Button';
import CachedImage from '@app/components/Common/CachedImage';
import SlideOver from '@app/components/Common/SlideOver';
import useDownloadCart from '@app/hooks/useDownloadCart';
import { Permission, useUser } from '@app/hooks/useUser';
import { formatBytes } from '@app/utils/numberHelpers';
import {
  ArrowDownTrayIcon,
  TrashIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import type {
  DownloadCheckoutResponse,
  DownloadFile,
  DownloadListResponse,
} from '@server/interfaces/api/downloadInterfaces';
import axios from 'axios';
import { useEffect, useState } from 'react';
import { defineMessages, useIntl } from 'react-intl';
import { useToasts } from 'react-toast-notifications';
import useSWR from 'swr';

const messages = defineMessages({
  downloads: 'Downloads',
  opendownloads: 'Open downloads',
  empty: 'Nothing selected for download yet.',
  quotaremaining:
    '{remaining} of {limit} {limit, plural, one {download} other {downloads}} remaining (per {days} {days, plural, one {day} other {days}})',
  quotaunlimited: 'Unlimited downloads',
  seasonnote: 'A season counts as one download per episode.',
  validate: 'Download ({count})',
  validating: 'Preparing…',
  clear: 'Remove All',
  vlcadvice:
    'For better compatibility, we recommend playing your files with VLC.',
  getvlc: 'Get VLC on the {store}',
  remove: 'Remove',
  recentdownloads: 'Recent Downloads',
  recentdownloadstip:
    'Links stay valid for 48 hours. If your browser blocked some downloads, start them from here.',
  downloadstarted:
    '{count, plural, one {# download} other {# downloads}} started!',
  checkoutfailed: 'Something went wrong while preparing the downloads.',
  quotaexceeded:
    'Download limit exceeded: you have {remaining, plural, =0 {no download} one {# download} other {# downloads}} left.',
  nofiles: 'No downloadable file was found for the selected items.',
  expires: 'Expires {date}',
});

const VLC_STORE_LINKS = {
  ios: {
    name: 'App Store',
    url: 'https://apps.apple.com/app/vlc-media-player/id650377962',
  },
  android: {
    name: 'Play Store',
    url: 'https://play.google.com/store/apps/details?id=org.videolan.vlc',
  },
};

const getMobileStore = (): keyof typeof VLC_STORE_LINKS | undefined => {
  const userAgent = navigator.userAgent;

  if (/android/i.test(userAgent)) {
    return 'android';
  }

  // iPadOS reports itself as a Mac, so also check for a touch screen
  if (
    /iphone|ipad|ipod/i.test(userAgent) ||
    (/macintosh/i.test(userAgent) && navigator.maxTouchPoints > 1)
  ) {
    return 'ios';
  }

  return undefined;
};

// Delay between each download so that browsers do not drop any of them
const DOWNLOAD_INTERVAL = 1500;

const startDownload = (file: DownloadFile) => {
  const link = document.createElement('a');
  link.href = file.url;
  link.download = file.fileName;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

interface DownloadCartButtonProps {
  className: string;
}

export const DownloadCartButton = ({ className }: DownloadCartButtonProps) => {
  const intl = useIntl();
  const { hasPermission } = useUser();
  const { items, setOpen } = useDownloadCart();
  const canDownload = hasPermission(Permission.DOWNLOAD);
  const { data } = useSWR<DownloadListResponse>(
    canDownload ? '/api/v1/download' : null
  );

  if (!canDownload || (!items.length && !data?.downloads.length)) {
    return null;
  }

  return (
    <button
      className={className}
      aria-label={intl.formatMessage(messages.opendownloads)}
      onClick={() => setOpen(true)}
    >
      <ArrowDownTrayIcon className="h-6 w-6" />
      {items.length > 0 && (
        <span className="absolute -right-1 -top-1 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-white px-1 text-xs font-bold tabular-nums text-gray-900 sm:h-6 sm:min-w-[1.5rem]">
          {items.length}
        </span>
      )}
    </button>
  );
};

const DownloadCart = () => {
  const intl = useIntl();
  const { addToast } = useToasts();
  const { hasPermission } = useUser();
  const { items, isOpen, setOpen, removeItem, clear } = useDownloadCart();
  const [isSubmitting, setSubmitting] = useState(false);
  const [mobileStore, setMobileStore] =
    useState<keyof typeof VLC_STORE_LINKS>();
  const canDownload = hasPermission(Permission.DOWNLOAD);
  const { data, mutate } = useSWR<DownloadListResponse>(
    canDownload ? '/api/v1/download' : null
  );

  useEffect(() => {
    setMobileStore(getMobileStore());
  }, []);

  if (!canDownload) {
    return null;
  }

  const quota = data?.quota;

  const validate = async () => {
    setSubmitting(true);

    try {
      const response = await axios.post<DownloadCheckoutResponse>(
        '/api/v1/download',
        {
          items: items.map((item) =>
            item.type === 'movie'
              ? { type: item.type, mediaId: item.mediaId }
              : item.type === 'season'
              ? {
                  type: item.type,
                  mediaId: item.mediaId,
                  seasonNumber: item.seasonNumber,
                }
              : {
                  type: item.type,
                  mediaId: item.mediaId,
                  seasonNumber: item.seasonNumber,
                  episodeNumber: item.episodeNumber,
                }
          ),
        }
      );

      clear();
      mutate();

      response.data.downloads.forEach((file, index) => {
        setTimeout(() => startDownload(file), index * DOWNLOAD_INTERVAL);
      });

      addToast(
        intl.formatMessage(messages.downloadstarted, {
          count: response.data.downloads.length,
        }),
        { appearance: 'success', autoDismiss: true }
      );
    } catch (e) {
      addToast(
        e.response?.status === 403
          ? intl.formatMessage(messages.quotaexceeded, {
              remaining: quota?.remaining ?? 0,
            })
          : e.response?.status === 404
          ? intl.formatMessage(messages.nofiles)
          : intl.formatMessage(messages.checkoutfailed),
        { appearance: 'error', autoDismiss: true }
      );
      mutate();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* Phones open the cart from the header instead */}
      <DownloadCartButton className="fixed bottom-6 right-6 z-40 hidden h-14 w-14 items-center justify-center rounded-full bg-indigo-600 text-white shadow-xl transition-colors hover:bg-indigo-500 sm:flex" />
      <SlideOver
        show={isOpen}
        title={intl.formatMessage(messages.downloads)}
        subText={
          quota
            ? quota.limit
              ? intl.formatMessage(messages.quotaremaining, {
                  remaining: quota.remaining ?? 0,
                  limit: quota.limit,
                  days: quota.days ?? 0,
                })
              : intl.formatMessage(messages.quotaunlimited)
            : undefined
        }
        onClose={() => setOpen(false)}
      >
        <div className="space-y-6">
          {items.length === 0 ? (
            <p className="text-gray-400">
              {intl.formatMessage(messages.empty)}
            </p>
          ) : (
            <>
              <ul className="space-y-2">
                {items.map((item) => (
                  <li
                    key={item.key}
                    className="flex items-center space-x-3 rounded-lg bg-gray-700 bg-opacity-50 p-2"
                  >
                    <div className="relative h-16 w-11 flex-shrink-0 overflow-hidden rounded">
                      <CachedImage
                        src={
                          item.posterPath
                            ? `https://image.tmdb.org/t/p/w600_and_h900_bestv2${item.posterPath}`
                            : '/images/overseerr_poster_not_found.png'
                        }
                        alt=""
                        layout="fill"
                        objectFit="cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-semibold text-white">
                        {item.title}
                      </div>
                      {item.subtitle && (
                        <div className="truncate text-sm text-gray-400">
                          {item.subtitle}
                        </div>
                      )}
                    </div>
                    <button
                      className="text-gray-400 transition hover:text-red-500 focus:outline-none"
                      aria-label={intl.formatMessage(messages.remove)}
                      onClick={() => removeItem(item.key)}
                    >
                      <XMarkIcon className="h-6 w-6" />
                    </button>
                  </li>
                ))}
              </ul>
              {items.some((item) => item.type === 'season') && (
                <p className="text-sm text-gray-400">
                  {intl.formatMessage(messages.seasonnote)}
                </p>
              )}
              <div className="flex justify-end space-x-2">
                <Button
                  buttonType="ghost"
                  onClick={() => clear()}
                  disabled={isSubmitting}
                >
                  <TrashIcon />
                  <span>{intl.formatMessage(messages.clear)}</span>
                </Button>
                <Button
                  buttonType="primary"
                  onClick={() => validate()}
                  disabled={isSubmitting || !!quota?.restricted}
                >
                  <ArrowDownTrayIcon />
                  <span>
                    {isSubmitting
                      ? intl.formatMessage(messages.validating)
                      : intl.formatMessage(messages.validate, {
                          count: items.length,
                        })}
                  </span>
                </Button>
              </div>
              {mobileStore && (
                <div className="rounded-lg bg-gray-700 bg-opacity-50 p-3 text-sm text-gray-300">
                  <p>{intl.formatMessage(messages.vlcadvice)}</p>
                  <a
                    href={VLC_STORE_LINKS[mobileStore].url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1 inline-block font-semibold text-indigo-400 hover:text-indigo-300"
                  >
                    {intl.formatMessage(messages.getvlc, {
                      store: VLC_STORE_LINKS[mobileStore].name,
                    })}
                  </a>
                </div>
              )}
            </>
          )}
          {!!data?.downloads.length && (
            <div>
              <h3 className="text-lg font-bold text-white">
                {intl.formatMessage(messages.recentdownloads)}
              </h3>
              <p className="mb-2 text-sm text-gray-400">
                {intl.formatMessage(messages.recentdownloadstip)}
              </p>
              <ul className="divide-y divide-gray-700">
                {data.downloads.map((file) => (
                  <li
                    key={`download-${file.id}`}
                    className="flex items-center justify-between space-x-2 py-2"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-white">{file.title}</div>
                      <div className="truncate text-xs text-gray-400">
                        {file.fileName}
                        {file.fileSize
                          ? ` · ${formatBytes(file.fileSize)}`
                          : ''}
                        {' · '}
                        {intl.formatMessage(messages.expires, {
                          date: intl.formatDate(file.expiresAt, {
                            dateStyle: 'short',
                            timeStyle: 'short',
                          }),
                        })}
                      </div>
                    </div>
                    <Button
                      as="a"
                      href={file.url}
                      download={file.fileName}
                      buttonSize="sm"
                    >
                      <ArrowDownTrayIcon />
                    </Button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </SlideOver>
    </>
  );
};

export default DownloadCart;
