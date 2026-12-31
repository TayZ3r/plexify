import type { ForwardedRef } from 'react';
import React from 'react';

export type ButtonType =
  | 'default'
  | 'primary'
  | 'danger'
  | 'warning'
  | 'success'
  | 'ghost';

// Helper type to override types (overrides onClick)
type MergeElementProps<
  T extends React.ElementType,
  P extends Record<string, unknown>
> = Omit<React.ComponentProps<T>, keyof P> & P;

type ElementTypes = 'button' | 'a';

type Element<P extends ElementTypes = 'button'> = P extends 'a'
  ? HTMLAnchorElement
  : HTMLButtonElement;

type BaseProps<P> = {
  buttonType?: ButtonType;
  buttonSize?: 'default' | 'lg' | 'md' | 'sm';
  // Had to do declare this manually as typescript would assume e was of type any otherwise
  onClick?: (
    e: React.MouseEvent<P extends 'a' ? HTMLAnchorElement : HTMLButtonElement>
  ) => void;
};

type ButtonProps<P extends React.ElementType> = {
  as?: P;
} & MergeElementProps<P, BaseProps<P>>;

function Button<P extends ElementTypes = 'button'>(
  {
    buttonType = 'default',
    buttonSize = 'default',
    as,
    children,
    className,
    ...props
  }: ButtonProps<P>,
  ref?: React.Ref<Element<P>>
): JSX.Element {
  const buttonStyle = [
    'inline-flex items-center justify-center border leading-5 font-semibold rounded-md transition-colors duration-150 cursor-pointer disabled:opacity-40 whitespace-nowrap',
  ];
  switch (buttonType) {
    case 'primary':
      buttonStyle.push(
        'text-white border-indigo-600 bg-indigo-600 hover:bg-indigo-500 hover:border-indigo-500 active:bg-indigo-700'
      );
      break;
    case 'danger':
      buttonStyle.push(
        'text-red-300 border-gray-700 bg-gray-700 hover:bg-red-600 hover:border-red-600 hover:text-white active:bg-red-700'
      );
      break;
    case 'warning':
      buttonStyle.push(
        'text-yellow-300 border-gray-700 bg-gray-700 hover:bg-gray-600 hover:border-gray-600 hover:text-yellow-200'
      );
      break;
    case 'success':
      buttonStyle.push(
        'text-white border-green-700 bg-green-700 hover:bg-green-600 hover:border-green-600 active:bg-green-800'
      );
      break;
    case 'ghost':
      buttonStyle.push(
        'text-white border-gray-500 bg-gray-900 bg-opacity-40 hover:border-gray-300 hover:bg-opacity-60'
      );
      break;
    default:
      buttonStyle.push(
        'text-gray-100 border-gray-700 bg-gray-700 hover:text-white hover:bg-gray-600 hover:border-gray-600 group-hover:text-white group-hover:bg-gray-600 group-hover:border-gray-600'
      );
  }

  switch (buttonSize) {
    case 'sm':
      buttonStyle.push('px-2.5 py-1.5 text-xs button-sm');
      break;
    case 'lg':
      buttonStyle.push('px-6 py-3 text-base button-lg');
      break;
    case 'md':
    default:
      buttonStyle.push('px-4 py-2 text-sm button-md');
  }

  buttonStyle.push(className ?? '');

  if (as === 'a') {
    return (
      <a
        className={buttonStyle.join(' ')}
        {...(props as React.ComponentProps<'a'>)}
        ref={ref as ForwardedRef<HTMLAnchorElement>}
      >
        <span className="flex items-center">{children}</span>
      </a>
    );
  } else {
    return (
      <button
        className={buttonStyle.join(' ')}
        {...(props as React.ComponentProps<'button'>)}
        ref={ref as ForwardedRef<HTMLButtonElement>}
      >
        <span className="flex items-center">{children}</span>
      </button>
    );
  }
}

export default React.forwardRef(Button) as typeof Button;
