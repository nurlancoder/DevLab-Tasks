import { avatarHue, getInitials } from '../utils/format'

export default function Avatar({ user, size = 40 }) {
  const hue = avatarHue(user.id)
  return (
    <span
      className="avatar"
      style={{
        '--size': `${size}px`,
        '--hue': hue,
      }}
      aria-hidden="true"
    >
      {getInitials(user.name)}
    </span>
  )
}
