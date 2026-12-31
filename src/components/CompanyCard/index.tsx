import CachedImage from '@app/components/Common/CachedImage';
import Link from 'next/link';
import { useState } from 'react';

interface CompanyCardProps {
  name: string;
  image: string;
  url: string;
}

const CompanyCard = ({ image, url, name }: CompanyCardProps) => {
  const [isHovered, setHovered] = useState(false);

  return (
    <Link href={url}>
      <a
        className={`relative flex h-28 w-48 transform-gpu cursor-pointer items-center justify-center p-7 ring-1 transition duration-200 sm:h-32 sm:w-60 ${
          isHovered
            ? 'bg-gray-700 ring-gray-400'
            : 'bg-gray-800 ring-transparent'
        } rounded-lg`}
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
        <div className="relative h-full w-full">
          <CachedImage
            src={image}
            alt={name}
            className="relative z-40 h-full w-full"
            layout="fill"
            objectFit="contain"
          />
        </div>
      </a>
    </Link>
  );
};

export default CompanyCard;
