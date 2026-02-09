-- Script para limpiar todas las tablas y reiniciar secuencias en PostgreSQL
-- Ejecutar en la base de datos 'controles'
-- Este script trunca todas las tablas en el esquema 'public' y reinicia todas las secuencias

-- Truncar todas las tablas existentes
DO $$
DECLARE
    r RECORD;
BEGIN
    FOR r IN (SELECT tablename FROM pg_tables WHERE schemaname = 'public') LOOP
        EXECUTE 'TRUNCATE TABLE ' || quote_ident(r.tablename) || ' CASCADE';
    END LOOP;
END $$;

-- Reiniciar todas las secuencias
DO $$
DECLARE
    r RECORD;
BEGIN
    FOR r IN (SELECT schemaname, sequencename FROM pg_sequences WHERE schemaname = 'public') LOOP
        EXECUTE 'ALTER SEQUENCE ' || quote_ident(r.schemaname) || '.' || quote_ident(r.sequencename) || ' RESTART WITH 1';
    END LOOP;
END $$;