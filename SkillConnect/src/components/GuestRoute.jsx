import { Navigate } from 'react-router-dom'

function GuestRoute({ children }) {

  const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true'

  console.log('GuestRoute Executed')
  console.log('Login Status:', isLoggedIn)

  if (isLoggedIn) {
    console.log('Redirecting to Dashboard')

    return <Navigate to="/dashboard" replace />
  }

  return children
}

export default GuestRoute