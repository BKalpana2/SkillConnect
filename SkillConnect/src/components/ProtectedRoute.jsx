// import { Navigate } from 'react-router-dom'

// function ProtectedRoute({ children }) {

//   const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true'

//   if (!isLoggedIn) {
//     return <Navigate to="/login" replace />
//   }

//   return children
// }

// export default ProtectedRoute

import { Navigate } from 'react-router-dom'

function ProtectedRoute({ children }) {

  const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true'

  console.log('ProtectedRoute executed')
  console.log('Login Status:', isLoggedIn)

  if (!isLoggedIn) {
    console.log('Redirecting to Login...')
    return <Navigate to="/login" replace />
  }

  return children
}

export default ProtectedRoute