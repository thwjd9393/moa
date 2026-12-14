-- Environment initialization only. Run manually on the team's DEVELOPMENT project after review.
-- This does not create business tables, tenant roles or RLS policies.
CREATE SCHEMA IF NOT EXISTS extensions;
CREATE EXTENSION IF NOT EXISTS vector WITH SCHEMA extensions;
SELECT extversion FROM pg_extension WHERE extname='vector';
