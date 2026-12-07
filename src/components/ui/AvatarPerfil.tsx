interface AvatarPerfilProps {
  nome: string;
  avatarUrl?: string | null;
  size?: 'sm' | 'md' | 'lg';
}

const sizeMap = {
  sm: 'w-9 h-9 text-xs',
  md: 'w-11 h-11 text-sm',
  lg: 'w-20 h-20 text-2xl',
};

export function AvatarPerfil({ nome, avatarUrl, size = 'md' }: AvatarPerfilProps) {
  const iniciais = nome
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');

  if (avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={nome}
        className={`${sizeMap[size]} rounded-full object-cover border-2 border-brand-orange/60 shrink-0`}
      />
    );
  }

  return (
    <div
      className={`${sizeMap[size]} rounded-full bg-gradient-to-br from-brand-orange to-brand-indigo text-white font-bold flex items-center justify-center border border-white/15 shrink-0`}
    >
      {iniciais || 'U'}
    </div>
  );
}
