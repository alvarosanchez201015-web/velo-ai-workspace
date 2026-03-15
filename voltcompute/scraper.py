import asyncio
import os
import json
import sqlite3
import datetime
from typing import List, Dict, Any

# Third-party libraries
from playwright.async_api import async_playwright
import google.generativeai as genai

# Configuration
DB_PATH = 'voltcompute.db'  # Using SQLite for local demo, Schema is compatible with Postgres
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

if not GEMINI_API_KEY:
    print("WARNING: GEMINI_API_KEY not set. Parsing will likely fail.")

genai.configure(api_key=GEMINI_API_KEY)

# --- Database Setup (SQLite for Demo) ---
def init_db():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    # Simplified schema for SQLite demo
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS compute_efficiency (
        gpu_model TEXT PRIMARY KEY,
        tflops_fp16_sparse REAL,
        memory_gb INTEGER
    )
    ''')
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS gpu_market_prices (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        provider_name TEXT,
        gpu_model TEXT,
        price_per_hour_usd REAL,
        region TEXT,
        availability_status TEXT,
        is_spot_instance BOOLEAN,
        scraped_at TIMESTAMP,
        value_score REAL
    )
    ''')
    
    # Seed Data
    seed_data = [
        ('H100', 1979.00, 80),
        ('A100', 624.00, 80),
        ('L4', 120.00, 24),
        ('V100', 125.00, 16),
        ('T4', 65.00, 16)
    ]
    cursor.executemany('INSERT OR IGNORE INTO compute_efficiency VALUES (?, ?, ?)', seed_data)
    conn.commit()
    conn.close()

def get_compute_efficiency(gpu_model: str):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    # Fuzzy match or direct match
    cursor.execute("SELECT tflops_fp16_sparse FROM compute_efficiency WHERE gpu_model = ?", (gpu_model,))
    row = cursor.fetchone()
    conn.close()
    if row:
        return row[0]
    
    # Fallback/Default if not found (e.g. for variations like 'A100 SXM4')
    if 'H100' in gpu_model: return 1979.00
    if 'A100' in gpu_model: return 624.00
    return 100.00 # Safe non-zero default

def save_deal(deal: Dict[str, Any]):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    tflops = get_compute_efficiency(deal.get('gpu_model', 'Unknown'))
    price = deal.get('price_per_hour_usd', 0.0)
    value_score = price / tflops if tflops else 0.0
    
    cursor.execute('''
    INSERT INTO gpu_market_prices 
    (provider_name, gpu_model, price_per_hour_usd, region, availability_status, is_spot_instance, scraped_at, value_score)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ''', (
        deal.get('provider_name'),
        deal.get('gpu_model'),
        price,
        deal.get('region', 'Global'),
        deal.get('availability_status', 'Available'),
        deal.get('is_spot_instance', False),
        datetime.datetime.now(),
        value_score
    ))
    conn.commit()
    conn.close()
    print(f"Saved: {deal['provider_name']} {deal['gpu_model']} @ ${price}/hr (Score: {value_score:.6f})")

# --- Scraper Logic ---

async def parse_with_gemini(html_content: str, provider: str) -> List[Dict[str, Any]]:
    # Truncate HTML to avoid token limits if necessary, or use specific selectors in Playwright to get text
    # For this demo, we assume we pass a cleaned text dump or reasonable HTML chunk
    
    prompt = f"""
    You are a data extraction engine. Extract GPU pricing information from the following HTML/Text content for provider '{provider}'.
    Return a list of JSON objects with these fields:
    - provider_name: "{provider}"
    - gpu_model: (e.g., "H100", "A100", "L4") - normalize to standard names.
    - price_per_hour_usd: (float)
    - region: (string, or "Global")
    - availability_status: ("Available", "Sold Out", "Waitlist")
    - is_spot_instance: (boolean)

    Content:
    {html_content[:30000]} 
    
    Output JSON ONLY. No markdown formatting.
    """
    
    try:
        model = genai.GenerativeModel('gemini-1.5-flash') # efficient model
        response = model.generate_content(prompt)
        text = response.text.strip()
        if text.startswith("```json"):
            text = text[7:-3]
        return json.loads(text)
    except Exception as e:
        print(f"Gemini parsing failed for {provider}: {e}")
        return []

async def scrape_lambda(page):
    print("Scraping Lambda Labs...")
    await page.goto("https://lambdalabs.com/service/gpu-cloud", timeout=60000)
    # Wait for pricing table
    try:
        await page.wait_for_selector('table', timeout=5000) 
        # Extract text content for Gemini
        content = await page.evaluate("document.body.innerText")
        return await parse_with_gemini(content, "Lambda Labs")
    except Exception as e:
        print(f"Error scraping Lambda: {e}")
        return []

async def scrape_vast_ai(page):
    print("Scraping Vast.ai...")
    # Vast is complex/auth-gated for full list often, but public landing has some data
    await page.goto("https://vast.ai/pricing", timeout=60000) 
    try:
        # Just grab the visible text
        content = await page.evaluate("document.body.innerText")
        return await parse_with_gemini(content, "Vast.ai")
    except:
        return []

async def run_scraper():
    init_db()
    
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        page = await browser.new_page()
        
        deals = []
        
        # 1. Lambda Labs
        deals.extend(await scrape_lambda(page))
        
        # 2. Vast.ai
        deals.extend(await scrape_vast_ai(page))
        
        # Add AWS/RunPod stubs as needed (omitted for brevity/time, focused on demo)
        
        await browser.close()
        
        print(f"\nFound {len(deals)} deals.")
        for deal in deals:
            save_deal(deal)
            
        print("\n--- Top 5 Live Deals ---")
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        cursor.execute("SELECT provider_name, gpu_model, price_per_hour_usd, value_score FROM gpu_market_prices ORDER BY value_score ASC LIMIT 5")
        for row in cursor.fetchall():
            print(f"Provider: {row[0]}, GPU: {row[1]}, Price: ${row[2]:.2f}, Score: {row[3]:.6f}")
        conn.close()

if __name__ == "__main__":
    asyncio.run(run_scraper())
