#!/usr/bin/env python3
"""
Generate SSL certificates for development with support for multiple IPs/hostnames
"""

import subprocess
import os
import sys
import socket

def get_local_ip():
    """Get the local IP address"""
    try:
        # Connect to a remote address to determine local IP
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("8.8.8.8", 80))
        local_ip = s.getsockname()[0]
        s.close()
        return local_ip
    except:
        return "127.0.0.1"

def create_openssl_config(hostnames=None, ips=None):
    """Create OpenSSL configuration file"""
    if hostnames is None:
        hostnames = ["localhost"]
    if ips is None:
        ips = ["127.0.0.1", get_local_ip()]
    
    config_content = f"""[req]
default_bits       = 2048
prompt             = no
default_md         = sha256
req_extensions     = req_ext
distinguished_name = dn

[dn]
C = US
ST = State
L = City
O = Organization
CN = {hostnames[0]}

[req_ext]
subjectAltName = @alt_names

[alt_names]
"""
    
    # Add DNS entries
    for i, hostname in enumerate(hostnames, 1):
        config_content += f"DNS.{i} = {hostname}\n"
    
    # Add IP entries
    for i, ip in enumerate(ips, 1):
        config_content += f"IP.{i} = {ip}\n"
    
    return config_content

def generate_certificates(hostnames=None, ips=None):
    """Generate SSL certificates with custom hostnames and IPs"""
    print("🔐 Generating advanced SSL certificates...")
    
    # Check if OpenSSL is available
    try:
        subprocess.run(['openssl', 'version'], check=True, capture_output=True)
    except (subprocess.CalledProcessError, FileNotFoundError):
        print("❌ OpenSSL is not installed or not in PATH")
        print("Please install OpenSSL and try again")
        return False
    
    # Get local IP if not provided
    if ips is None:
        local_ip = get_local_ip()
        ips = ["127.0.0.1", local_ip]
        print(f"📡 Detected local IP: {local_ip}")
    
    if hostnames is None:
        hostnames = ["localhost"]
    
    print(f"🏷️  Hostnames: {', '.join(hostnames)}")
    print(f"🌐 IPs: {', '.join(ips)}")
    
    # Create config file
    config_content = create_openssl_config(hostnames, ips)
    config_file = "openssl-local.cnf"
    
    with open(config_file, 'w') as f:
        f.write(config_content)
    
    print(f"📝 Created OpenSSL config: {config_file}")
    
    # Generate certificate and key
    try:
        print("Generating certificate and private key...")
        subprocess.run([
            'openssl', 'req', '-x509', '-nodes', '-days', '365', '-newkey', 'rsa:2048',
            '-keyout', 'key.pem', '-out', 'cert.pem', 
            '-config', config_file, '-extensions', 'req_ext'
        ], check=True)
        
        print("✅ SSL certificates generated successfully!")
        print("   • cert.pem - Certificate file")
        print("   • key.pem - Private key file")
        print(f"   • {config_file} - OpenSSL config file")
        print("\n📝 These certificates are valid for:")
        for hostname in hostnames:
            print(f"   • {hostname}")
        for ip in ips:
            print(f"   • {ip}")
        
        return True
        
    except subprocess.CalledProcessError as e:
        print(f"❌ Error generating certificates: {e}")
        return False
    finally:
        # Clean up config file
        if os.path.exists(config_file):
            os.remove(config_file)

def main():
    print("🔐 Advanced SSL Certificate Generator")
    print("=" * 50)
    
    # Check if certificates already exist
    if os.path.exists('cert.pem') and os.path.exists('key.pem'):
        print("⚠️  SSL certificates already exist")
        response = input("Do you want to regenerate them? (y/N): ").lower()
        if response != 'y':
            print("Keeping existing certificates")
            return
    
    # Get user input for hostnames and IPs
    print("\nEnter hostnames (comma-separated, or press Enter for localhost):")
    hostnames_input = input().strip()
    hostnames = [h.strip() for h in hostnames_input.split(',')] if hostnames_input else ["localhost"]
    
    print("\nEnter IP addresses (comma-separated, or press Enter for auto-detect):")
    ips_input = input().strip()
    if ips_input:
        ips = [ip.strip() for ip in ips_input.split(',')]
    else:
        ips = None  # Will auto-detect
    
    if generate_certificates(hostnames, ips):
        print("\n🚀 You can now start servers with HTTPS:")
        print("   • Main API: python api_backend.py --https")
        print("   • WebRTC: python webrtc_server.py --https")
        print("\n🌐 Access from other devices using:")
        local_ip = get_local_ip()
        print(f"   • API: https://{local_ip}:8000")
        print(f"   • WebRTC: wss://{local_ip}:8003")
    else:
        sys.exit(1)

if __name__ == "__main__":
    main() 