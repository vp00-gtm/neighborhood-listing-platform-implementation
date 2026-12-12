import 'dotenv/config';
import cors from 'cors';
import express, { Request, Response } from 'express';
import { Pool } from 'pg';

const app = express();
const port = Number(process.env.PORT ?? 5000);
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const allowedPropertyTypes = new Set(['single-family', 'condo', 'townhouse']);

app.use(cors());
app.use(express.json());

app.get('/health', async (_req: Request, res: Response) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'healthy', database: 'connected' });
  } catch (error) {
    console.error('Health check database query failed:', error);
    res.status(500).json({ status: 'unhealthy', database: 'disconnected' });
  }
});

app.get('/api/properties', async (req: Request, res: Response) => {
  const { minPrice, propertyType } = req.query;
  const values: (number | string)[] = [];
  let query = `
    SELECT properties.id, properties.title, properties.street, properties.city,
           properties.state, properties.zip_code, properties.price, properties.bedrooms,
           properties.bathrooms, properties.square_feet, properties.image_url,
           properties.image_alt, properties.property_type, properties.is_featured,
           agents.id AS agent_id, agents.name AS agent_name, agents.email AS agent_email,
           agents.phone AS agent_phone, agents.brokerage AS agent_brokerage
    FROM properties
    JOIN agents ON agents.id = properties.agent_id
    WHERE 1 = 1`;

  if (minPrice !== undefined) {
    const parsedMinPrice = typeof minPrice === 'string' ? Number(minPrice) : NaN;
    if (!Number.isFinite(parsedMinPrice) || parsedMinPrice < 0) {
      res.status(400).json({ error: 'minPrice must be a non-negative number' });
      return;
    }
    values.push(parsedMinPrice);
    query += ` AND properties.price >= $${values.length}`;
  }

  if (propertyType !== undefined && propertyType !== 'all') {
    if (typeof propertyType !== 'string' || !allowedPropertyTypes.has(propertyType)) {
      res.status(400).json({ error: 'propertyType is not supported' });
      return;
    }
    values.push(propertyType);
    query += ` AND properties.property_type = $${values.length}`;
  }

  query += ' ORDER BY properties.is_featured DESC, properties.price ASC';

  try {
    const result = await pool.query(query, values);
    res.json(result.rows.map((row) => ({
      id: row.id,
      title: row.title,
      price: Number(row.price),
      bedrooms: Number(row.bedrooms),
      bathrooms: Number(row.bathrooms),
      squareFeet: Number(row.square_feet),
      imageUrl: row.image_url,
      imageAlt: row.image_alt,
      propertyType: row.property_type,
      isFeatured: row.is_featured,
      agent: {
        id: row.agent_id,
        name: row.agent_name,
        email: row.agent_email,
        phone: row.agent_phone,
        brokerage: row.agent_brokerage,
      },
      address: {
        street: row.street,
        city: row.city,
        state: row.state,
        zipCode: row.zip_code,
      },
    })));
  } catch (error) {
    console.error('Property query failed:', error);
    res.status(500).json({ error: 'Unable to load properties' });
  }
});

app.get('/api/sponsors', async (_req: Request, res: Response) => {
  try {
    const result = await pool.query('SELECT * FROM sponsors ORDER BY id LIMIT 1');
    if (result.rows.length === 0) {
      res.status(404).json({ message: 'No sponsor available' });
      return;
    }

    const row = result.rows[0];
    res.json({
      id: row.id,
      businessName: row.business_name,
      headline: row.headline,
      ctaText: row.cta_text,
      targetUrl: row.target_url,
      logoUrl: row.logo_url,
      logoAlt: row.logo_alt,
    });
  } catch (error) {
    console.error('Sponsor query failed:', error);
    res.status(500).json({ error: 'Unable to load sponsor' });
  }
});

const server = app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});

const shutdown = async () => {
  server.close();
  await pool.end();
};

process.on('SIGINT', () => void shutdown());
process.on('SIGTERM', () => void shutdown());
