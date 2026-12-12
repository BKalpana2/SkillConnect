import ServiceCard from './ServiceCard'

const services = [
  {
    id: 1,
    icon: 'bi-lightning-charge-fill',
    title: 'Electrical',
    description: 'Wiring, fan repair and electrical installations',
    accent: '#f59e0b',
    tint: '#fff5df'
  },
  {
    id: 2,
    icon: 'bi-wrench-adjustable',
    title: 'Plumbing',
    description: 'Pipe repair, tap installation and leakage',
    accent: '#2563eb',
    tint: '#eaf2ff'
  },
  {
    id: 3,
    icon: 'bi-hammer',
    title: 'Carpentry',
    description: 'Furniture repair and door maintenance',
    accent: '#ea7045',
    tint: '#fff0e9'
  },
  {
    id: 4,
    icon: 'bi-house-check-fill',
    title: 'Home Cleaning',
    description: 'Professional home and bathroom cleaning',
    accent: '#16a36a',
    tint: '#e7f8ef'
  },
  {
    id: 5,
    icon: 'bi-snow',
    title: 'AC Repair',
    description: 'AC installation and maintenance',
    accent: '#0891b2',
    tint: '#e5f7fc'
  },
  {
    id: 6,
    icon: 'bi-brush-fill',
    title: 'Painting',
    description: 'Interior and exterior painting services',
    accent: '#8b5cf6',
    tint: '#f1eaff'
  },
  {
    id: 7,
    icon: 'bi-tools',
    title: 'Appliance Repair',
    description: 'Washing machine and refrigerator repair',
    accent: '#e34f83',
    tint: '#ffedf4'
  },
  {
    id: 8,
    icon: 'bi-flower1',
    title: 'Gardening',
    description: 'Garden maintenance and plant care',
    accent: '#65a30d',
    tint: '#f0f9df'
  }
]

function ServiceCategories() {
  return (
    <>
      <style>{`
        .sc-services-section {
          padding: 85px 0;
          background:
            radial-gradient(circle at 5% 10%, #e9edff 0, transparent 28%),
            radial-gradient(circle at 95% 85%, #e8f5ff 0, transparent 28%),
            #f8faff;
        }

        .sc-section-label {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 9px 18px;
          border-radius: 50px;
          background: #eeebff;
          color: #6941c6;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 1.2px;
        }

        .sc-main-heading {
          color: #172554;
          font-size: clamp(30px, 4vw, 44px);
          font-weight: 800;
          letter-spacing: -1.5px;
          line-height: 1.2;
        }

        .sc-heading-highlight {
          background: linear-gradient(110deg, #2563eb, #7c3aed);
          background-clip: text;
          -webkit-background-clip: text;
          color: transparent;
        }

        .sc-heading-description {
          max-width: 570px;
          margin: 15px auto 0;
          color: #64748b;
          font-size: 16px;
          line-height: 1.8;
        }

        .sc-category-count {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          color: #64748b;
          background: white;
          border: 1px solid #e8edf6;
          padding: 9px 16px;
          border-radius: 30px;
          font-size: 13px;
          font-weight: 600;
        }

        .sc-services-grid {
          margin-top: 48px;
        }

        .sc-bottom-note {
          margin-top: 45px;
          padding: 17px 22px;
          background: rgba(255,255,255,0.85);
          border: 1px solid #e8edf6;
          border-radius: 15px;
          color: #64748b;
          font-size: 13px;
        }

        .sc-bottom-note i {
          color: #16a36a;
          font-size: 18px;
        }

        @media (max-width: 768px) {
          .sc-services-section {
            padding: 60px 0;
          }

          .sc-services-grid {
            margin-top: 32px;
          }
        }
      `}</style>

      <section className="sc-services-section">
        <div className="container">

          <div className="text-center">

            <span className="sc-section-label">
              <i className="bi bi-stars"></i>
              OUR SERVICES
            </span>

            <h2 className="sc-main-heading mt-4 mb-3">
              Everything Your Home
              <br />
              <span className="sc-heading-highlight">
                Needs, In One Place.
              </span>
            </h2>

            <p className="sc-heading-description">
              From everyday repairs to complete home maintenance,
              discover the right service for every corner of your home.
            </p>

            <div className="mt-4">
              <span className="sc-category-count">
                <i className="bi bi-grid-fill text-primary"></i>
                8 Service Categories Available
              </span>
            </div>

          </div>

          <div className="row g-4 sc-services-grid">

            {services.map((service) => (
              <ServiceCard
                key={service.id}
                icon={service.icon}
                title={service.title}
                description={service.description}
                accent={service.accent}
                tint={service.tint}
              />
            ))}

          </div>

          <div className="sc-bottom-note text-center">
            <i className="bi bi-shield-check me-2"></i>
            Choose a service category and explore available professionals
            on SkillConnect.
          </div>

        </div>
      </section>
    </>
  )
}

export default ServiceCategories