import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CButton, CCard, CCardBody, CSpinner } from '@coreui/react'
import { apiFetch } from '../../services/api'

function UserDetail() {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    apiFetch('/auth/user')
      .then((data) => setUser(data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <CSpinner color="primary" className="d-block mx-auto mt-5" />
  if (!user) return <p className="text-body">No se encontró el usuario.</p>

  return (
    <div style={{ padding: '2rem' }}>
      <h2 className="text-body">¡Hola, {user.firstName}!</h2>
      <p className="text-body-secondary">
        Recuerda que en Moneyfool, si lo necesitas, siempre podrás editar tus datos de usuario:
      </p>

      <CCard className="border-0 shadow-sm" style={{ position: 'relative', maxWidth: 720 }}>
        <CCardBody className="p-4">
          <div style={{ position: 'absolute', top: '1rem', right: '1rem', display: 'flex', gap: '0.5rem' }}>
            <CButton color="primary" variant="outline" size="sm" onClick={() => navigate('/account/edit')}>
              Editar Usuario
            </CButton>
            <CButton color="warning" variant="outline" size="sm" onClick={() => navigate('/account/password')}>
              Cambiar Contraseña
            </CButton>
          </div>

          <p className="text-body mb-2"><strong>Nombre:</strong> {user.firstName} {user.lastName}</p>
          <p className="text-body mb-2"><strong>Username:</strong> {user.username}</p>
          <p className="text-body mb-2"><strong>Email:</strong> {user.email}</p>
          <p className="text-body mb-0"><strong>Contraseña:</strong> ************</p>
        </CCardBody>
      </CCard>
    </div>
  )
}

export default UserDetail
