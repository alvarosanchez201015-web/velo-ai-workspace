-- VoltCompute Database Schema (PostgreSQL)

-- Table: compute_efficiency
-- Stores hardware specifications for calculating value metrics.
CREATE TABLE IF NOT EXISTS compute_efficiency (
    gpu_model VARCHAR(50) PRIMARY KEY,
    tflops_fp16_sparse NUMERIC(10, 2), -- FP16 Tensor Core with Sparsity
    memory_gb INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Seed Data for Compute Efficiency
INSERT INTO compute_efficiency (gpu_model, tflops_fp16_sparse, memory_gb) VALUES
('H100', 1979.00, 80),
('A100', 624.00, 40), -- Base A100, 80GB variant exists
('A100-80GB', 624.00, 80),
('L4', 120.00, 24),
('V100', 125.00, 16), -- Tensor Cores Mixed Precision
('T4', 65.00, 16)
ON CONFLICT (gpu_model) DO NOTHING;

-- Table: gpu_market_prices
-- Stores real-time pricing data scraped from providers.
CREATE TABLE IF NOT EXISTS gpu_market_prices (
    id SERIAL PRIMARY KEY,
    provider_name VARCHAR(50) NOT NULL,
    gpu_model VARCHAR(50) NOT NULL,
    price_per_hour_usd NUMERIC(10, 4) NOT NULL,
    region VARCHAR(50),
    availability_status VARCHAR(50), -- e.g., 'Available', 'Low Stock', 'Sold Out'
    is_spot_instance BOOLEAN DEFAULT FALSE,
    scraped_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    value_score NUMERIC(10, 6), -- price_per_hour / tflops
    FOREIGN KEY (gpu_model) REFERENCES compute_efficiency(gpu_model)
);

-- Index for faster querying of latest prices
CREATE INDEX IF NOT EXISTS idx_gpu_market_prices_scraped_at ON gpu_market_prices(scraped_at DESC);
CREATE INDEX IF NOT EXISTS idx_gpu_market_prices_provider_model ON gpu_market_prices(provider_name, gpu_model);

-- ==========================================
-- BILLING & USER MANAGEMENT
-- ==========================================

-- Table: users
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE,
    stripe_customer_id VARCHAR(255),
    balance NUMERIC(10, 4) DEFAULT 0.0000, -- Pre-paid credits
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table: active_nodes
CREATE TABLE IF NOT EXISTS active_nodes (
    id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(id),
    gpu_model VARCHAR(50),
    provider VARCHAR(50),
    price_per_hour NUMERIC(10, 4) NOT NULL,
    status VARCHAR(20) DEFAULT 'ACTIVE', -- ACTIVE, STOPPED, TERMINATED
    started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    stopped_at TIMESTAMP
);

-- Table: billing_logs
CREATE TABLE IF NOT EXISTS billing_logs (
    id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(id),
    amount NUMERIC(10, 4) NOT NULL, -- Negative for deduction, Positive for deposit
    description VARCHAR(255),
    transaction_type VARCHAR(50), -- USAGE_DEDUCTION, DEPOSIT, WITHDRAWAL
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
