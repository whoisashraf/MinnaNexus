import React, { useState } from 'react';

interface UserAvatarProps {
  name: string;
  avatarUrl?: string | null;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export const UserAvatar: React.FC<UserAvatarProps> = ({
  name,
  avatarUrl,
  size = 'md',
}) => {
  const [failed, setFailed] = useState(false);

  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');

  const sizeClass =
    size === 'sm'
      ? 'w-9 h-9 text-[12px]'
      : size === 'lg'
        ? 'w-14 h-14 text-[18px]'
        : size === 'xl'
          ? 'w-20 h-20 text-[24px]'
          : 'w-11 h-11 text-[14px]';

  if (avatarUrl && !failed) {
    return (
      <img
        src={avatarUrl}
        alt={name}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`${sizeClass} rounded-full object-cover border-[1.5px] border-[#25221c] shrink-0 bg-[#eee1c0]`}
      />
    );
  }

  return (
    <div
      aria-label={name}
      className={`${sizeClass} rounded-full bg-[#eee1c0] border-[1.5px] border-[#25221c] text-[#25221c] font-poster flex items-center justify-center shrink-0 select-none`}
    >
      {initials || 'FM'}
    </div>
  );
};
