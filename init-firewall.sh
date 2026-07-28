#!/bin/bash

# Network isolation script for safe YOLO mode with Claude Code
# This script restricts outbound network access to only essential services
# for secure code generation in isolated environments

echo "🔒 Initializing network isolation for safe YOLO mode..."

# Flush existing rules
iptables -F
iptables -X
iptables -t nat -F
iptables -t nat -X

# Set default policies to DROP (deny all)
iptables -P INPUT DROP
iptables -P FORWARD DROP  
iptables -P OUTPUT DROP

echo "📡 Setting up essential network access..."

# Allow loopback traffic (localhost)
iptables -A INPUT -i lo -j ACCEPT
iptables -A OUTPUT -o lo -j ACCEPT

# Allow established and related connections
iptables -A INPUT -m state --state ESTABLISHED,RELATED -j ACCEPT
iptables -A OUTPUT -m state --state ESTABLISHED,RELATED -j ACCEPT

# Allow DNS resolution (needed for domain lookups)
iptables -A OUTPUT -p udp --dport 53 -j ACCEPT
iptables -A OUTPUT -p tcp --dport 53 -j ACCEPT

# Allow HTTPS access to Anthropic API
iptables -A OUTPUT -p tcp -d api.anthropic.com --dport 443 -j ACCEPT

# Allow access to NPM registry for package installation
iptables -A OUTPUT -p tcp -d registry.npmjs.org --dport 443 -j ACCEPT

# Allow access to GitHub for Git operations (limited)
iptables -A OUTPUT -p tcp -d github.com --dport 443 -j ACCEPT
iptables -A OUTPUT -p tcp -d raw.githubusercontent.com --dport 443 -j ACCEPT

# Allow access to CDN services for package downloads
iptables -A OUTPUT -p tcp -d registry.yarnpkg.com --dport 443 -j ACCEPT
iptables -A OUTPUT -p tcp -d unpkg.com --dport 443 -j ACCEPT

# Log dropped packets for debugging (optional)
iptables -A OUTPUT -j LOG --log-prefix "BLOCKED: " --log-level 4 || true

echo "✅ Network isolation configured successfully!"
echo "🔐 Only essential services accessible (Anthropic API, NPM, limited GitHub)"
echo "⚠️  All other outbound traffic blocked for security"

# Display current rules for verification
echo ""
echo "📋 Current iptables rules:"
iptables -L -n --line-numbers