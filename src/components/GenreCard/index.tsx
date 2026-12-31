import CachedImage from '@app/components/Common/CachedImage';
import { withProperties } from '@app/utils/typeHelpers';
import Link from 'next/link';
import { useState } from 'react';

interface GenreCardProps {
  name: string;
  image: string;
  url: string;
  canExpand?: boolean;
}

const GenreCard = ({ image, url, name, canExpand = false }: GenreCardProps) => {
  const [isHovered, setHovered] = useState(false);

  return (
    <Link href={url}>
      <a
        className={`relative flex h-28 items-end sm:h-32 ${
          canExpand ? 'w-full' : 'w-48 sm:w-60'
        } transform-gpu cursor-pointer p-4 ring-1 transition duration-200 ${
          isHovered
            ? 'bg-gray-700 ring-gray-400'
            : 'bg-gray-800 ring-transparent'
        } overflow-hidden rounded-lg bg-cover bg-center`}
        onMouseEnter={() => {
          setHovered(true);
        }}
        onMouseLeave={() => setHovered(false)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            setHovered(true);
          }
        }}
        role="link"
        tabIndex={0}
      >
        <CachedImage src={image} alt="" layout="fill" objectFit="cover" />
        <div
          className={`absolute inset-0 z-10 h-full w-full bg-gray-900 transition duration-200 ${
            isHovered ? 'bg-opacity-10' : 'bg-opacity-40'
          }`}
        />
        <div className="relative z-20 w-full truncate whitespace-normal text-lg font-bold text-white sm:text-xl">
          {name}
        </div>
      </a>
    </Link>
  );
};

const GenreCardPlaceholder = () => {
  return (
    <div
      className={`relative h-28 w-48 animate-pulse rounded-lg bg-gray-800 sm:h-32 sm:w-60`}
    ></div>
  );
};

export default withProperties(GenreCard, { Placeholder: GenreCardPlaceholder });
