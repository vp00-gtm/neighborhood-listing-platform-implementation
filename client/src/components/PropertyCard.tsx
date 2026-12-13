import { useEffect, useState } from 'react';
import type { Property } from '../../../shared/types';

interface PropertyCardProps {
  property: Property;
}

function PropertyCard({ property }: PropertyCardProps) {
  const [imageSource, setImageSource] = useState(property.imageUrl);
  const [imageFailed, setImageFailed] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    setImageSource(property.imageUrl);
    setImageFailed(false);
  }, [property.imageUrl]);

  const formatPrice = (price: number) =>
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(price);

  const handleImageError = () => {
    if (!imageFailed) {
      setImageFailed(true);
      setImageSource('');
    }
  };

  const emailSubject = encodeURIComponent(`I'm interested in ${property.title}`);

  return (
    <article className="property-card">
      <div className="property-image">
        <a
          className="property-image-link"
          href={`mailto:${property.agent.email}?subject=${emailSubject}`}
          aria-label={`Email the agent about ${property.title}. Property photo: ${property.imageAlt}`}
        >
          {imageFailed ? (
            <svg
              className="property-image-fallback"
              viewBox="0 0 1600 900"
              role="img"
              aria-label={`${property.imageAlt}. Property photo unavailable.`}
              preserveAspectRatio="xMidYMid meet"
            >
              <rect width="1600" height="900" fill="#e4e6df" />
              <path d="M650 390h300v210H650zM650 600l95-95 65 65 55-55 85 85" fill="none" stroke="#8c9688" strokeWidth="18" />
              <text
                x="800"
                y="700"
                textAnchor="middle"
                fill="#535a52"
                fontFamily="Arial, sans-serif"
                fontSize="42"
                aria-hidden="true"
              >
                Property Photo Unavailable
              </text>
            </svg>
          ) : (
            <img
              src={imageSource}
              alt={property.imageAlt}
              loading="lazy"
              onError={handleImageError}
            />
          )}
        </a>
        <span className="property-badge">
          {property.isFeatured ? 'FEATURED' : propertyTypeLabels[property.propertyType]}
        </span>
        <button
          className="save-button"
          type="button"
          aria-label={isSaved ? `Remove ${property.title} from saved homes` : `Save ${property.title} to saved homes`}
          aria-pressed={isSaved}
          onClick={() => setIsSaved((saved) => !saved)}
        >
          <span aria-hidden="true">{isSaved ? '♥' : '♡'}</span>
        </button>
      </div>
      <div className="property-info">
        <div className="property-title-row">
          <h3>{property.title}</h3>
          <span className="property-price">{formatPrice(property.price)}</span>
        </div>
        <p className="property-address">
          {property.address.street}, {property.address.city}, {property.address.state} {property.address.zipCode}
        </p>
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
  );
}

const propertyTypeLabels: Record<Property['propertyType'], string> = {
  'single-family': 'House',
  condo: 'Condo',
  townhouse: 'Townhouse',
};

export default PropertyCard;
