import { useState, useEffect } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import {
  CForm, CFormInput, CFormLabel, CFormTextarea, CButton, CAlert,
  CRow, CCol, CCard, CCardBody, CCardHeader
} from '@coreui/react'
import { apiFetch } from '../../services/api'

const INITIAL_FORM = {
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

const NUMERIC_FIELDS = [
  'hipoteca', 'alquiler', 'luz', 'agua', 'wifi', 'gas', 'gasolina',
  'transportePublico', 'restaurante', 'comida', 'gimnasio', 'telefono',
  'seguroSalud', 'seguroHogar', 'seguroCoche', 'otrosPrestamos', 'otrosGastos',
  'inversiones', 'viajes', 'ingresos',
]

const NUMERIC_REGEX = /^[0-9]*\.?[0-9]*$/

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

function SpentTecnicalDetailsForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()

  const isEdit = location.pathname.includes('/edit')

  const [formData, setFormData] = useState(INITIAL_FORM)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!isEdit) return

    apiFetch('/api/spent/' + id)
      .then((data) => {
        if (!data) return
        const populated = { ...INITIAL_FORM }
        Object.keys(INITIAL_FORM).forEach((k) => {
          if (data[k] != null) populated[k] = data[k].toString()
        })

        if (data.mesAnio) populated.mesAnio = String(data.mesAnio).substring(0, 10)
        setFormData(populated)
      })
      .catch((err) => setError(err.message || 'Error al obtener el gasto'))
  }, [id, isEdit])

  const handleChange = (e) => {
    const { name, value } = e.target

    if (NUMERIC_FIELDS.includes(name) && value !== '' && !NUMERIC_REGEX.test(value)) return
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)

    if (!formData.mesAnio) {
      setError('La fecha (mes) es obligatoria.')
      return
    }

    const payload = { ...formData }
    NUMERIC_FIELDS.forEach((k) => {
      payload[k] = payload[k] === '' || payload[k] == null ? 0 : Number(payload[k])
    })

    setLoading(true)
    try {
      await apiFetch(isEdit ? '/api/spent/' + id : '/api/spent', {
        method: isEdit ? 'PUT' : 'POST',
        body: JSON.stringify(payload),
      })
      navigate(isEdit ? '/spent/' + id : '/spent')
    } catch (err) {
      setError(err.message || 'Error al guardar el gasto')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ padding: '2rem' }}>
      <h2>{isEdit ? 'Editar' : 'Agregar'} Gasto</h2>

      {error && (
        <CAlert color="danger" dismissible onClose={() => setError(null)} style={{ marginBottom: '1rem' }}>
          {error}
        </CAlert>
      )}

      <CForm onSubmit={handleSubmit}>
        <CCard className="mb-3">
          <CCardHeader>Datos del mes</CCardHeader>
          <CCardBody>
            <CRow>
              <CCol md={4} className="mb-2">
                <CFormLabel>Mes / Año *</CFormLabel>
                <CFormInput
                  type="date"
                  name="mesAnio"
                  value={formData.mesAnio}
                  onChange={handleChange}
                  required
                />
              </CCol>
              <CCol md={4} className="mb-2">
                <CFormLabel>Ingresos</CFormLabel>
                <CFormInput
                  type="text"
                  inputMode="decimal"
                  name="ingresos"
                  value={formData.ingresos}
                  onChange={handleChange}
                  placeholder="0.00"
                />
              </CCol>
            </CRow>
          </CCardBody>
        </CCard>

        {sections.map((section) => (
          <CCard className="mb-3" key={section.title}>
            <CCardHeader>{section.title}</CCardHeader>
            <CCardBody>
              <CRow>
                {section.fields.map((f) => (
                  <CCol md={4} sm={6} key={f.name} className="mb-2">
                    <CFormLabel>{f.label}</CFormLabel>
                    <CFormInput
                      type="text"
                      inputMode="decimal"
                      name={f.name}
                      value={formData[f.name]}
                      onChange={handleChange}
                      placeholder="0.00"
                    />
                  </CCol>
                ))}
              </CRow>
            </CCardBody>
          </CCard>
        ))}

        <CCard className="mb-3">
          <CCardHeader>Comentario</CCardHeader>
          <CCardBody>
            <CFormTextarea
              rows={3}
              name="comentario"
              value={formData.comentario}
              onChange={handleChange}
              placeholder="Notas sobre este mes..."
            />
          </CCardBody>
        </CCard>

        <div style={{ display: 'flex', gap: '10px' }}>
          <CButton type="submit" color="primary" disabled={loading}>
            {loading ? 'Guardando...' : 'Guardar'}
          </CButton>
          <CButton
            color="secondary"
            onClick={() => navigate(isEdit ? '/spent/' + id : '/spent')}
            disabled={loading}
          >
            Cancelar
          </CButton>
        </div>
      </CForm>
    </div>
  )
}

export default SpentTecnicalDetailsForm
