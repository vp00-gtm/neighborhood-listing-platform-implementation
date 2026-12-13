import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import type { Property, Sponsor } from '../../shared/types';
import PropertyCard from './components/PropertyCard';

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5000/api';

function App() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [sponsor, setSponsor] = useState<Sponsor | null>(null);
  const [propertyType, setPropertyType] = useState('all');
  const [minPrice, setMinPrice] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sponsorError, setSponsorError] = useState('');
  const [retryCount, setRetryCount] = useState(0);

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
    let active = true;
    const params = new URLSearchParams();
    if (propertyType !== 'all') params.set('propertyType', propertyType);
    if (minPrice) params.set('minPrice', minPrice);

    setLoading(true);
    const loadProperties = async () => {
      try {
        const response = await fetch(`${apiBaseUrl}/properties?${params.toString()}`, {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error('Property request failed');

        const responseData: unknown = await response.json();
        if (!Array.isArray(responseData)) throw new Error('Property response was invalid');

        if (active) {
          setProperties(responseData);
          setError('');
        }
      } catch (fetchError: unknown) {
        if (active && !(fetchError instanceof Error && fetchError.name === 'AbortError')) {
          setError('Homes are temporarily unavailable. Check your connection and try again.');
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadProperties();

    return () => {
      active = false;
      controller.abort();
    };
  }, [propertyType, minPrice, retryCount]);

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
              <span className="visually-hidden">Filter by property type</span>
              <select name="propertyType" defaultValue="all">
                <option value="all">Any home type</option>
                <option value="single-family">House</option>
                <option value="condo">Condo</option>
                <option value="townhouse">Townhouse</option>
              </select>
            </label>
            <label className="select-field price-select">
              <span className="visually-hidden">Filter by minimum price</span>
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
            <aside className="sponsor-banner" aria-label="Sponsored content">
              <div className="sponsor-brand">
                <img src={sponsor.logoUrl} alt={sponsor.logoAlt} />
                <span>SPONSORED</span>
              </div>
              <div className="sponsor-copy">
                <span className="sponsor-name">{sponsor.businessName}</span>
                <p>{sponsor.headline}</p>
              </div>
              <a
                href={sponsor.targetUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${sponsor.ctaText} for ${sponsor.businessName} (opens in a new tab)`}
              >
                {sponsor.ctaText} <span aria-hidden="true">↗</span>
              </a>
            </aside>
          )}
          {sponsorError && <p className="sponsor-error" role="status">{sponsorError}</p>}

          <div className="listing-meta">
            <span>{loading ? 'Finding your homes…' : `${filteredProperties.length} thoughtfully selected ${filteredProperties.length === 1 ? 'home' : 'homes'}`}</span>
            <span>LOS ANGELES &amp; BEYOND <span className="meta-dot">·</span> <span className="live-dot" /> LIVE LISTINGS</span>
          </div>

          {error && (
            <div className="status-message error-message" role="alert" aria-live="assertive" aria-atomic="true">
              <p>{error}</p>
              <button
                className="retry-button"
                type="button"
                disabled={loading}
                onClick={() => setRetryCount((count) => count + 1)}
              >
                Retry Connection
              </button>
            </div>
          )}
          {loading && (
            <div className="loading-grid" role="status" aria-live="polite" aria-label="Loading listings">
              <span aria-hidden="true" /><span aria-hidden="true" /><span aria-hidden="true" />
            </div>
          )}
          {!loading && !error && filteredProperties.length === 0 && (
            <div className="status-message">No homes match those filters yet. Try another location or price range.</div>
          )}
          {!loading && !error && filteredProperties.length > 0 && (
            <div className="property-grid">
              {filteredProperties.map((property) => (
                <PropertyCard property={property} key={property.id} />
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
