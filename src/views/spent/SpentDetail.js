import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  CCard, CCardBody, CCardHeader, CButton, CBadge, CRow, CCol,
} from '@coreui/react'
import { apiFetch } from '../../services/api'

const sections = [
  {
    title: 'Vivienda',
    fields: [
      { name: 'hipoteca', label: 'Hipoteca' },
      { name: 'alquiler', label: 'Alquiler' },
    ],
  },
  {
    title: 'Suministros',
    fields: [
      { name: 'luz', label: 'Luz' },
      { name: 'agua', label: 'Agua' },
      { name: 'wifi', label: 'Wifi' },
      { name: 'gas', label: 'Gas' },
    ],
  },
  {
    title: 'Transporte',
    fields: [
      { name: 'gasolina', label: 'Gasolina' },
      { name: 'transportePublico', label: 'Transporte público' },
    ],
  },
  {
    title: 'Alimentación',
    fields: [
      { name: 'restaurante', label: 'Restaurante' },
      { name: 'comida', label: 'Comida (supermercado)' },
    ],
  },
  {
    title: 'Servicios personales',
    fields: [
      { name: 'gimnasio', label: 'Gimnasio' },
      { name: 'telefono', label: 'Teléfono' },
    ],
  },
  {
    title: 'Seguros',
    fields: [
      { name: 'seguroSalud', label: 'Seguro de salud' },
      { name: 'seguroHogar', label: 'Seguro de hogar' },
      { name: 'seguroCoche', label: 'Seguro del coche' },
    ],
  },
  {
    title: 'Otros',
    fields: [
      { name: 'otrosPrestamos', label: 'Otros préstamos' },
      { name: 'otrosGastos', label: 'Otros gastos' },
      { name: 'inversiones', label: 'Inversiones' },
      { name: 'viajes', label: 'Viajes' },
    ],
  },
]

const formatEuros = (value) => {
  const n = Number(value || 0)
  return n.toLocaleString('es-ES', { style: 'currency', currency: 'EUR' })
}

const formatMonth = (dateStr) => {
  if (!dateStr) return '—'
  const d = new Date(dateStr)
  if (Number.isNaN(d.getTime())) return dateStr
  return d.toLocaleDateString('es-ES', { year: 'numeric', month: 'long' })
}

const formatDateTime = (dateStr) => {
  if (!dateStr) return '—'
  const d = new Date(dateStr)
  if (Number.isNaN(d.getTime())) return dateStr
  return d.toLocaleString('es-ES')
}

function SpentDetail() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [spent, setSpent] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    setLoading(true)
    apiFetch('/api/spent/' + id)
      .then((data) => setSpent(data))
      .catch((err) => setLoadError(err.message || 'Error cargando el gasto'))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <p style={{ padding: '2rem' }}>Cargando detalles del gasto...</p>
  if (loadError) return <p style={{ padding: '2rem' }}>{loadError}</p>
  if (!spent) return <p style={{ padding: '2rem' }}>No se encontró el registro.</p>

  const ingresos = Number(spent.ingresos || 0)
  const total = Number(spent.totalSpent || 0)
  const balance = ingresos - total

  return (
    <div style={{ padding: '2rem', maxWidth: 1100 }}>
      <div className="d-flex align-items-center justify-content-between mb-4">
        <h2 className="mb-0">Detalle del Gasto</h2>
        <div className="d-flex gap-2">
          <CButton color="warning" size="sm" onClick={() => navigate('/spent/' + id + '/details/edit')}>
            Editar
          </CButton>
          <CButton color="secondary" size="sm" onClick={() => navigate('/spent')}>
            Volver
          </CButton>
        </div>
      </div>

      <CRow className="mb-4">
        <CCol md={6}>
          <CCard className="h-100 shadow-sm">
            <CCardHeader className="fw-semibold">Información general</CCardHeader>
            <CCardBody>
              <table style={{ width: '100%', borderSpacing: '0 6px' }}>
                <tbody>
                  {[
                    ['ID', spent.id],
                    ['Mes', formatMonth(spent.mesAnio)],
                    ['Comentario', spent.comentario || 'Sin comentario'],
                    ['Creado el', formatDateTime(spent.createdAt)],
                  ].map(([label, val]) => (
                    <tr key={label}>
                      <td style={{ width: '40%', color: '#6B7280', paddingBottom: 6 }}><strong>{label}</strong></td>
                      <td style={{ paddingBottom: 6, textTransform: label === 'Mes' ? 'capitalize' : 'none' }}>{val}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CCardBody>
          </CCard>
        </CCol>
        <CCol md={6}>
          <CCard className="h-100 shadow-sm">
            <CCardHeader className="fw-semibold">Resumen económico</CCardHeader>
            <CCardBody>
              <div className="d-flex flex-column gap-3">
                <div className="d-flex justify-content-between align-items-center">
                  <span className="text-secondary">Ingresos</span>
                  <CBadge color="success" className="fs-6 px-3">{formatEuros(ingresos)}</CBadge>
                </div>
                <div className="d-flex justify-content-between align-items-center">
                  <span className="text-secondary">Total gastado</span>
                  <CBadge color="info" className="fs-6 px-3">{formatEuros(total)}</CBadge>
                </div>
                <hr className="my-1" />
                <div className="d-flex justify-content-between align-items-center">
                  <span><strong>Balance</strong></span>
                  <CBadge color={balance >= 0 ? 'success' : 'danger'} className="fs-6 px-3">
                    {formatEuros(balance)}
                  </CBadge>
                </div>
              </div>
            </CCardBody>
          </CCard>
        </CCol>
      </CRow>

      <CRow>
        {sections.map((section) => (
          <CCol md={6} key={section.title} className="mb-3">
            <CCard className="h-100 shadow-sm">
              <CCardHeader className="fw-semibold">{section.title}</CCardHeader>
              <CCardBody>
                <table style={{ width: '100%' }}>
                  <tbody>
                    {section.fields.map((f) => (
                      <tr key={f.name}>
                        <td style={{ color: '#6B7280', paddingBottom: 4 }}>{f.label}</td>
                        <td style={{ textAlign: 'right', paddingBottom: 4, fontWeight: 500 }}>
                          {formatEuros(spent[f.name])}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </CCardBody>
            </CCard>
          </CCol>
        ))}
      </CRow>
    </div>
  )
}

export default SpentDetail
