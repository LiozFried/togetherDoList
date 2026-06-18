-- Run once after PostgreSQL is installed.
-- Usage (SQL Shell / psql as postgres superuser):
--   \i C:/Users/Hen/Desktop/togetherDoList/scripts/setup-app-db.sql

CREATE USER together WITH PASSWORD 'together';

CREATE DATABASE together_dolist OWNER together;

GRANT ALL PRIVILEGES ON DATABASE together_dolist TO together;
