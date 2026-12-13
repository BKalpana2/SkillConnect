import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import heroImage from '../assets/skillconnect-hero.png'

function Home() {
  const navigate = useNavigate()

  const [service, setService] = useState('')
  const [location, setLocation] = useState('')

  const search = (serviceValue = service, locationValue = location) => {
    navigate(
      `/search?service=${encodeURIComponent(serviceValue)}&location=${encodeURIComponent(locationValue)}`
    )
  }

  const handleSearch = (event) => {
    event.preventDefault()
    search()
  }

  const popularServices = [
    'Electrician',
    'Plumber',
    'Cleaning',
    'AC Repair'
  ]

  return (
    <section className="sc-home">
      <style>{`
        .sc-home {
          position: relative;
          min-height: 520px;
          display: flex;
          align-items: center;
          overflow: hidden;
          isolation: isolate;
          background: linear-gradient(110deg, #f8fbff, #eaf3ff);
        }

        .sc-home .hero-bg {
          position: absolute;
          top: 0;
          right: 0;
          width: 68%;
          height: 100%;
          object-fit: contain;
          object-position: right center;
          z-index: -2;
        }

        .sc-home::before {
          content: '';
          position: absolute;
          inset: 0;
          z-index: -1;
          background: linear-gradient(
            90deg,
            #f8fbff 0%,
            #f8fbff 30%,
            rgba(248,251,255,.97) 39%,
            rgba(248,251,255,.78) 47%,
            rgba(248,251,255,.15) 62%,
            transparent 75%
          );
        }

        .sc-home .hero-content {
          position: relative;
          width: 100%;
          padding: 20px 0;
        }

        .sc-home .hero-copy {
          max-width: 640px;
        }

        .sc-home .hero-badge {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          padding: 9px 16px;
          border-radius: 30px;
          background: #e4efff;
          border: 1px solid #c6dbff;
          color: #0756d8;
          font-size: 13px;
          font-weight: 800;
          margin-bottom: 20px;
        }

        .sc-home .hero-title {
          color: #10234b;
          font-size: clamp(2.2rem, 3.5vw, 3.4rem);
          font-weight: 650;
          line-height: 1.12;
          letter-spacing: -1.5px;
          margin: 0 0 15px;
        }

        .sc-home .hero-title span {
          color: #1765e9;
        }

        .sc-home .hero-description {
          max-width: 590px;
          color: #526486;
          font-size: 15px;
          line-height: 1.7;
          margin-bottom: 20px;
        }

        .sc-home .search-panel {
          max-width: 680px;
          padding: 8px;
          background: #fff;
          border: 1px solid #e0eaff;
          border-radius: 17px;
          box-shadow: 0 12px 30px rgba(31,67,132,.13);
        }

        .sc-home .input-group {
          min-height: 45px;
        }

        .sc-home .input-group-text {
          border: 0;
          background: transparent;
          color: #1765e9;
          font-size: 18px;
        }

        .sc-home .form-control {
          min-height: 45px;
          border: 0;
          background: transparent;
          box-shadow: none;
          font-size: 13px;
        }

        .sc-home .search-btn {
          min-height: 45px;
          border: 0;
          border-radius: 11px;
          background: #1260e8;
          font-weight: 750;
        }

        .sc-home .search-btn:hover {
          background: #084dbf;
        }

        .sc-home .voice-row {
          margin-top: 13px;
        }

        .sc-home .voice-btn {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          padding: 10px 19px;
          border: 1px solid #c5d9ff;
          border-radius: 30px;
          background: #e5efff;
          color: #145bd5;
          font-weight: 750;
          transition: .2s;
        }

        .sc-home .voice-btn:hover {
          background: #1765e9;
          color: white;
        }

        .sc-home .popular {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 8px;
          margin-top: 15px;
        }

        .sc-home .popular strong {
          color: #18335f;
          font-size: 13px;
        }

        .sc-home .popular button {
          padding: 7px 13px;
          border: 1px solid #d1e0fa;
          border-radius: 25px;
          background: white;
          color: #344c75;
          font-size: 12px;
          font-weight: 650;
          transition: .2s;
        }

        .sc-home .popular button:hover {
          background: #1765e9;
          color: white;
          border-color: #1765e9;
        }

        .sc-home .explore-btn {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          margin-top: 18px;
          padding: 12px 22px;
          border: none;
          border-radius: 35px;
          background: linear-gradient(100deg,#0756df,#3685ff);
          color: white;
          font-weight: 750;
          box-shadow: 0 9px 22px rgba(23,101,233,.22);
          transition: .2s;
        }

        .sc-home .explore-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 12px 24px rgba(23,101,233,.3);
        }

        @media(max-width:991px) {
          .sc-home {
            min-height: auto;
          }

          .sc-home .hero-bg {
            width: 100%;
            height: 100%;
            opacity: .18;
            object-fit: cover;
            object-position: center;
          }

          .sc-home::before {
            background: rgba(248,251,255,.78);
          }

          .sc-home .hero-copy {
            max-width: 750px;
          }
        }

        @media(max-width:575px) {
          .sc-home .hero-content {
            padding: 20px 0;
          }

          .sc-home .hero-title {
            font-size: 2.1rem;
            line-height: 1.12;
            letter-spacing: -1px;
          }

          .sc-home .hero-description {
            font-size: 14px;
          }

          .sc-home .search-panel {
            padding: 10px;
          }

          .sc-home .explore-btn {
            width: 100%;
            justify-content: center;
          }
        }
      `}</style>

      <img
        src={heroImage}
        alt="SkillConnect home services and professionals"
        className="hero-bg"
      />

      <div className="container hero-content">
        <div className="row">
          <div className="col-lg-7">
            <div className="hero-copy">

              <h1 className="hero-title">
                Your Home, <span>Our Care.</span>
                <br />
                Trusted Experts for<br /> Every Need.
              </h1>

              <p className="hero-description">
                From electrical repairs and plumbing to cleaning and painting,
                find skilled professionals who make taking care of your home simple.
              </p>

              <form className="search-panel" onSubmit={handleSearch}>
                <div className="row align-items-center g-2">

                  <div className="col-md-5">
                    <div className="input-group">
                      <span className="input-group-text">
                        <i className="bi bi-search"></i>
                      </span>

                      <input
                        className="form-control"
                        placeholder="What service do you need?"
                        value={service}
                        onChange={(e) => setService(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="col-md-4">
                    <div className="input-group">
                      <span className="input-group-text">
                        <i className="bi bi-geo-alt-fill"></i>
                      </span>

                      <input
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
                      className="btn btn-primary search-btn w-100"
                    >
                      <i className="bi bi-search me-2"></i>
                      Search
                    </button>
                  </div>

                </div>
              </form>

              <div className="voice-row">
                <button
                  type="button"
                  className="voice-btn"
                  onClick={() => navigate('/search?voice=true')}
                >
                  <i className="bi bi-mic"></i>
                  Search with Voice
                </button>
              </div>

              <div className="popular">
                <strong>Popular:</strong>

                {popularServices.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() =>
                      navigate(
                        `/search?service=${encodeURIComponent(item)}&view=cards`
                      )
                    }
                  >
                    {item}
                  </button>
                ))}
              </div>

             <button
  type="button"
  className="explore-btn"
  onClick={() => navigate('/search?view=cards')}
>
  <i className="bi bi-people-fill"></i>
  Explore All Professionals
  <i className="bi bi-arrow-right"></i>
</button>

            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Home