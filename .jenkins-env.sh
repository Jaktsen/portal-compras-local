#!/bin/bash
# Jenkins environment setup for Node.js 17+ compatibility
# Source this file before running Angular CLI commands in Jenkins

export NODE_OPTIONS="--openssl-legacy-provider"

# Verify Node.js version
echo "Node.js version: $(node --version)"
echo "NODE_OPTIONS: $NODE_OPTIONS"
