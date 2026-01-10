interface AvatarProps {
  name: string;
  color?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeMap = {
  sm: { width: 24, fontSize: '0.65rem' },
  md: { width: 32, fontSize: '0.8rem' },
  lg: { width: 40, fontSize: '1rem' },
};

export const Avatar = ({ name, color = '#6366f1', size = 'md', className = '' }: AvatarProps) => {
  const initials = name
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const { width, fontSize } = sizeMap[size];

  return (
    <div
      className={`avatar ${className}`}
      style={{
        backgroundColor: color,
        width,
        height: width,
        fontSize,
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 700,
        color: 'white',
        flexShrink: 0,
      }}
      title={name}
    >
      {initials}
    </div>
  );
};
