#!/usr/bin/env python3
"""
Generate SSL certificates for development
"""

import subprocess
import os
import sys

def generate_certificates():
    """Generate self-signed SSL certificates"""
    print("🔐 Generating SSL certificates for development...")
    
    # Check if OpenSSL is available
    try:
        subprocess.run(['openssl', 'version'], check=True, capture_output=True)
    except (subprocess.CalledProcessError, FileNotFoundError):
        print("❌ OpenSSL is not installed or not in PATH")
        print("Please install OpenSSL and try again")
        return False
    
    # Generate certificate and key
    try:
        print("Generating certificate and private key...")
        subprocess.run([
            'openssl', 'req', '-x509', '-newkey', 'rsa:4096',
            '-keyout', 'key.pem', '-out', 'cert.pem',
            '-days', '365', '-nodes',
            '-subj', '/C=US/ST=State/L=City/O=Organization/CN=localhost'
        ], check=True)
        
        print("✅ SSL certificates generated successfully!")
        print("   • cert.pem - Certificate file")
        print("   • key.pem - Private key file")
        print("\n📝 These certificates are for development only.")
        print("   For production, use proper SSL certificates from a trusted CA.")
        
        return True
        
    except subprocess.CalledProcessError as e:
        print(f"❌ Error generating certificates: {e}")
        return False

def check_existing_certificates():
    """Check if certificates already exist"""
    cert_exists = os.path.exists('cert.pem')
    key_exists = os.path.exists('key.pem')
    
    if cert_exists and key_exists:
        print("✅ SSL certificates already exist")
        return True
    elif cert_exists or key_exists:
        print("⚠️  Partial certificates found. Regenerating...")
        return False
    else:
        return False

if __name__ == "__main__":
    if not check_existing_certificates():
        if generate_certificates():
            print("\n🚀 You can now start servers with HTTPS:")
            print("   • Main API: python api_backend.py --https")
            print("   • WebRTC: python webrtc_server.py --https")
        else:
            sys.exit(1)
    else:
        print("\n🚀 You can now start servers with HTTPS:")
        print("   • Main API: python api_backend.py --https")
        print("   • WebRTC: python webrtc_server.py --https") 