
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

function Home() {

  const navigate = useNavigate()

  const [service, setService] = useState('')
  const [location, setLocation] = useState('')

  const handleSearch = (e) => {
    e.preventDefault()

    navigate(
      `/search?service=${encodeURIComponent(service)}&location=${encodeURIComponent(location)}`
    )
  }

  const handlePopularSearch = (value) => {
    setService(value)

    navigate(`/search?service=${encodeURIComponent(value)}&location=`)
  }

  return (
    <section className="bg-light py-5">
      <div className="container py-5">

        <div className="row align-items-center">

          {/* Left Content */}

          <div className="col-lg-7">

            <span className="badge bg-primary-subtle text-primary px-3 py-2 mb-3">
              Your Trusted Home Service Partner
            </span>

            <h1 className="display-4 fw-bold mb-4">
              Find Trusted Professionals for Every
              <span className="text-primary"> Home Need.</span>
            </h1>

            <p className="text-secondary fs-5 mb-4">
              From electrical repairs to home cleaning, connect with
              skilled professionals who make your life easier.
            </p>

            {/* Search Box */}

            <form
              onSubmit={handleSearch}
              className="bg-white shadow rounded-3 p-3"
            >

              <div className="row g-2">

                <div className="col-md-5">

                  <div className="input-group">

                    <span className="input-group-text bg-white">
                      <i className="bi bi-search"></i>
                    </span>

                    <input
                      type="text"
                      className="form-control"
                      placeholder="What service do you need?"
                      value={service}
                      onChange={(e) => setService(e.target.value)}
                    />

                  </div>

                </div>

                <div className="col-md-4">

                  <div className="input-group">

                    <span className="input-group-text bg-white">
                      <i className="bi bi-geo-alt"></i>
                    </span>

                    <input
                      type="text"
                      className="form-control"
                      placeholder="Enter your location"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                    />

                  </div>

                </div>

                <div className="col-md-3">

                  <button
                    type="submit"
                    className="btn btn-primary w-100"
                  >
                    Search
                  </button>

                </div>

              </div>

            </form>

            {/* Popular Searches */}

            <div className="mt-4">

              <span className="fw-semibold me-2">
                Popular:
              </span>

              {['Electrician', 'Plumber', 'Cleaning', 'AC Repair'].map(
                (item) => (

                  <button
                    key={item}
                    type="button"
                    className="badge bg-white text-dark border me-2 p-2"
                    onClick={() => handlePopularSearch(item)}
                  >
                    {item}
                  </button>

                )
              )}

            </div>

          </div>

          {/* Right Content */}

          <div className="col-lg-5 text-center mt-5 mt-lg-0">

            <div className="bg-white rounded-4 shadow p-5">

              <i
                className="bi bi-house-gear text-primary"
                style={{ fontSize: '100px' }}
              ></i>

              <h3 className="fw-bold mt-4">
                Home Services Made Easy
              </h3>

              <p className="text-secondary mb-0">
                Skilled people. Reliable services. Happy homes.
              </p>

            </div>

          </div>

        </div>

      </div>
    </section>
  )
}

export default Home
