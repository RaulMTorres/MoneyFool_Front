import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { CCard, CCardBody, CCardHeader, CRow, CCol, CSpinner, CButton } from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilDollar, cilArrowTop, cilArrowBottom, cilChartLine } from '@coreui/icons'
import { CChartDoughnut, CChartBar, CChartLine } from '@coreui/react-chartjs'
import { apiFetch } from '../../services/api'

const COLORS = {
  green: '#6eb091',
  red: '#C25E65',
  blue: '#346191',
  pie: [
    '#214066',
    '#39634F',
    '#A07335',
    '#823F46',
    '#5C507E',
    '#4E6E81',
    '#6BA5C2',
  ],
}

const fmt = (n) =>
  typeof n === 'number'
    ? n.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : '—'

const fmtInt = (n) => (typeof n === 'number' ? n.toLocaleString('es-ES') : '—')

const toYmKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`

const defaultRange = () => {
  const now = new Date()
  const sixAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1)
  return { from: toYmKey(sixAgo), to: toYmKey(now) }
}

const EmptyChart = ({ message = 'Sin datos disponibles' }) => (
  <div
    className="text-body-secondary"
    style={{
      height: 220,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '0.9rem',
    }}
  >
    {message}
  </div>
)

const SummaryCard = ({ title, value, icon, subtitle, accent }) => (
  <CCol xs={12} sm={6} lg={3} className="mb-4">
    <CCard className="shadow-sm border-0 h-100" style={{ borderRadius: '12px' }}>
      <CCardBody className="d-flex align-items-center gap-3 p-3">
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: 10,
            background: 'var(--cui-tertiary-bg)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginRight: 15,
            flexShrink: 0,
          }}
        >
          <CIcon icon={icon} style={{ width: 24, height: 24, color: accent || 'var(--cui-body-color)' }} />
        </div>
        <div className="text-truncate">
          <div className="text-body-secondary text-uppercase fw-semibold" style={{ fontSize: '10px', letterSpacing: '0.5px' }}>{title}</div>
          <div className="fw-bold fs-4" style={{ color: accent || 'var(--cui-body-color)' }}>{value}</div>
          <div className="text-body-secondary" style={{ fontSize: '11px' }}>{subtitle}</div>
        </div>
      </CCardBody>
    </CCard>
  </CCol>
)

const SpentDashboard = () => {
  const storedTheme = useSelector((state) => state.theme)
  const isDark = storedTheme === 'dark'
  const chartTextColor = isDark ? 'rgba(255,255,255,0.85)' : '#1f2937'
  const chartGridColor = isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.08)'

  const [range, setRange] = useState(defaultRange)

  const [data, setData] = useState({
    summary: null,
    monthly: [],
    byCategory: [],
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    setLoading(true)
    setError(false)

    const qs = `?from=${range.from || ''}&to=${range.to || ''}`
    const endpoints = [
      '/api/spent/dashboard/summary' + qs,
      '/api/spent/dashboard/monthly' + qs,
      '/api/spent/dashboard/by-category' + qs,
    ]

    Promise.all(
      endpoints.map((ep) =>
        apiFetch(ep).catch((err) => {
          console.error('Error fetching ' + ep + ':', err)
          return null
        })
      )
    ).then(([summary, monthly, byCategory]) => {
      if (!summary) setError(true)
      setData({
        summary,
        monthly: monthly || [],
        byCategory: byCategory || [],
      })
      setLoading(false)
    })
  }, [range.from, range.to])

  const filters = (
    <CCard className="shadow-sm border-0 rounded-3 mb-4">
      <CCardBody className="d-flex flex-wrap align-items-end gap-3 p-3">
        <div>
          <div className="text-body-secondary text-uppercase fw-semibold mb-1" style={{ fontSize: '10px', letterSpacing: '0.5px' }}>
            Desde
          </div>
          <input
            type="month"
            value={range.from}
            max={range.to}
            onChange={(e) => setRange((r) => ({ ...r, from: e.target.value }))}
            className="form-control form-control-sm"
            style={{ width: 170 }}
          />
        </div>
        <div>
          <div className="text-body-secondary text-uppercase fw-semibold mb-1" style={{ fontSize: '10px', letterSpacing: '0.5px' }}>
            Hasta
          </div>
          <input
            type="month"
            value={range.to}
            min={range.from}
            onChange={(e) => setRange((r) => ({ ...r, to: e.target.value }))}
            className="form-control form-control-sm"
            style={{ width: 170 }}
          />
        </div>
        
        <div>
          <CButton 
            color="info" 
            variant="outline" 
            size="sm"
            onClick={() => setRange({ from: '', to: '' })}
            disabled={!range.from && !range.to}
          >
            Ver Todo
          </CButton>
        </div>
      </CCardBody>
    </CCard>
  )

  if (loading)
    return (
      <div style={{ background: 'var(--cui-body-bg)', minHeight: '100vh', padding: '20px' }}>
        <h4 className="mb-3 fw-bold text-body">Dashboard de Gastos</h4>
        {filters}
        <div className="d-flex align-items-center justify-content-center" style={{ minHeight: 300 }}>
          <CSpinner color="primary" />
          <span className="ms-3 text-body-secondary">Cargando dashboard...</span>
        </div>
      </div>
    )

  if (error || !data.summary)
    return (
      <div style={{ background: 'var(--cui-body-bg)', minHeight: '100vh', padding: '20px' }}>
        <h4 className="mb-3 fw-bold text-body">Dashboard de Gastos</h4>
        {filters}
        <div className="d-flex align-items-center justify-content-center" style={{ minHeight: 300 }}>
          <span className="text-danger">No se pudo cargar el dashboard de gastos.</span>
        </div>
      </div>
    )

  const { summary, monthly, byCategory } = data

  const byCategoryFiltered = byCategory.filter((c) => Number(c.amount) > 0)

  const hasMonthly = monthly.length > 0
  const monthLabels = monthly.map((m) => m.monthLabel)
  const monthlyIngresos = monthly.map((m) => Number(m.ingresos || 0))
  const monthlyGastos = monthly.map((m) => Number(m.totalSpent || 0))
  const monthlyBalance = monthly.map((m) => Number(m.balance || 0))
  const monthlyCumulative = monthly.map((m) => Number(m.cumulativeBalance || 0))

  const balance = Number(summary.currentMonthBalance || 0)
  const balanceColor = balance >= 0 ? '#198754' : '#dc3545'

  const ahorroAcumulado = hasMonthly
    ? Number(monthly[monthly.length - 1].cumulativeBalance || 0)
    : 0
  const ahorroAcumuladoColor = ahorroAcumulado >= 0 ? '#198754' : '#dc3545'

  const cumulativeLineColor = ahorroAcumulado >= 0 ? COLORS.green : COLORS.red
  const cumulativeFillColor = ahorroAcumulado >= 0
    ? 'rgba(0, 255, 242, 0.25)'
    : 'rgba(194, 94, 101, 0.25)'

  const commonScaleOptions = {
    grid: { color: chartGridColor },
    ticks: { color: chartTextColor },
    border: { color: chartGridColor },
  }

  return (
    <div style={{ background: 'var(--cui-body-bg)', minHeight: '100vh', padding: '20px' }}>
      <h4 className="mb-3 fw-bold text-body">Dashboard de Gastos</h4>
      <p className="text-body-secondary mb-3" style={{ fontSize: '0.9rem' }}>
        Rango: <strong>{!range.from && !range.to ? 'Histórico completo' : summary.currentMonth}</strong> · {summary.totalRecords} registros en el periodo
      </p>

      {filters}

      <CRow className="mb-2">
        <SummaryCard
          title="Ingresos del Periodo"
          value={'€ ' + fmt(Number(summary.currentMonthIngresos || 0))}
          subtitle="Suma del rango"
          icon={cilArrowTop}
          accent="#198754"
        />
        <SummaryCard
          title="Total Gastado"
          value={'€ ' + fmt(Number(summary.currentMonthTotalSpent || 0))}
          subtitle="Suma del rango"
          icon={cilArrowBottom}
          accent="#dc3545"
        />
        <SummaryCard
          title="Balance del Periodo"
          value={'€ ' + fmt(balance)}
          subtitle={balance >= 0 ? 'Has ahorrado' : 'Has gastado de más'}
          icon={cilDollar}
          accent={balanceColor}
        />
        <SummaryCard
          title="Ahorro Acumulado"
          value={'€ ' + fmt(ahorroAcumulado)}
          subtitle="Histórico hasta fin de rango"
          icon={cilChartLine}
          accent={ahorroAcumuladoColor}
        />
      </CRow>

      <CRow>
        <CCol xs={12} md={8} className="mb-4">
          <CCard className="shadow-sm border-0 rounded-3 h-100">
            <CCardHeader className="border-0 fw-bold py-3 fs-5 text-body bg-transparent">
              Ingresos vs Gastos
            </CCardHeader>
            <CCardBody>
              {!hasMonthly ? <EmptyChart /> : (
                <CChartLine
                  key={storedTheme}
                  data={{
                    labels: monthLabels,
                    datasets: [
                      {
                        label: 'Ingresos',
                        data: monthlyIngresos,
                        backgroundColor: 'rgba(110, 176, 145, 0.3)',
                        borderColor: COLORS.green,
                        fill: true,
                        tension: 0.4,
                        pointRadius: 3,
                        borderWidth: 2,
                      },
                      {
                        label: 'Gastos',
                        data: monthlyGastos,
                        backgroundColor: 'rgba(194, 94, 101, 0.3)',
                        borderColor: COLORS.red,
                        fill: true,
                        tension: 0.4,
                        pointRadius: 3,
                        borderWidth: 2,
                      },
                    ],
                  }}
                  options={{
                    responsive: true,
                    interaction: { mode: 'index', intersect: false },
                    plugins: {
                      legend: {
                        position: 'top',
                        labels: { usePointStyle: true, padding: 16, color: chartTextColor },
                      },
                      tooltip: {
                        callbacks: {
                          label: (ctx) => ' ' + ctx.dataset.label + ': € ' + fmt(ctx.parsed.y),
                        },
                      },
                    },
                    scales: {
                      y: {
                        beginAtZero: true,
                        ...commonScaleOptions,
                        ticks: { ...commonScaleOptions.ticks, callback: (v) => '€ ' + fmtInt(v) },
                      },
                      x: { ...commonScaleOptions, grid: { display: false } },
                    },
                  }}
                />
              )}
            </CCardBody>
          </CCard>
        </CCol>

        <CCol xs={12} md={4} className="mb-4">
          <CCard className="shadow-sm border-0 rounded-3 h-100">
            <CCardHeader className="border-0 fw-bold py-3 fs-5 text-body bg-transparent">
              Distribución de Gastos
            </CCardHeader>
            <CCardBody>
              {byCategoryFiltered.length === 0 ? <EmptyChart /> : (
                <CChartDoughnut
                  key={storedTheme}
                  data={{
                    labels: byCategoryFiltered.map((c) => c.category),
                    datasets: [{
                      data: byCategoryFiltered.map((c) => Number(c.amount)),
                      backgroundColor: COLORS.pie,
                      borderWidth: 3,
                      borderColor: isDark ? 'rgba(255,255,255,0.05)' : '#ffffff',
                    }],
                  }}
                  options={{
                    cutout: '40%',
                    plugins: {
                      legend: {
                        position: 'bottom',
                        labels: { usePointStyle: true, padding: 12, font: { size: 11 }, color: chartTextColor },
                      },
                      tooltip: {
                        callbacks: {
                          label: (ctx) => ' ' + ctx.label + ': € ' + fmt(ctx.parsed),
                        },
                      },
                    },
                  }}
                />
              )}
            </CCardBody>
          </CCard>
        </CCol>

        <CCol xs={12} md={6} className="mb-4">
          <CCard className="shadow-sm border-0 rounded-3 h-100">
            <CCardHeader className="border-0 fw-bold py-3 fs-5 text-body bg-transparent">
              Ahorro Mensual
            </CCardHeader>
            <CCardBody>
              {!hasMonthly ? <EmptyChart /> : (
                <CChartBar
                  key={storedTheme}
                  data={{
                    labels: monthLabels,
                    datasets: [{
                      label: 'Balance',
                      data: monthlyBalance,
                      backgroundColor: monthlyBalance.map((v) => v >= 0 ? COLORS.green : COLORS.red),
                      borderRadius: 6,
                      barThickness: 20,
                    }],
                  }}
                  options={{
                    plugins: {
                      legend: { display: false },
                      tooltip: {
                        callbacks: {
                          label: (ctx) => ' Balance: € ' + fmt(ctx.parsed.y),
                        },
                      },
                    },
                    scales: {
                      x: { ...commonScaleOptions, grid: { display: false } },
                      y: {
                        ...commonScaleOptions,
                        ticks: { ...commonScaleOptions.ticks, callback: (v) => '€ ' + fmtInt(v) },
                      },
                    },
                  }}
                />
              )}
            </CCardBody>
          </CCard>
        </CCol>

        <CCol xs={12} md={6} className="mb-4">
          <CCard className="shadow-sm border-0 rounded-3 h-100">
            <CCardHeader className="border-0 fw-bold py-3 fs-5 text-body bg-transparent">
              Ahorro Acumulado
            </CCardHeader>
            <CCardBody>
              {!hasMonthly ? <EmptyChart /> : (
                <CChartLine
                  key={storedTheme}
                  data={{
                    labels: monthLabels,
                    datasets: [{
                      label: 'Ahorro acumulado',
                      data: monthlyCumulative,
                      backgroundColor: cumulativeFillColor,
                      borderColor: cumulativeLineColor,
                      fill: true,
                      tension: 0.35,
                      pointRadius: 3,
                      borderWidth: 2,
                    }],
                  }}
                  options={{
                    responsive: true,
                    interaction: { mode: 'index', intersect: false },
                    plugins: {
                      legend: { display: false },
                      tooltip: {
                        callbacks: {
                          label: (ctx) => ' Ahorro: € ' + fmt(ctx.parsed.y),
                        },
                      },
                    },
                    scales: {
                      x: { ...commonScaleOptions, grid: { display: false } },
                      y: {
                        ...commonScaleOptions,
                        ticks: { ...commonScaleOptions.ticks, callback: (v) => '€ ' + fmtInt(v) },
                      },
                    },
                  }}
                />
              )}
            </CCardBody>
          </CCard>
        </CCol>
      </CRow>
    </div>
  )
}

export default SpentDashboard