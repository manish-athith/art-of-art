/**
 * Load more button component
 * Handles pagination for craft grids
 */

interface LoadMoreButtonProps {
  onClick: () => void;
  loading: boolean;
}

export function LoadMoreButton({ onClick, loading }: LoadMoreButtonProps) {
  return (
    <div className="flex justify-center">
      <button
        onClick={onClick}
        disabled={loading}
        className="btn-secondary flex items-center space-x-2"
      >
        {loading ? (
          <>
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-600"></div>
            <span>Loading...</span>
          </>
        ) : (
          <span>Load More</span>
        )}
      </button>
    </div>
  );
}
