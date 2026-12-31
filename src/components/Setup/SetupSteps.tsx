import { CheckIcon } from '@heroicons/react/24/solid';

interface CurrentStep {
  stepNumber: number;
  description: string;
  active?: boolean;
  completed?: boolean;
}

const SetupSteps = ({
  stepNumber,
  description,
  active = false,
  completed = false,
}: CurrentStep) => {
  return (
    <li className="relative md:flex md:flex-1">
      <div className="flex items-center space-x-4 px-6 py-4 text-sm font-medium leading-5">
        <div
          className={`flex h-8 w-8 flex-shrink-0 items-center justify-center border-2
          ${active ? 'border-indigo-500 ' : 'border-gray-600 '}
          ${completed ? 'border-indigo-600 bg-indigo-600 ' : ''} rounded-full`}
        >
          {completed && <CheckIcon className="h-5 w-5 text-white" />}
          {!completed && (
            <p className={active ? 'text-white' : 'text-gray-400'}>
              {stepNumber}
            </p>
          )}
        </div>
        <p
          className={`text-sm font-medium leading-5 ${
            active ? 'text-white' : 'text-gray-400'
          }`}
        >
          {description}
        </p>
      </div>
    </li>
  );
};

export default SetupSteps;
