import ImageFader from '@app/components/Common/ImageFader';
import LanguagePicker from '@app/components/Layout/LanguagePicker';
import useSWR from 'swr';

interface EntryLayoutProps {
  title: React.ReactNode;
  children: React.ReactNode;
}

/**
 * Shell for the signed-out pages (sign in, password reset). On wide screens the
 * artwork is cut with the angle of the logo chevron, see `.entry-*` in globals.css
 */
const EntryLayout = ({ title, children }: EntryLayoutProps) => {
  const { data: backdrops } = useSWR<string[]>('/api/v1/backdrops', {
    refreshInterval: 0,
    refreshWhenHidden: false,
    revalidateOnFocus: false,
  });

  return (
    <div className="entry-page">
      <div className="entry-band" aria-hidden="true" />
      <div className="entry-art" aria-hidden="true">
        <ImageFader
          backgroundImages={
            backdrops?.map(
              (backdrop) => `https://image.tmdb.org/t/p/original${backdrop}`
            ) ?? []
          }
        />
      </div>
      <div className="absolute top-4 right-4 z-50">
        <LanguagePicker />
      </div>
      <div className="entry-form">
        <img
          src="/logo_full.svg"
          className="mb-12 h-14 w-auto self-start"
          alt="Logo"
        />
        <h2 className="mb-6 text-3xl font-bold leading-tight text-white">
          {title}
        </h2>
        {children}
      </div>
    </div>
  );
};

export default EntryLayout;
