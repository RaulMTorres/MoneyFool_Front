import { useCallback, useState } from 'react'
import {
  CTable, CTableHead, CTableBody, CTableRow, CTableHeaderCell, CTableDataCell,
  CFormInput, CButton, CAlert, CTooltip
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { useNavigate } from 'react-router-dom'
import { apiFetch } from '../../services/api'
import { usePagination } from '../../hooks/usePagination'
import Pagination from '../../components/myComponents/Pagination'
import { cilPlus } from '@coreui/icons'

const ITEMS_PER_PAGE = 10

const formatEuros = (value) => {
  const n = Number(value || 0)
  return n.toLocaleString('es-ES', { style: 'currency', currency: 'EUR' })
}

const formatMonth = (dateStr) => {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  if (Number.isNaN(d.getTime())) return dateStr
  return d.toLocaleDateString('es-ES', { year: 'numeric', month: 'long' })
}

function SpentList() {
  const navigate = useNavigate()
  
  const [fechaDesde, setFechaDesde] = useState('')
  const [fechaHasta, setFechaHasta] = useState('')
  
  const [selectedSpent, setSelectedSpent] = useState([])
  const [actionError, setActionError] = useState('')

  const fetchFn = useCallback(
    (page) => {
      const queryParams = new URLSearchParams({
        page: page - 1,
        size: ITEMS_PER_PAGE,
        ...(fechaDesde && { fechaDesde }),
        ...(fechaHasta && { fechaHasta })
      }).toString()

      return apiFetch(`/api/spent/paged?${queryParams}`)
    },
    [fechaDesde, fechaHasta]
  )

  const { data: spent, totalPages, currentPage, setCurrentPage, error, setError } = usePagination({
    fetchFn,
    deps: [fechaDesde, fechaHasta],
  })

  const displayError = actionError || error

  const visibleIds = spent.map((s) => s.id)
  const allVisibleSelected = visibleIds.length > 0 && visibleIds.every((id) => selectedSpent.includes(id))

  const handleSelect = (id) => {
    setSelectedSpent((prev) => prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id])
  }

  const handleSelectAll = () => {
    if (allVisibleSelected) {
      setSelectedSpent((prev) => prev.filter((id) => !visibleIds.includes(id)))
    } else {
      setSelectedSpent((prev) => Array.from(new Set([...prev, ...visibleIds])))
    }
  }

  const handleDeleteSelected = async () => {
    if (!window.confirm('¿Estás seguro de eliminar los registros seleccionados?')) return
    setActionError('')
    try {
      await apiFetch('/api/spent/delete-multiple', {
        method: 'POST',
        body: JSON.stringify(selectedSpent),
      })
      setSelectedSpent([])
      setCurrentPage(1)
    } catch (err) {
      setActionError(err.message || 'Error eliminando registros')
    }
  }

  return (
    <div style={{ padding: '2rem' }}>
      <h2>Gastos Mensuales</h2>

      {displayError && (
        <CAlert color="danger" dismissible onClose={() => { setActionError(''); setError('') }} style={{ marginBottom: '1rem' }}>
          {displayError}
        </CAlert>
      )}

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem', maxWidth: '500px' }}>
        <CFormInput
          type="date"
          label="Fecha desde:"
          value={fechaDesde}
          onChange={(e) => setFechaDesde(e.target.value)}
        />
        <CFormInput
          type="date"
          label="Fecha hasta:"
          value={fechaHasta}
          onChange={(e) => setFechaHasta(e.target.value)}
        />
      </div>

      <div style={{ marginBottom: '1rem', display: 'flex', gap: '10px' }}>
        <CTooltip content="Crear Gasto" placement="top">
          <CButton
            onClick={() => navigate('/spent/create')}
            className="p-0 border-0 shadow-none"
            style={{
              background: 'none',
              outline: 'none',
              boxShadow: 'none'
            }}
          >
            <div className=" text-dark d-flex align-items-center justify-content-center fw-bold"
              style={{
                width: '45px',
                height: '45px',
                borderRadius: '100px',
                fontSize: '1.2rem',
                boxShadow: '0 10px 10pX rgba(0,0,0,0.1)',
                transition: 'transform 0.2s',
                backgroundColor: '#4f5b6d5f'
              }}
              onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
              onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
            >
              <CIcon icon={cilPlus} size="xl" />
            </div>
          </CButton>
        </CTooltip>
        {selectedSpent.length > 0 && (
          <CButton color="danger" variant="outline" onClick={handleDeleteSelected}>
            Eliminar seleccionados ({selectedSpent.length})
          </CButton>
        )}
      </div>

      <CTable hover responsive bordered>
        <CTableHead>
          <CTableRow>
            <CTableHeaderCell>
              <input type="checkbox" checked={allVisibleSelected} onChange={handleSelectAll} />
            </CTableHeaderCell>
            <CTableHeaderCell>Mes</CTableHeaderCell>
            <CTableHeaderCell>Ingresos</CTableHeaderCell>
            <CTableHeaderCell>Total Gastado</CTableHeaderCell>
            <CTableHeaderCell>Balance</CTableHeaderCell>
            <CTableHeaderCell>Comentario</CTableHeaderCell>
            <CTableHeaderCell>Detalles</CTableHeaderCell>
          </CTableRow>
        </CTableHead>
        <CTableBody>
          {spent.length > 0 ? (
            spent.map((s) => {
              const ingresos = Number(s.ingresos || 0)
              const total = Number(s.totalSpent || 0)
              const balance = ingresos - total
              return (
                <CTableRow key={s.id}>
                  <CTableDataCell>
                    <input type="checkbox" checked={selectedSpent.includes(s.id)} onChange={() => handleSelect(s.id)} />
                  </CTableDataCell>
                  <CTableDataCell style={{ textTransform: 'capitalize' }}>{formatMonth(s.mesAnio)}</CTableDataCell>
                  <CTableDataCell>{formatEuros(ingresos)}</CTableDataCell>
                  <CTableDataCell>{formatEuros(total)}</CTableDataCell>
                  <CTableDataCell style={{ color: balance >= 0 ? '#198754' : '#dc3545', fontWeight: 600 }}>
                    {formatEuros(balance)}
                  </CTableDataCell>
                  <CTableDataCell>{s.comentario || ''}</CTableDataCell>
                  <CTableDataCell>
                    <CButton color='dark' size="sm" disabled={selectedSpent.length >= 1} onClick={() => navigate('/spent/' + s.id)}>
                    Detalles
                  </CButton>
                  </CTableDataCell>
                </CTableRow>
              )
            })
          ) : (
            <CTableRow>
              <CTableDataCell colSpan={7} style={{ textAlign: 'center' }}>
                No se encontraron registros en este rango de fechas.
              </CTableDataCell>
            </CTableRow>
          )}
        </CTableBody>
      </CTable>

      <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
    </div>
  )
}

export default SpentList