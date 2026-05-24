import React from 'react'
import CIcon from '@coreui/icons-react'
import { cilSpeedometer, cilUser, cilHouse } from '@coreui/icons'
import { CNavItem, CNavTitle } from '@coreui/react'

const _nav = [
  {
    component: CNavItem,
    name: 'Informe de gastos',
    to: '/dashboard',
    icon: <CIcon icon={cilSpeedometer} customClassName="nav-icon" />,
    badge: { color: 'info' },
  },

  {
    component: CNavItem,
    name: 'Detalle Mensual',
    to: '/spent',
    icon: <CIcon icon={cilHouse} customClassName="nav-icon" />,
  },

  {
    component: CNavTitle,
    name: 'Cuenta y Seguridad',
  },

  {
    component: CNavItem,
    name: 'Cuenta',
    to: '/account',
    icon: <CIcon icon={cilUser} customClassName="nav-icon" />,
  },
]

export default _nav
