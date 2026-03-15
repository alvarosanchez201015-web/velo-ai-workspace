import requests
import os
import json
import argparse
import sys

# Configuration
API_KEY = os.getenv("RUNPOD_API_KEY")
API_URL = "https://api.runpod.io/graphql"

if not API_KEY:
    # Allow running without key for help/syntax check, but warn
    print("Warning: RUNPOD_API_KEY environment variable not set.", file=sys.stderr)

headers = {
    "Content-Type": "application/json",
    "Authorization": f"Bearer {API_KEY}"
}

def run_query(query, variables=None):
    if not API_KEY:
        raise ValueError("RUNPOD_API_KEY is required to execute queries.")
        
    payload = {"query": query, "variables": variables or {}}
    response = requests.post(API_URL, json=payload, headers=headers)
    
    if response.status_code != 200:
        raise Exception(f"Query failed to run by returning code of {response.status_code}. {query}")
        
    response_json = response.json()
    if 'errors' in response_json:
        raise Exception(f"GraphQL Errors: {response_json['errors']}")
        
    return response_json['data']

def get_spot_gpus():
    """List available Spot GPU instances."""
    query = """
    query GpuTypes {
      gpuTypes {
        id
        displayName
        memoryInGb
        communityPrice
        lowestPrice(input: {gpuCount: 1}) {
          minimumBidPrice
          uninterruptablePrice
        }
      }
    }
    """
    data = run_query(query)
    
    # Transform and filter for display
    spot_gpus = []
    for gpu in data['gpuTypes']:
        # Mock logic: If it has a lowestPrice, we assume it's available for spot/on-demand
        # Real RunPod API might differ slightly in "Spot" definition (usually Community Cloud vs Secure Cloud)
        # We will list all that have a price.
        price = gpu.get('communityPrice') or (gpu.get('lowestPrice') or {}).get('minimumBidPrice')
        
        if price:
            spot_gpus.append({
                "id": gpu['id'],
                "name": gpu['displayName'],
                "memory": f"{gpu['memoryInGb']} GB",
                "price": f"${price}/hr",
                "type": "Spot/Community"
            })
            
    return json.dumps(spot_gpus, indent=2)

def deploy_pod(gpu_type_id, image_name="runpod/pytorch:2.0.1-py3.10-cuda11.8.0-devel", wallet_id="default"):
    """Deploy a standard Pod on a specific GPU type."""
    mutation = """
    mutation MyMutation($input: PodFindAndDeployOnDemandInput!) {
      podFindAndDeployOnDemand(input: $input) {
        id
        imageName
        env
        machineId
        desiredStatus
      }
    }
    """
    
    # Basic input structure for RunPod deployment
    variables = {
      "input": {
        "cloudType": "COMMUNITY", # Typically implies Spot/cheaper
        "gpuCount": 1,
        "volumeInGb": 20,
        "containerDiskInGb": 20,
        "minVcpuCount": 2,
        "minMemoryInGb": 10,
        "gpuTypeId": gpu_type_id,
        "imageName": image_name,
        "dockerArgs": "",
        "ports": "8888/http",
        "volumeMountPath": "/workspace",
        "env": [{"key": "JUPYTER_PASSWORD", "value": "voltcompute"}]
      }
    }
    
    data = run_query(mutation, variables)
    return json.dumps(data['podFindAndDeployOnDemand'], indent=2)

def get_pod_ssh(pod_id):
    """Retrieve SSH connection string for a Pod."""
    query = """
    query Pod($podId: String!) {
      pod(input: {podId: $podId}) {
        id
        desiredStatus
        runtime {
          uptimeInSeconds
          ports {
            ip
            isIpPublic
            privatePort
            publicPort
            type
          }
        }
      }
    }
    """
    
    variables = {"podId": pod_id}
    data = run_query(query, variables)
    pod = data['pod']
    
    if not pod or not pod.get('runtime'):
        return "Pod not ready or has no runtime info."
        
    ssh_port = None
    ip = None
    
    # Find the mapped SSH port (RunPod usually maps internal 22 to a random public port)
    # Note: GraphQL might return ports differently depending on Cloud vs Community.
    # Looking for type "TCP" and public IP.
    
    for port in pod['runtime']['ports']:
        if port['privatePort'] == 22:
            ssh_port = port['publicPort']
            ip = port['ip']
            break
            
    if ip and ssh_port:
        return f"ssh root@{ip} -p {ssh_port}"
    else:
        return "SSH port (22) not mapped or found."

def main():
    parser = argparse.ArgumentParser(description="VoltCompute RunPod Manager")
    parser.add_argument("--list", action="store_true", help="List available Spot GPUs")
    parser.add_argument("--deploy", type=str, metavar="GPU_ID", help="Deploy a pod with specific GPU Type ID")
    parser.add_argument("--ssh", type=str, metavar="POD_ID", help="Get SSH connection string for a Pod")
    
    args = parser.parse_args()
    
    try:
        if args.list:
            print(get_spot_gpus())
        elif args.deploy:
            print(deploy_pod(args.deploy))
        elif args.ssh:
            print(get_pod_ssh(args.ssh))
        else:
            parser.print_help()
    except Exception as e:
        print(f"Error: {e}", file=sys.stderr)

if __name__ == "__main__":
    main()
