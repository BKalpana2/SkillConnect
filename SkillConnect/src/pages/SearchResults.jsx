import { useEffect, useState } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import ProviderCard from '../components/ProviderCard'
import API_URL from '../services/api'

function SearchResults() {

  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  const service = searchParams.get('service') || ''
  const location = searchParams.get('location') || ''

  const [providers, setProviders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {

    const fetchProviders = async () => {

      try {
        setLoading(true)
        setError('')

        const response = await fetch(`${API_URL}/providers`)

        if (!response.ok) {
          throw new Error('Unable to fetch providers')
        }

        const data = await response.json()

        const categoryMapping = {
          electrical: 'electrician',
          plumbing: 'plumber',
          carpentry: 'carpenter',
          'home cleaning': 'cleaning'
        }

        const normalizedService = service.trim().toLowerCase()
        const normalizedLocation = location.trim().toLowerCase()

        const searchCategory =
          categoryMapping[normalizedService] || normalizedService

        const filteredProviders = data.filter((provider) => {

          const providerCategory = String(provider.category || '')
            .trim()
            .toLowerCase()

          const providerLocation = String(provider.location || '')
            .trim()
            .toLowerCase()

          const matchesService =
            searchCategory === '' ||
            providerCategory.includes(searchCategory) ||
            searchCategory.includes(providerCategory)

          const matchesLocation =
            normalizedLocation === '' ||
            providerLocation.includes(normalizedLocation)

          return matchesService && matchesLocation

        })

        setProviders(filteredProviders)

      } catch (err) {
        setError('Unable to load professionals. Please try again.')
      } finally {
        setLoading(false)
      }

    }

    fetchProviders()

  }, [service, location])

  const clearSearch = () => {
    navigate('/search')
  }

  return (

    <section className="py-5 bg-light">

      <div className="container">

        {/* Search Header */}

        <div className="bg-white rounded-4 shadow-sm p-4 p-md-5 mb-4">

          <span className="badge bg-primary-subtle text-primary mb-3">
            SKILLCONNECT SEARCH
          </span>

          <h2 className="fw-bold mb-2">
            Find Your Trusted Professionals
          </h2>

          <p className="text-secondary mb-4">
            Discover skilled professionals for your home services.
          </p>

          <div className="d-flex flex-wrap align-items-center gap-2">

            {service && (
              <span className="badge bg-primary-subtle text-primary p-2">
                <i className="bi bi-tools me-2"></i>
                {service}
              </span>
            )}

            {location && (
              <span className="badge bg-success-subtle text-success p-2">
                <i className="bi bi-geo-alt me-2"></i>
                {location}
              </span>
            )}

            {!service && !location && (
              <span className="text-secondary">
                Showing all available professionals
              </span>
            )}

            <button
              className="btn btn-outline-secondary btn-sm ms-auto"
              onClick={clearSearch}
            >
              <i className="bi bi-arrow-counterclockwise me-2"></i>
              Clear Search
            </button>

          </div>

        </div>

        {/* Loading */}

        {loading && (
          <div className="text-center py-5">
            <div className="spinner-border text-primary"></div>
            <p className="mt-3 text-secondary">
              Finding professionals...
            </p>
          </div>
        )}

        {/* Error */}

        {error && (
          <div className="alert alert-danger">
            {error}
          </div>
        )}

        {/* Results */}

        {!loading && !error && providers.length > 0 && (

          <>

            <div className="d-flex justify-content-between align-items-center mb-4">

              <div>
                <h5 className="fw-bold mb-1">
                  Professionals Found
                </h5>

                <p className="text-secondary small mb-0">
                  {providers.length} trusted professionals available
                </p>
              </div>

              <span className="badge bg-primary rounded-pill p-2">
                {providers.length} Results
              </span>

            </div>

            <div className="row">
              {providers.map((provider) => (
                <ProviderCard
                  key={provider.id}
                  provider={provider}
                />
              ))}
            </div>

          </>

        )}

        {/* No Results */}

        {!loading && !error && providers.length === 0 && (

          <div className="bg-white rounded-4 shadow-sm text-center py-5 px-3">

            <i
              className="bi bi-search text-secondary"
              style={{ fontSize: '55px' }}
            ></i>

            <h4 className="fw-bold mt-3">
              No Professionals Found
            </h4>

            <p className="text-secondary">
              We couldn't find professionals matching your search.
              Try another service or location.
            </p>

            <button
              className="btn btn-primary mt-2"
              onClick={clearSearch}
            >
              View All Professionals
            </button>

          </div>

        )}

      </div>

    </section>

  )
}

export default SearchResults
