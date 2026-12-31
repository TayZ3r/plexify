/* eslint-disable jsx-a11y/click-events-have-key-events */
import { useLockBodyScroll } from '@app/hooks/useLockBodyScroll';
import { Transition } from '@headlessui/react';
import { XMarkIcon } from '@heroicons/react/24/outline';
import { Fragment, useEffect, useRef, useState } from 'react';
import ReactDOM from 'react-dom';

interface SlideOverProps {
  show?: boolean;
  title: React.ReactNode;
  subText?: string;
  onClose: () => void;
  children: React.ReactNode;
}

const SlideOver = ({
  show = false,
  title,
  subText,
  onClose,
  children,
}: SlideOverProps) => {
  const [isMounted, setIsMounted] = useState(false);
  const slideoverRef = useRef(null);
  useLockBodyScroll(show);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return null;
  }

  return ReactDOM.createPortal(
    <Transition
      as={Fragment}
      show={show}
      appear
      enter="transition-opacity ease-in-out duration-300"
      enterFrom="opacity-0"
      enterTo="opacity-100"
      leave="transition-opacity ease-in-out duration-300"
      leaveFrom="opacity-100"
      leaveTo="opacity-0"
    >
      {/* eslint-disable-next-line jsx-a11y/no-static-element-interactions */}
      <div
        className={`fixed inset-0 z-50 overflow-hidden bg-black bg-opacity-70`}
        onClick={() => onClose()}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            onClose();
          }
        }}
      >
        <div className="absolute inset-0 overflow-hidden">
          <section className="absolute inset-y-0 right-0 flex max-w-full max-sm:top-auto max-sm:h-[92%] max-sm:w-full">
            <Transition.Child
              appear
              enter="transition-transform ease-in-out duration-300"
              className="max-sm:w-full"
              enterFrom="max-sm:translate-y-full sm:translate-x-full"
              enterTo="max-sm:translate-y-0 sm:translate-x-0"
              leave="transition-transform ease-in-out duration-300"
              leaveFrom="max-sm:translate-y-0 sm:translate-x-0"
              leaveTo="max-sm:translate-y-full sm:translate-x-full"
            >
              {/* eslint-disable-next-line jsx-a11y/no-static-element-interactions */}
              <div
                className="slideover relative h-full w-full sm:w-screen sm:max-w-md sm:p-3"
                ref={slideoverRef}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="panel flex h-full flex-col shadow-2xl max-sm:rounded-b-none max-sm:border-x-0 max-sm:border-b-0">
                  <header className="space-y-1 border-b border-gray-700 py-4 px-4">
                    <div className="flex items-center justify-between space-x-3">
                      <h2 className="text-xl font-bold leading-7 text-white">
                        {title}
                      </h2>
                      <div className="flex h-7 items-center">
                        <button
                          aria-label="Close panel"
                          className="-m-2.5 p-2.5 text-gray-400 transition-colors hover:text-white"
                          onClick={() => onClose()}
                        >
                          <XMarkIcon className="h-6 w-6" />
                        </button>
                      </div>
                    </div>
                    {subText && (
                      <div>
                        <p className="text-sm leading-5 text-gray-400">
                          {subText}
                        </p>
                      </div>
                    )}
                  </header>
                  <div className="hide-scrollbar flex flex-1 flex-col overflow-y-auto">
                    <div className="flex-1 px-4 py-6 text-white">
                      {children}
                    </div>
                  </div>
                </div>
              </div>
            </Transition.Child>
          </section>
        </div>
      </div>
    </Transition>,
    document.body
  );
};

export default SlideOver;
