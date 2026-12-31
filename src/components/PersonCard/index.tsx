import CachedImage from '@app/components/Common/CachedImage';
import { UserIcon } from '@heroicons/react/24/solid';
import Link from 'next/link';
import { useState } from 'react';

interface PersonCardProps {
  personId: number;
  name: string;
  subName?: string;
  profilePath?: string;
  canExpand?: boolean;
}

const PersonCard = ({
  personId,
  name,
  subName,
  profilePath,
  canExpand = false,
}: PersonCardProps) => {
  const [isHovered, setHovered] = useState(false);

  return (
    <Link href={`/person/${personId}`}>
      <a
        className={`block ${canExpand ? 'w-full' : 'w-32 md:w-36'}`}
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
        <div
          className={`relative overflow-hidden rounded-md bg-gray-800 ring-1 transition-shadow duration-200 ${
            isHovered ? 'ring-gray-400' : 'ring-transparent'
          }`}
          style={{ paddingBottom: '125%' }}
        >
          {profilePath ? (
            <CachedImage
              src={`https://image.tmdb.org/t/p/w600_and_h900_bestv2${profilePath}`}
              alt=""
              layout="fill"
              objectFit="cover"
              objectPosition="top"
            />
          ) : (
            <UserIcon className="absolute inset-0 m-auto h-16 w-16 text-gray-600" />
          )}
        </div>
        <div className="mt-2 truncate text-sm font-semibold leading-5 text-white">
          {name}
        </div>
        {subName && (
          <div
            className="whitespace-normal text-sm leading-5 text-gray-400"
            style={{
              WebkitLineClamp: 2,
              display: '-webkit-box',
              overflow: 'hidden',
              WebkitBoxOrient: 'vertical',
            }}
          >
            {subName}
          </div>
        )}
      </a>
    </Link>
  );
};

export default PersonCard;
