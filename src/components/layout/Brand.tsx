import { Link } from 'react-router-dom'

export function Brand() {
  return (
    <Link to="/home" className="listra-brand" aria-label="Листра — библиотека">
      <span className="listra-brand-mark" aria-hidden="true"><span /><span /></span>
      <span lang="ru">Листра</span>
    </Link>
  )
}
