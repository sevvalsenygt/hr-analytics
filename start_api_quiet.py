#!/usr/bin/env python3
"""
Start API server with reduced logging to suppress invalid HTTP request warnings
"""

import uvicorn
import argparse
from api_backend import app

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description='HR Analytics API Backend (Quiet Mode)')
    parser.add_argument('--https', action='store_true', help='Run with HTTPS (requires SSL certificates)')
    parser.add_argument('--cert', default='cert.pem', help='SSL certificate file path')
    parser.add_argument('--key', default='key.pem', help='SSL key file path')
    args = parser.parse_args()
    
    if args.https:
        print("Starting API server with HTTPS on port 8000 (quiet mode)")
        print("Make sure you have SSL certificates (cert.pem and key.pem)")
        uvicorn.run(
            app, 
            host="0.0.0.0", 
            port=8000,
            ssl_certfile=args.cert,
            ssl_keyfile=args.key,
            log_level="error"  # Only show errors, suppress warnings
        )
    else:
        print("Starting API server with HTTP on port 8000 (quiet mode)")
        print("For HTTPS support, run with --https flag and SSL certificates")
        print("Server will be accessible from other devices on the network")
        uvicorn.run(
            app, 
            host="0.0.0.0", 
            port=8000,
            log_level="error"  # Only show errors, suppress warnings
        ) 