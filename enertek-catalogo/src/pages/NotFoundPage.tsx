import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <div>
      <h1>No encontramos esa página</h1>
      <Link to="/catalogo" className="btn btn--oscuro">Ver catálogo</Link>
    </div>
  )
}
