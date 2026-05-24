import { useState } from 'react'
import {
  CForm, CFormInput, CFormLabel, CFormTextarea, CButton, CAlert,
  CRow, CCol, CCard, CCardBody, CCardHeader
} from '@coreui/react'
import { useNavigate } from 'react-router-dom'
import { apiFetch } from '../../services/api'

const initialState = {
  mesAnio: '',
  hipoteca: '',
  alquiler: '',
  luz: '',
  agua: '',
  wifi: '',
  gas: '',
  gasolina: '',
  transportePublico: '',
  restaurante: '',
  comida: '',
  gimnasio: '',
  telefono: '',
  seguroSalud: '',
  seguroHogar: '',
  seguroCoche: '',
  otrosPrestamos: '',
  otrosGastos: '',
  inversiones: '',
  viajes: '',
  ingresos: '',
  comentario: '',
}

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

function SpentCreate() {
  const navigate = useNavigate()
  const [form, setForm] = useState(initialState)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleChange = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!form.mesAnio) {
      setError('La fecha (mes) es obligatoria.')
      return
    }

    const payload = { ...form }
    Object.keys(payload).forEach((k) => {
      if (k === 'mesAnio' || k === 'comentario') return
      payload[k] = payload[k] === '' || payload[k] == null ? 0 : Number(payload[k])
    })

    setSubmitting(true)
    try {
      await apiFetch('/api/spent', {
        method: 'POST',
        body: JSON.stringify(payload),
      })
      navigate('/spent')
    } catch (err) {
      setError(err.message || 'Error creando el registro de gastos.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div style={{ padding: '2rem' }}>
      <h2>Nuevo registro de gastos</h2>

      {error && (
        <CAlert color="danger" dismissible onClose={() => setError('')} style={{ marginBottom: '1rem' }}>
          {error}
        </CAlert>
      )}

      <CForm onSubmit={handleSubmit}>
        {/* Cabecera: mes e ingresos */}
        <CCard className="mb-3">
          <CCardHeader>Datos del mes</CCardHeader>
          <CCardBody>
            <CRow>
              <CCol md={4} className="mb-2">
                <CFormLabel>Mes / Año *</CFormLabel>
                <CFormInput
                  type="date"
                  value={form.mesAnio}
                  onChange={(e) => handleChange('mesAnio', e.target.value)}
                  required
                />
              </CCol>
              <CCol md={4} className="mb-2">
                <CFormLabel>Ingresos</CFormLabel>
                <CFormInput
                  type="number"
                  step="0.01"
                  min="0"
                  value={form.ingresos}
                  onChange={(e) => handleChange('ingresos', e.target.value)}
                  placeholder="0.00"
                />
              </CCol>
            </CRow>
          </CCardBody>
        </CCard>

        {/* Secciones de gastos */}
        {sections.map((section) => (
          <CCard className="mb-3" key={section.title}>
            <CCardHeader>{section.title}</CCardHeader>
            <CCardBody>
              <CRow>
                {section.fields.map((f) => (
                  <CCol md={4} sm={6} key={f.name} className="mb-2">
                    <CFormLabel>{f.label}</CFormLabel>
                    <CFormInput
                      type="number"
                      step="0.01"
                      min="0"
                      value={form[f.name]}
                      onChange={(e) => handleChange(f.name, e.target.value)}
                      placeholder="0.00"
                    />
                  </CCol>
                ))}
              </CRow>
            </CCardBody>
          </CCard>
        ))}

        {/* Comentario */}
        <CCard className="mb-3">
          <CCardHeader>Comentario</CCardHeader>
          <CCardBody>
            <CFormTextarea
              rows={3}
              value={form.comentario}
              onChange={(e) => handleChange('comentario', e.target.value)}
              placeholder="Notas sobre este mes..."
            />
          </CCardBody>
        </CCard>

        <div style={{ display: 'flex', gap: '10px' }}>
          <CButton type="submit" color="primary" disabled={submitting}>
            {submitting ? 'Guardando...' : 'Guardar'}
          </CButton>
          <CButton color="secondary" variant="outline" onClick={() => navigate('/spent')} disabled={submitting}>
            Cancelar
          </CButton>
        </div>
      </CForm>
    </div>
  )
}

export default SpentCreate
