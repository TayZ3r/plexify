import { TagIcon } from '@heroicons/react/24/outline';
import React from 'react';

type TagProps = {
  children: React.ReactNode;
  iconSvg?: JSX.Element;
};

const Tag = ({ children, iconSvg }: TagProps) => {
  return (
    <div className="inline-flex cursor-pointer items-center rounded-md bg-gray-800 px-2.5 py-1 text-sm text-gray-200 transition-colors hover:bg-gray-700 hover:text-white">
      {iconSvg ? (
        React.cloneElement(iconSvg, {
          className: 'mr-1.5 h-4 w-4 text-gray-500',
        })
      ) : (
        <TagIcon className="mr-1.5 h-4 w-4 text-gray-500" />
      )}
      <span>{children}</span>
    </div>
  );
};

export default Tag;
