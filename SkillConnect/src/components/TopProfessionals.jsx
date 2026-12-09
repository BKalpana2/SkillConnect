
import { useEffect, useState } from 'react'
import ProviderCard from './ProviderCard'

function TopProfessionals() {

  const [providers, setProviders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Search and filter states
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')

  // Fetch professionals from JSON Server
  useEffect(() => {

    fetch('http://localhost:3000/providers')
      .then(response => {
        if (!response.ok) {
          throw new Error('Failed to fetch professionals')
        }
        return response.json()
      })
      .then(data => {
        console.log('Providers fetched:', data)
        setProviders(data)
        setLoading(false)
      })
      .catch(error => {
        console.log(error)
        setError('Unable to load professionals. Please try again.')
        setLoading(false)
      })

  }, [])

  // Search and filter logic
  const filteredProviders = providers.filter(provider => {

    const searchText = search.toLowerCase().trim()

    const name = String(provider.name || '').toLowerCase()
    const service = String(provider.category || '').toLowerCase()
    const location = String(provider.location || '').toLowerCase()

    // Search by name, service and location
    const searchMatch =
      name.includes(searchText) ||
      service.includes(searchText) ||
      location.includes(searchText)

    // Filter by selected category
    const categoryMatch =
      category === 'All' ||
      provider.category === category

    return searchMatch && categoryMatch

  })

  // Clear search and filters
  const clearFilters = () => {
    setSearch('')
    setCategory('All')
  }

  return (

    <section className="py-5">

      <div className="container">

        {/* Heading */}
        <div className="text-center mb-4">

          <span className="text-primary fw-bold">
            OUR EXPERTS
          </span>

          <h2 className="fw-bold mt-2">
            Find Your Trusted Professional
          </h2>

          <p className="text-secondary">
            Search and discover skilled professionals near you.
          </p>

        </div>


        {/* Search and Filter */}
        <div className="row g-3 mb-5">

          {/* Search Bar */}
          <div className="col-md-8">

            <div className="input-group input-group-lg shadow-sm">

              <span className="input-group-text bg-white border-end-0">
                <i className="bi bi-search text-primary"></i>
              </span>

              <input
                type="text"
                className="form-control border-start-0"
                placeholder="Search by name, service or location..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />

            </div>

          </div>


          {/* Category Filter */}
          <div className="col-md-4">

            <select
              className="form-select form-select-lg shadow-sm"
              value={category}
              onChange={e => setCategory(e.target.value)}
            >

              <option value="All">All Services</option>
              <option value="Electrician">Electrician</option>
              <option value="Plumber">Plumber</option>
              <option value="Carpenter">Carpenter</option>
              <option value="AC Technician">AC Technician</option>
              <option value="Cleaning">Cleaning</option>
              <option value="Painting">Painting</option>
              <option value="Gardening">Gardening</option>

            </select>

          </div>

        </div>


        {/* Results Heading */}
        <div className="d-flex justify-content-between align-items-center mb-4">

          <h4 className="fw-bold mb-0">
            Available Professionals
          </h4>

          <span className="badge bg-primary rounded-pill px-3 py-2">
            {filteredProviders.length} Found
          </span>

        </div>


        {/* Loading */}
        {loading && (

          <div className="text-center py-5">

            <div className="spinner-border text-primary"></div>

            <p className="mt-3">
              Loading professionals...
            </p>

          </div>

        )}


        {/* Error */}
        {error && (

          <div className="alert alert-danger">
            {error}
          </div>

        )}


        {/* Professionals */}
        {!loading && !error && (

          <div className="row g-4">

            {filteredProviders.length > 0 ? (

              filteredProviders.map(provider => (

                <ProviderCard
                  key={provider.id}
                  provider={provider}
                />

              ))

            ) : (

              <div className="col-12 text-center py-5">

                <i className="bi bi-search display-3 text-secondary"></i>

                <h4 className="fw-bold mt-3">
                  No Professionals Found
                </h4>

                <p className="text-secondary">
                  Try another name, location or service category.
                </p>

                <button
                  className="btn btn-primary"
                  onClick={clearFilters}
                >
                  <i className="bi bi-arrow-counterclockwise me-2"></i>
                  Clear Filters
                </button>

              </div>

            )}

          </div>

        )}

      </div>

    </section>

  )

}

export default TopProfessionals
