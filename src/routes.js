import React from 'react'

// Dashboard
const Dashboard = React.lazy(() => import('./views/dashboard/SpentDashboard'))

// Spent
const Spent = React.lazy(() => import('./views/spent/Spent'))
const SpentCreate = React.lazy(() => import('./views/spent/SpentCreate'))
const SpentDetail = React.lazy(() => import('./views/spent/SpentDetail'))
const SpentTecnicalDetailsForm = React.lazy(() => import('./views/spent/SpentTecnicalDetailsForm'))

// Account
const MyAccount = React.lazy(() => import('./views/account/MyAccount'))
const EditUserForm = React.lazy(() => import('./views/account/EditUserForm'))
const ChangePasswordForm = React.lazy(() => import('./views/account/ChangePasswordForm'))

const routes = [
  { path: '/', exact: true, name: 'Home' }, 
  { path: '/dashboard', name: 'Informe de gastos', element: Dashboard },

  // Spent
  { path: '/spent', name: 'Movimientos', element: Spent },
  { path: '/spent/create', name: 'SpentCreate', element: SpentCreate },
  { path: '/spent/:id', name: 'SpentDetail', element: SpentDetail },
  { path: '/spent/:id/details/edit', name: 'SpentTecnicalDetailsForm', element: SpentTecnicalDetailsForm },

  // Account
  { path: '/account', name: 'MyAccount', element: MyAccount },
  { path: '/account/edit', name: 'EditUserForm', element: EditUserForm },
  { path: '/account/password', name: 'ChangePasswordForm', element: ChangePasswordForm },
]

export default routes
