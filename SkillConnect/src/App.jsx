import { Routes, Route } from 'react-router-dom'

import Navbar from './components/Navbar'
import Home from './pages/Home'
import ServiceCategories from './components/ServiceCategories'
import TopProfessionals from './components/TopProfessionals'
import HowItWorks from './components/HowItWorks'
import WhyChooseUs from './components/WhyChooseUs'
import Footer from './components/Footer'

import AddProfessional from './pages/AddProfessional'
import ProviderDetails from './pages/ProviderDetails'
import Booking from './pages/Booking'
import MyBookings from './pages/MyBookings'
import EditProfessional from './pages/EditProfessional'
import Dashboard from './pages/Dashboard'
import Register from './pages/Register'
import Login from './pages/Login'

import ProtectedRoute from './components/ProtectedRoute'
import GuestRoute from './components/GuestRoute'

function App() {

  return (
    <>
      <Navbar />

      <Routes>

        {/* Public Routes */}

        <Route
          path="/"
          element={
            <>
              <Home />
              <ServiceCategories />
              <TopProfessionals />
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
          path="/about"
          element={<h1>About SkillConnect</h1>}
        />

        <Route
          path="/contact"
          element={<h1>Contact Us</h1>}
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

        <Route
          path="/book/:id"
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

      </Routes>

      <Footer />
    </>
  )
}

export default App