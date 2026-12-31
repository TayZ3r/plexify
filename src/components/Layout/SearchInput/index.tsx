import useSearchInput from '@app/hooks/useSearchInput';
import globalMessages from '@app/i18n/globalMessages';
import { XCircleIcon } from '@heroicons/react/24/outline';
import { MagnifyingGlassIcon } from '@heroicons/react/24/solid';
import { forwardRef } from 'react';
import { defineMessages, useIntl } from 'react-intl';

const messages = defineMessages({
  searchPlaceholder: 'Search Movies & TV',
});

interface SearchInputProps {
  // Leaves the full width search shown on phones
  onCancel?: () => void;
}

const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(
  ({ onCancel }, ref) => {
    const intl = useIntl();
    const { searchValue, setSearchValue, setIsOpen, clear } = useSearchInput();
    return (
      <div className="flex flex-1">
        <div className="flex w-full">
          <label htmlFor="search_field" className="sr-only">
            Search
          </label>
          <div className="relative flex w-full items-center text-white focus-within:text-gray-200">
            <div className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-gray-300">
              <MagnifyingGlassIcon className="h-5 w-5" />
            </div>
            <input
              id="search_field"
              ref={ref}
              style={{ paddingRight: searchValue.length > 0 ? '1.75rem' : '' }}
              className="block h-10 w-full rounded-lg border border-transparent bg-gray-700 bg-opacity-70 py-2 pl-10 text-base text-white placeholder-gray-300 transition-colors hover:bg-opacity-90 focus:border-indigo-400 focus:bg-gray-800 focus:bg-opacity-100 focus:outline-none focus:ring-1 focus:ring-indigo-400 sm:text-sm"
              placeholder={intl.formatMessage(messages.searchPlaceholder)}
              type="search"
              enterKeyHint="search"
              autoComplete="off"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              onFocus={() => setIsOpen(true)}
              onBlur={() => {
                if (searchValue === '') {
                  setIsOpen(false);
                }
              }}
              onKeyUp={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  (e.target as HTMLInputElement).blur();
                }
              }}
            />
            {searchValue.length > 0 && (
              <button
                className="absolute inset-y-0 right-2 m-auto h-7 w-7 border-none p-1 text-gray-400 outline-none transition hover:text-white focus:border-none focus:outline-none"
                onClick={() => clear()}
              >
                <XCircleIcon className="h-5 w-5" />
              </button>
            )}
          </div>
          <button
            type="button"
            className="ml-1 flex h-11 flex-shrink-0 items-center pl-3 text-sm font-semibold text-gray-200 sm:hidden"
            onClick={() => {
              clear();
              onCancel?.();
            }}
          >
            {intl.formatMessage(globalMessages.cancel)}
          </button>
        </div>
      </div>
    );
  }
);

SearchInput.displayName = 'SearchInput';

export default SearchInput;
