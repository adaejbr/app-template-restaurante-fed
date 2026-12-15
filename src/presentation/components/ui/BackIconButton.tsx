import { ArrowLeft } from 'lucide-react';

interface BackIconButtonProps {
  onClick: () => void;
  ariaLabel?: string;
}

export function BackIconButton({
  onClick,
  ariaLabel = 'Voltar',
}: BackIconButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      className="-ml-1.5 rounded-full p-1.5 text-text-primary transition-colors hover:bg-background-hover focus:outline-none focus-visible:shadow-focus"
    >
      <ArrowLeft className="h-5 w-5" />
    </button>
  );
}