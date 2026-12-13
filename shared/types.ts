export interface Address {
  street: string;
  city: string;
  state: string;
  zipCode: string;
}

export type PropertyType = 'single-family' | 'condo' | 'townhouse';

export interface Agent {
  id: string;
  name: string;
  email: string;
  phone: string;
  brokerage: string;
}

export interface Property {
  id: string;
  title: string;
  address: Address;
  price: number;
  bedrooms: number;
  bathrooms: number;
  squareFeet: number;
  imageUrl: string;
  imageAlt: string;
  propertyType: PropertyType;
  isFeatured: boolean;
  agent: Agent;
}

export interface Sponsor {
  id: string;
  businessName: string;
  headline: string;
  ctaText: string;
  targetUrl: string;
  logoUrl: string;
  logoAlt: string;
}
