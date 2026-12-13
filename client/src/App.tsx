import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import type { Property, PropertyType, Sponsor } from '../../shared/types';

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5000/api';

const formatPrice = (price: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(price);

const propertyTypeLabels: Record<PropertyType, string> = {
  'single-family': 'House',
  condo: 'Condo',
  townhouse: 'Townhouse',
};

function App() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [sponsor, setSponsor] = useState<Sponsor | null>(null);
  const [propertyType, setPropertyType] = useState('all');
  const [minPrice, setMinPrice] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sponsorError, setSponsorError] = useState('');

  useEffect(() => {
    fetch(`${apiBaseUrl}/sponsors`)
      .then((response) => {
        if (!response.ok) throw new Error('Sponsor is currently unavailable');
        return response.json() as Promise<Sponsor>;
      })
      .then(setSponsor)
      .catch(() => setSponsorError('The featured partner could not be loaded.'));
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams();
    if (propertyType !== 'all') params.set('propertyType', propertyType);
    if (minPrice) params.set('minPrice', minPrice);

    setLoading(true);
    setError('');
    fetch(`${apiBaseUrl}/properties?${params.toString()}`, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error('We could not load homes right now. Please try again.');
        return response.json() as Promise<Property[]>;
      })
      .then(setProperties)
      .catch((fetchError: unknown) => {
        if (fetchError instanceof Error && fetchError.name !== 'AbortError') {
          setError(fetchError.message);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [propertyType, minPrice]);

  const filteredProperties = properties.filter((property) => {
    const location = `${property.title} ${property.address.city} ${property.address.state}`.toLowerCase();
    return location.includes(search.trim().toLowerCase());
  });

  const applyFilters = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setPropertyType(String(formData.get('propertyType') ?? 'all'));
    setMinPrice(String(formData.get('minPrice') ?? ''));
  };

  return (
    <div className="page-shell">
      <header className="site-header">
        <a className="brand" href="#" aria-label="Haven home">
          <span className="brand-mark" aria-hidden="true">h</span>
          <span>haven<span className="brand-period">.</span></span>
        </a>
        <nav className="main-nav" aria-label="Main navigation">
          <a className="nav-active" href="#homes">Buy</a>
          <a href="#homes">Rent</a>
          <a href="#about">Our approach</a>
        </nav>
        <a className="header-link" href="mailto:hello@haven.example">Talk to an advisor <span aria-hidden="true">↗</span></a>
      </header>

      <main>
        <section className="hero">
          <div className="hero-copy">
            <p className="eyebrow"><span className="eyebrow-line" /> A more thoughtful way home</p>
            <h1>Find a place<br />to <em>become.</em></h1>
            <p className="hero-description">Good homes do more than look beautiful. Find the one that makes everyday life feel a little more like you.</p>
            <a className="hero-link" href="#homes">Explore homes <span aria-hidden="true">↓</span></a>
          </div>
          <div className="hero-visual">
            <img src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1800&q=90" alt="Warm modern home opening onto a sunlit garden" />
            <div className="hero-image-note"><span className="note-dot" /> A home for the in-between moments</div>
            <span className="hero-index">01 — 03</span>
          </div>
          <div className="hero-side-label">SOUTHERN CALIFORNIA&nbsp; / &nbsp;EST. 2024</div>
        </section>

        <section className="homes-section" id="homes">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Considered places, for considered lives</p>
              <h2>Homes with <em>room to grow.</em></h2>
            </div>
            <p className="section-aside">A few places we think you’ll love.<br />Your next chapter might be here.</p>
          </div>

          <form className="filter-bar" onSubmit={applyFilters}>
            <label className="search-field">
              <span className="field-icon" aria-hidden="true">⌕</span>
              <span className="visually-hidden">Search by home or city</span>
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search a place or neighborhood" />
            </label>
            <label className="select-field">
              <span className="visually-hidden">Property type</span>
              <select name="propertyType" defaultValue="all">
                <option value="all">Any home type</option>
                <option value="single-family">House</option>
                <option value="condo">Condo</option>
                <option value="townhouse">Townhouse</option>
              </select>
            </label>
            <label className="select-field price-select">
              <span className="visually-hidden">Minimum price</span>
              <select name="minPrice" defaultValue="">
                <option value="">Any price</option>
                <option value="750000">$750k and up</option>
                <option value="900000">$900k and up</option>
                <option value="1200000">$1.2m and up</option>
              </select>
            </label>
            <button className="filter-button" type="submit">Find a home <span aria-hidden="true">↗</span></button>
          </form>

          {sponsor && (
            <aside className="sponsor-banner" aria-label="Featured partner">
              <div className="sponsor-brand">
                <img src={sponsor.logoUrl} alt={sponsor.logoAlt} />
                <span>IN GOOD COMPANY</span>
              </div>
              <div className="sponsor-copy">
                <span className="sponsor-name">{sponsor.businessName}</span>
                <p>{sponsor.headline}</p>
              </div>
              <a href={sponsor.targetUrl} target="_blank" rel="noreferrer">{sponsor.ctaText} <span aria-hidden="true">↗</span></a>
            </aside>
          )}
          {sponsorError && <p className="sponsor-error" role="status">{sponsorError}</p>}

          <div className="listing-meta">
            <span>{loading ? 'Finding your homes…' : `${filteredProperties.length} thoughtfully selected ${filteredProperties.length === 1 ? 'home' : 'homes'}`}</span>
            <span>LOS ANGELES &amp; BEYOND <span className="meta-dot">·</span> <span className="live-dot" /> LIVE LISTINGS</span>
          </div>

          {error && <div className="status-message error-message" role="alert">{error}</div>}
          {loading && <div className="loading-grid" aria-label="Loading listings"><span /><span /><span /></div>}
          {!loading && !error && filteredProperties.length === 0 && (
            <div className="status-message">No homes match those filters yet. Try another location or price range.</div>
          )}
          {!loading && !error && filteredProperties.length > 0 && (
            <div className="property-grid">
              {filteredProperties.map((property) => (
                <article className="property-card" key={property.id}>
                  <a className="property-image" href={`mailto:${property.agent.email}?subject=${encodeURIComponent(`I'm interested in ${property.title}`)}`}>
                    <img src={property.imageUrl} alt={property.imageAlt} loading="lazy" />
                    <span className="property-badge">{property.isFeatured ? 'FEATURED' : propertyTypeLabels[property.propertyType]}</span>
                    <span className="save-button" aria-label="Save listing">♡</span>
                  </a>
                  <div className="property-info">
                    <div className="property-title-row">
                      <h3>{property.title}</h3>
                      <span className="property-price">{formatPrice(property.price)}</span>
                    </div>
                    <p className="property-address">{property.address.street}, {property.address.city}, {property.address.state} {property.address.zipCode}</p>
                    <div className="property-details">
                      <span><strong>{property.bedrooms}</strong> beds</span>
                      <span><strong>{property.bathrooms}</strong> baths</span>
                      <span><strong>{property.squareFeet.toLocaleString()}</strong> sq ft</span>
                    </div>
                    <div className="agent-contact">
                      <div>
                        <strong>{property.agent.name}</strong>
                        <span>{property.agent.brokerage}</span>
                      </div>
                      <a href={`mailto:${property.agent.email}?subject=${encodeURIComponent(`Tour request: ${property.title}`)}`}>
                        Schedule tour <span aria-hidden="true">↗</span>
                      </a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="closing-note" id="about">
          <span className="closing-mark" aria-hidden="true">h</span>
          <p>It’s not just about where you live.<br /><em>It’s about how you feel when you’re there.</em></p>
          <a href="mailto:hello@haven.example">Let’s find your place <span aria-hidden="true">↗</span></a>
        </section>
      </main>

      <footer className="site-footer">
        <a className="brand footer-brand" href="#">haven<span className="brand-period">.</span></a>
        <span>GOOD PLACES FOR WHAT COMES NEXT.</span>
        <span>© 2026 HAVEN REALTY</span>
      </footer>
    </div>
  );
}

export default App;
