-- Migration: add proxmox table and link to asset

CREATE TABLE IF NOT EXISTS proxmox (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL UNIQUE,
  ip VARCHAR(45) NOT NULL UNIQUE,
  location VARCHAR(255),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Add proxmoxId to asset and FK constraint
ALTER TABLE asset
  ADD COLUMN IF NOT EXISTS "proxmoxId" integer;

ALTER TABLE asset
  ADD CONSTRAINT IF NOT EXISTS fk_asset_proxmox FOREIGN KEY ("proxmoxId") REFERENCES proxmox(id) ON DELETE SET NULL;
