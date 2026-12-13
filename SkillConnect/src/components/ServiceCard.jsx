import { Link } from 'react-router-dom'

function ServiceCard({ icon, title, description, accent, tint }) {
  const serviceUrl = `/search?service=${encodeURIComponent(title)}&location=`

  return (
    <>
      <style>{`
        .sc-service-card {
          height: 100%;
          min-height: 310px;
          padding: 30px 24px 25px;
          position: relative;
          isolation: isolate;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          background: #ffffff;
          border: 1px solid #e8edf5;
          border-radius: 24px;
          box-shadow: 0 5px 20px rgba(30, 41, 59, 0.035);
          transition: transform 0.3s ease, box-shadow 0.3s ease,
                      border-color 0.3s ease;
        }

        .sc-service-card::before {
          content: '';
          position: absolute;
          z-index: -1;
          width: 160px;
          height: 160px;
          top: -90px;
          right: -75px;
          border-radius: 50%;
          background: var(--sc-tint);
          opacity: 0.8;
          transition: transform 0.4s ease;
        }

        .sc-service-card::after {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 4px;
          background: var(--sc-accent);
          transform: scaleX(0);
          transform-origin: left;
          transition: transform 0.3s ease;
        }

        .sc-service-card:hover {
          transform: translateY(-8px);
          border-color: var(--sc-accent);
          box-shadow: 0 18px 40px rgba(30, 41, 59, 0.11);
        }

        .sc-service-card:hover::before {
          transform: scale(1.5);
        }

        .sc-service-card:hover::after {
          transform: scaleX(1);
        }

        .sc-icon-wrapper {
          width: 82px;
          height: 82px;
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 22px;
          border-radius: 25px;
          background: var(--sc-tint);
          box-shadow: 0 8px 18px rgba(30, 41, 59, 0.045);
          transition: transform 0.35s ease, border-radius 0.35s ease;
        }

        .sc-service-card:hover .sc-icon-wrapper {
          transform: translateY(-4px) rotate(-5deg);
          border-radius: 20px;
        }

        .sc-icon-wrapper i {
          color: var(--sc-accent);
          font-size: 36px;
        }

        .sc-service-title {
          color: #172554;
          font-size: 19px;
          font-weight: 800;
          letter-spacing: -0.35px;
          margin: 0 0 10px;
        }

        .sc-service-description {
          min-height: 48px;
          max-width: 230px;
          color: #64748b;
          font-size: 13px;
          line-height: 1.75;
          margin: 0 0 23px;
        }

        .sc-explore-button {
          width: 100%;
          max-width: 195px;
          margin-top: auto;
          padding: 12px 16px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          border: 1px solid var(--sc-tint);
          border-radius: 12px;
          background: var(--sc-tint);
          color: var(--sc-accent);
          font-size: 13px;
          font-weight: 800;
          text-decoration: none;
          transition: background 0.25s ease, color 0.25s ease,
                      transform 0.25s ease, box-shadow 0.25s ease;
        }

        .sc-explore-button i {
          font-size: 15px;
          transition: transform 0.25s ease;
        }

        .sc-explore-button:hover {
          color: #ffffff;
          background: var(--sc-accent);
          border-color: var(--sc-accent);
          box-shadow: 0 7px 16px rgba(30, 41, 59, 0.13);
        }

        .sc-explore-button:hover i {
          transform: translateX(4px);
        }

        .sc-explore-button:focus-visible {
          outline: 3px solid var(--sc-accent);
          outline-offset: 4px;
        }

        @media (max-width: 576px) {
          .sc-service-card {
            min-height: 285px;
            padding: 25px 18px 22px;
          }

          .sc-icon-wrapper {
            width: 72px;
            height: 72px;
            border-radius: 21px;
          }

          .sc-icon-wrapper i {
            font-size: 31px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .sc-service-card,
          .sc-service-card::before,
          .sc-service-card::after,
          .sc-icon-wrapper,
          .sc-explore-button,
          .sc-explore-button i {
            transition: none;
          }
        }
      `}</style>

      <div className="col-lg-3 col-md-4 col-sm-6">
        <article
          className="sc-service-card"
          style={{
            '--sc-accent': accent,
            '--sc-tint': tint
          }}
        >
          <div className="sc-icon-wrapper">
            <i className={`bi ${icon}`} aria-hidden="true"></i>
          </div>

          <h5 className="sc-service-title">{title}</h5>

          <p className="sc-service-description">{description}</p>

          <Link
            to={serviceUrl}
            className="sc-explore-button"
            aria-label={`Explore ${title} services`}
          >
            Explore Services
            <i className="bi bi-arrow-right" aria-hidden="true"></i>
          </Link>
        </article>
      </div>
    </>
  )
}

export default ServiceCard