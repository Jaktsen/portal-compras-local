#!/bin/bash
# Wrapper script for Angular CLI to work with Node.js 18+
# This enables the legacy OpenSSL provider needed for Angular 8 / Webpack 4
export NODE_OPTIONS=--openssl-legacy-provider
exec node ./node_modules/@angular/cli/les/@angular/cli/bin/ng "$@"
