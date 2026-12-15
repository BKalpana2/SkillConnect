import { useEffect, useState } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'

import Navbar from './components/Navbar'
import ProviderNavbar from './components/ProviderNavbar'

import Home from './pages/Home'
import ServiceCategories from './components/ServiceCategories'
import HowItWorks from './components/HowItWorks'
import WhyChooseUs from './components/WhyChooseUs'
import Footer from './components/Footer'

import AddProfessional from './pages/AddProfessional'
import ProviderDetails from './pages/ProviderDetails'
import BookingChoice from './pages/BookingChoice'
import Booking from './pages/Booking'
import MyBookings from './pages/MyBookings'
import EditProfessional from './pages/EditProfessional'
import Dashboard from './pages/Dashboard'
import Register from './pages/Register'
import Login from './pages/Login'

import ProtectedRoute from './components/ProtectedRoute'
import GuestRoute from './components/GuestRoute'
import About from './pages/About'
import Contact from './pages/Contact'
import SearchResults from './pages/SearchResults'
import ProviderDashboard from './pages/ProviderDashboard'
import VoiceBooking from './pages/VoiceBooking'

function AppNavbar() {
  const location = useLocation()

  const [loggedInUser, setLoggedInUser] = useState(
    JSON.parse(localStorage.getItem('loggedInUser') || 'null')
  )

  useEffect(() => {
    const updateUser = () => {
      setLoggedInUser(
        JSON.parse(localStorage.getItem('loggedInUser') || 'null')
      )
    }

    updateUser()

    window.addEventListener('storage', updateUser)
    window.addEventListener('loginStatusChanged', updateUser)

    return () => {
      window.removeEventListener('storage', updateUser)
      window.removeEventListener('loginStatusChanged', updateUser)
    }
  }, [location.pathname])

  return loggedInUser?.role === 'provider'
    ? <ProviderNavbar />
    : <Navbar />
}


function App() {
  return (
    <>
      <AppNavbar />

      <Routes>

        {/* Public Routes */}

        <Route
          path="/"
          element={
            <>
              <Home />
              <ServiceCategories />
              <HowItWorks />
              <WhyChooseUs />
            </>
          }
        />

        <Route
          path="/services"
          element={<ServiceCategories />}
        />

        <Route
          path="/search"
          element={<SearchResults />}
        />

        <Route
          path="/about"
          element={<About />}
        />

        <Route
          path="/contact"
          element={<Contact />}
        />

        <Route
          path="/provider/:id"
          element={<ProviderDetails />}
        />


        {/* Guest Routes */}

        <Route
          path="/login"
          element={
            <GuestRoute>
              <Login />
            </GuestRoute>
          }
        />

        <Route
          path="/register"
          element={
            <GuestRoute>
              <Register />
            </GuestRoute>
          }
        />


        {/* Protected Routes */}

        <Route
          path="/add-professional"
          element={
            <ProtectedRoute>
              <AddProfessional />
            </ProtectedRoute>
          }
        />

        {/* Booking Method Selection */}

        <Route
          path="/book/:id"
          element={
            <ProtectedRoute>
              <BookingChoice />
            </ProtectedRoute>
          }
        />

        {/* Text Booking */}

        <Route
          path="/text-book/:id"
          element={
            <ProtectedRoute>
              <Booking />
            </ProtectedRoute>
          }
        />

        <Route
          path="/bookings"
          element={
            <ProtectedRoute>
              <MyBookings />
            </ProtectedRoute>
          }
        />

        <Route
          path="/edit-professional/:id"
          element={
            <ProtectedRoute>
              <EditProfessional />
            </ProtectedRoute>
          }
        />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/provider-dashboard"
          element={
            <ProtectedRoute>
              <ProviderDashboard />
            </ProtectedRoute>
          }
        />

        <Route
  path="/voice-book/:id"
  element={
    <ProtectedRoute>
      <VoiceBooking />
    </ProtectedRoute>
  }
/>
<Route
  path="/text-book/:id"
  element={
    <ProtectedRoute>
      <Booking />
    </ProtectedRoute>
  }
/>


<Route
  path="/voice-book/:id"
  element={
    <ProtectedRoute>
      <VoiceBooking />
    </ProtectedRoute>
  }
/>
      </Routes>

      <Footer />
    </>
  )
}

export default App