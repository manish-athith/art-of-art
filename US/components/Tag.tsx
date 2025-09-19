/**
 * Tag component
 * Displays individual tags with consistent styling
 */

interface TagProps {
  tag: string;
  size?: 'sm' | 'md';
  variant?: 'default' | 'artisan';
}

export function Tag({ tag, size = 'sm', variant = 'default' }: TagProps) {
  const sizeClasses = {
    sm: 'text-xs px-2 py-1',
    md: 'text-sm px-3 py-1',
  };

  const variantClasses = {
    default: 'bg-gray-100 text-gray-700',
    artisan: 'bg-artisan-100 text-artisan-700',
  };

  return (
    <span
      className={`inline-block rounded-full font-medium ${sizeClasses[size]} ${variantClasses[variant]}`}
    >
      {tag}
    </span>
  );
}
