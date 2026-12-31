interface PlaceholderProps {
  canExpand?: boolean;
}

const Placeholder = ({ canExpand = false }: PlaceholderProps) => {
  return (
    <div
      className={`relative animate-pulse ${
        canExpand ? 'w-full' : 'w-36 sm:w-36 md:w-44'
      }`}
    >
      <div
        className="w-full rounded-md bg-gray-800"
        style={{ paddingBottom: '150%' }}
      />
      <div className="mt-3 mb-5 h-3 w-2/3 rounded bg-gray-800" />
    </div>
  );
};

export default Placeholder;
