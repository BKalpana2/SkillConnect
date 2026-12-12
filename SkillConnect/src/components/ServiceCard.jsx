import { Link } from 'react-router-dom'

function ServiceCard({ icon, title, description, accent, tint }) {

  const serviceUrl =
    `/search?service=${encodeURIComponent(title)}&location=`

  return (
    <>
      <style>{`
        .sc-service-card {
          height: 100%;
          min-height: 295px;
          padding: 30px 22px;
          background: #ffffff;
          border: 1px solid #e9edf5;
          border-radius: 22px;
          position: relative;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          transition: transform 0.3s ease,
                      box-shadow 0.3s ease,
                      border-color 0.3s ease;
        }

        .sc-service-card::before {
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
          transform: translateY(-9px);
          border-color: var(--sc-accent);
          box-shadow: 0 18px 38px rgba(31, 41, 95, 0.11);
        }

        .sc-service-card:hover::before {
          transform: scaleX(1);
        }

        .sc-icon-wrapper {
          width: 76px;
          height: 76px;
          border-radius: 23px;
          background: var(--sc-tint);
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 23px;
          transition: transform 0.35s ease,
                      border-radius 0.35s ease;
        }

        .sc-service-card:hover .sc-icon-wrapper {
          transform: rotate(-7deg) scale(1.08);
          border-radius: 18px;
        }

        .sc-icon-wrapper i {
          font-size: 34px;
          color: var(--sc-accent);
        }

        .sc-service-title {
          font-size: 19px;
          font-weight: 750;
          color: #172554;
          margin-bottom: 11px;
        }

        .sc-service-description {
          color: #64748b;
          font-size: 13px;
          line-height: 1.8;
          min-height: 47px;
          margin-bottom: 22px;
        }

        .sc-explore-button {
          width: 100%;
          max-width: 190px;
          margin-top: auto;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          padding: 11px 15px;
          border-radius: 10px;
          background: var(--sc-tint);
          color: var(--sc-accent);
          font-size: 13px;
          font-weight: 750;
          text-decoration: none;
          transition: all 0.3s ease;
        }

        .sc-explore-button i {
          transition: transform 0.3s ease;
        }

        .sc-explore-button:hover {
          background: var(--sc-accent);
          color: #ffffff;
          box-shadow: 0 6px 16px rgba(30, 41, 59, 0.12);
        }

        .sc-explore-button:hover i {
          transform: translateX(5px);
        }

        .sc-explore-button:focus-visible {
          outline: 3px solid var(--sc-accent);
          outline-offset: 4px;
        }

        @media (prefers-reduced-motion: reduce) {
          .sc-service-card,
          .sc-icon-wrapper,
          .sc-explore-button,
          .sc-service-card::before {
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

          <h5 className="sc-service-title">
            {title}
          </h5>

          <p className="sc-service-description">
            {description}
          </p>

          <Link
            to={serviceUrl}
            className="sc-explore-button"
            aria-label={`Explore ${title} services`}
          >
            Explore Services
            <i className="bi bi-arrow-right"></i>
          </Link>

        </article>

      </div>
    </>
  )
}

export default ServiceCard