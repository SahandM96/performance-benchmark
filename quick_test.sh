#!/bin/bash

# Quick Test Script for Individual Components
# This script allows testing individual applications without running the full benchmark

set -e

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Function to show usage
show_usage() {
    echo "Usage: $0 [OPTION]"
    echo ""
    echo "Options:"
    echo "  golang     Test Golang application only"
    echo "  nodejs     Test Node.js application only"
    echo "  health     Check health of running services"
    echo "  clean      Clean up all containers and volumes"
    echo "  logs       Show logs of running services"
    echo "  help       Show this help message"
    echo ""
    echo "Examples:"
    echo "  $0 golang    # Test Golang app"
    echo "  $0 nodejs    # Test Node.js app"
    echo "  $0 health    # Check service health"
}

# Function to check if Docker is running
check_docker() {
    if ! docker info > /dev/null 2>&1; then
        print_error "Docker is not running. Please start Docker and try again."
        exit 1
    fi
}

# Function to test Golang application
test_golang() {
    print_status "Testing Golang application..."
    
    # Start services
    docker-compose -f docker-compose.go.yml up -d --build
    
    # Wait for service to be ready
    print_status "Waiting for Golang service to be ready..."
    sleep 10
    
    # Test health endpoint
    if curl -s http://localhost:8080/health > /dev/null 2>&1; then
        print_success "Golang service is healthy!"
        
        # Test basic endpoints
        print_status "Testing basic endpoints..."
        
        # Test register endpoint
        if curl -s -X POST http://localhost:8080/register \
        -H "Content-Type: application/x-www-form-urlencoded" \
        -d "username=testuser&password=testpass&role=employee" | grep -q "success\|created"; then
            print_success "Register endpoint working"
        else
            print_warning "Register endpoint test failed"
        fi
        
        # Test login endpoint
        if curl -s -X POST http://localhost:8080/login \
        -H "Content-Type: application/x-www-form-urlencoded" \
        -d "username=testuser&password=testpass" | grep -q "token\|success"; then
            print_success "Login endpoint working"
        else
            print_warning "Login endpoint test failed"
        fi
        
    else
        print_error "Golang service is not responding"
        docker-compose -f docker-compose.go.yml logs go-app
        return 1
    fi
    
    print_success "Golang testing completed"
}

# Function to test Node.js application
test_nodejs() {
    print_status "Testing Node.js application..."
    
    # Start services
    docker-compose -f docker-compose.node.yml up -d --build
    
    # Wait for service to be ready
    print_status "Waiting for Node.js service to be ready..."
    sleep 10
    
    # Test health endpoint
    if curl -s http://localhost:8080/health > /dev/null 2>&1; then
        print_success "Node.js service is healthy!"
        
        # Test basic endpoints
        print_status "Testing basic endpoints..."
        
        # Test health endpoint response
        health_response=$(curl -s http://localhost:8080/health)
        if echo "$health_response" | grep -q "OK"; then
            print_success "Health endpoint working"
        else
            print_warning "Health endpoint test failed"
        fi
        
    else
        print_error "Node.js service is not responding"
        docker-compose -f docker-compose.node.yml logs node-app
        return 1
    fi
    
    print_success "Node.js testing completed"
}

# Function to check health of running services
check_health() {
    print_status "Checking service health..."
    
    # Check Golang service
    if curl -s http://localhost:8080/health > /dev/null 2>&1; then
        print_success "Golang service is running and healthy"
    else
        print_warning "Golang service is not responding"
    fi
    
    # Check if any service is using port 8080
    if netstat -tlnp 2>/dev/null | grep -q ":8080"; then
        print_status "Port 8080 is in use:"
        netstat -tlnp 2>/dev/null | grep ":8080"
    else
        print_warning "No service is using port 8080"
    fi
}

# Function to clean up
cleanup() {
    print_status "Cleaning up containers and volumes..."
    
    # Stop and remove containers
    docker-compose -f docker-compose.go.yml down -v 2>/dev/null || true
    docker-compose -f docker-compose.node.yml down -v 2>/dev/null || true
    
    # Remove test containers
    docker system prune -f > /dev/null 2>&1 || true
    
    print_success "Cleanup completed"
}

# Function to show logs
show_logs() {
    print_status "Showing service logs..."
    
    echo ""
    echo "=== Golang Service Logs ==="
    docker-compose -f docker-compose.go.yml logs go-app 2>/dev/null || echo "No Golang service running"
    
    echo ""
    echo "=== Node.js Service Logs ==="
    docker-compose -f docker-compose.node.yml logs node-app 2>/dev/null || echo "No Node.js service running"
    
    echo ""
    echo "=== Database Logs ==="
    docker-compose -f docker-compose.go.yml logs postgres 2>/dev/null || echo "No database service running"
}

# Main execution
main() {
    check_docker
    
    case "${1:-help}" in
        golang)
            test_golang
        ;;
        nodejs)
            test_nodejs
        ;;
        health)
            check_health
        ;;
        clean)
            cleanup
        ;;
        logs)
            show_logs
        ;;
        help|--help|-h)
            show_usage
        ;;
        *)
            print_error "Unknown option: $1"
            show_usage
            exit 1
        ;;
    esac
}

# Run main function
main "$@"