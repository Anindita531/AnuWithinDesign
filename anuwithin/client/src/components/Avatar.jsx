export default function Avatar({ name, photo, size = 44, showBorder = true }) {
  const getInitials = (name) => {
    if (!name || name.trim() === '') return '?';
    return name.trim().charAt(0).toUpperCase();
  };

  const getColorFromName = (name) => {
    const colors = [
      '#f59e0b', '#8b5cf6', '#ec4899',
      '#22c55e', '#3b82f6', '#ef4444'
    ];
    if (!name || name.trim() === '') return colors[0];
    const index = name.trim().charCodeAt(0) % colors.length;
    return colors[index];
  };

  if (photo) {
    return (
      <img
        src={`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}${photo}`}
        alt={name || 'User'}
        style={{
          width: `${size}px`,
          height: `${size}px`,
          borderRadius: '50%',
          objectFit: 'cover',
          border: showBorder? '2px solid var(--border)' : 'none',
          flexShrink: 0
        }}
        onError={(e) => {
          e.target.style.display = 'none';
        }}
      />
    );
  }

  return (
    <div
      style={{
        width: `${size}px`,
        height: `${size}px`,
        borderRadius: '50%',
        background: getColorFromName(name),
        color: 'white',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: `${size * 0.45}px`,
        fontWeight: '700',
        border: showBorder? '2px solid var(--border)' : 'none',
        flexShrink: 0,
        userSelect: 'none'
      }}
    >
      {getInitials(name)}
    </div>
  );
}