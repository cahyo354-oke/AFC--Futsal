import type { Team } from '../types/futsal';

interface TeamCrestProps {
  team: Team;
  size?: 'sm' | 'md' | 'lg';
}

export function TeamCrest({ team, size = 'md' }: TeamCrestProps) {
  const sizeClasses = {
    sm: 'h-7 w-7 text-[10px] rounded-md',
    md: 'h-9 w-9 text-xs rounded-lg',
    lg: 'h-14 w-14 text-base rounded-xl',
  }[size];

  return (
    <div
      className={`${sizeClasses} shrink-0 flex items-center justify-center font-display font-bold tracking-wide text-white shadow-xs select-none`}
      style={{ backgroundColor: team.color }}
      aria-hidden="true"
    >
      {team.shortCode.slice(0, 3).toUpperCase()}
    </div>
  );
}
