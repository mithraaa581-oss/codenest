// Avatar: the user's profile picture, or a coloured circle with their initials if
// they have not uploaded one.
import { initials } from '../hooks/useProfile.js';

export default function Avatar({ name, color, photo, size = 40 }) {
  const shared = {
    width: size,
    height: size,
    borderRadius: '50%',
    flexShrink: 0,
  };

  if (photo) {
    return (
      <img
        className="avatar"
        src={photo}
        alt="" // decorative: the name is always shown or announced next to it
        width={size}
        height={size}
        style={{ ...shared, objectFit: 'cover', display: 'block' }}
      />
    );
  }

  return (
    <span
      className="avatar"
      aria-hidden="true"
      style={{
        ...shared,
        display: 'inline-grid',
        placeItems: 'center',
        fontSize: size * 0.38,
        fontWeight: 800,
        letterSpacing: '0.02em',
        color: '#fff',
        // A lighter-to-darker gradient of the chosen colour gives the circle some depth.
        background: `linear-gradient(135deg, color-mix(in srgb, ${color} 70%, white), ${color})`,
      }}
    >
      {initials(name)}
    </span>
  );
}
