import os
import google.generativeai as genai

# Configuration
# NOTE: Ensure GEMINI_API_KEY is set in your environment variables
# export GEMINI_API_KEY='your_api_key_here'
API_KEY = os.getenv("GEMINI_API_KEY")

if not API_KEY:
    print("Error: GEMINI_API_KEY environment variable not set.")
    print("Please set it using: export GEMINI_API_KEY='your_key_here'")
    exit(1)

genai.configure(api_key=API_KEY)

# Data: GPU Specs & Pricing (approximate averages/on-demand)
# TFLOPS: FP16 Tensor Core with Sparsity
# H100 ~ 1979 TFLOPS
# A100 ~ 624 TFLOPS

gpu_data = [
    {"provider": "AWS", "gpu": "H100 (P5)", "price_hr": 12.29, "tflops": 1979},
    {"provider": "AWS", "gpu": "A100 (P4d)", "price_hr": 4.10, "tflops": 624},
    {"provider": "Google Cloud", "gpu": "H100 (A3)", "price_hr": 5.07, "tflops": 1979},
    {"provider": "Google Cloud", "gpu": "A100 (A2)", "price_hr": 3.67, "tflops": 624},
    {"provider": "Lambda Labs", "gpu": "H100", "price_hr": 2.99, "tflops": 1979},
    {"provider": "Lambda Labs", "gpu": "A100", "price_hr": 1.50, "tflops": 624},
    {"provider": "Vast.ai", "gpu": "H100", "price_hr": 1.56, "tflops": 1979},
    {"provider": "Vast.ai", "gpu": "A100", "price_hr": 0.64, "tflops": 624},
]

# Calculate Price per TFLOPS
analysis_data = []
for item in gpu_data:
    price_per_tflops = item["price_hr"] / item["tflops"]
    item["price_per_tflops"] = price_per_tflops
    analysis_data.append(f"{item['provider']} {item['gpu']}: ${item['price_hr']}/hr, {item['tflops']} TFLOPS -> ${price_per_tflops:.6f} per TFLOPS")

data_str = "\n".join(analysis_data)

# Gemini Prompt
prompt = f"""
You are an expert hardware and cloud pricing analyst.
Review the following data regarding GPU pricing and performance (TFLOPS FP16 Sparse):

{data_str}

Please perform the following:
1. Categorize these options into distinct groups (e.g., "Best Value", "Performance Premium", "Budget", "Balanced").
2. Identify the absolute winner in terms of Price per TFLOPS.
3. Provide a brief recommendation for a user training a large LLM versus a user fine-tuning a small model, based on this data.

Format the output cleanly.
"""

# Call Gemini
try:
    model = genai.GenerativeModel('gemini-1.5-flash')
    response = model.generate_content(prompt)
    print("\n--- GPU Pricing Analysis (Powered by Gemini) ---\n")
    print(response.text)
except Exception as e:
    print(f"An error occurred calling Gemini API: {e}")
