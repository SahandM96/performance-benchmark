#!/bin/bash

# Performance Benchmarking Script for Golang vs Node.js KPI Management System
# This script runs performance tests on both applications sequentially

set -e  # Exit on any error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
JMETER_VERSION="5.6.3"
JMETER_DOWNLOAD_URL="https://archive.apache.org/dist/jmeter/binaries/apache-jmeter-${JMETER_VERSION}.tgz"
JMETER_DIR="apache-jmeter-${JMETER_VERSION}"
TEST_PLAN="jmeter-tests/test-plan.jmx"
RESULTS_DIR="reports"
WAIT_TIME=30  # Time to wait for services to be ready

# Function to print colored output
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

# Function to check if Docker is running
check_docker() {
    if ! docker info > /dev/null 2>&1; then
        print_error "Docker is not running. Please start Docker and try again."
        exit 1
    fi
    print_success "Docker is running"
}

# Function to check if JMeter is available
check_jmeter() {
    if [ ! -d "$JMETER_DIR" ]; then
        print_warning "JMeter not found. Downloading JMeter ${JMETER_VERSION}..."
        download_jmeter
    fi
    
    if [ ! -f "$JMETER_DIR/bin/jmeter" ]; then
        print_error "JMeter binary not found in $JMETER_DIR/bin/"
        exit 1
    fi
    print_success "JMeter is available"
}

# Function to download JMeter
download_jmeter() {
    print_status "Downloading JMeter ${JMETER_VERSION}..."
    curl -L "$JMETER_DOWNLOAD_URL" -o jmeter.tgz
    tar -xzf jmeter.tgz
    rm jmeter.tgz
    print_success "JMeter downloaded and extracted"
}

# Function to create results directory
create_results_dir() {
    mkdir -p "$RESULTS_DIR"
    print_success "Results directory created: $RESULTS_DIR"
}

# Function to wait for service to be ready
wait_for_service() {
    local service_name=$1
    local max_attempts=30
    local attempt=1
    
    print_status "Waiting for $service_name to be ready..."
    
    while [ $attempt -le $max_attempts ]; do
        if curl -s http://localhost:8080/health > /dev/null 2>&1; then
            print_success "$service_name is ready!"
            return 0
        fi
        
        print_status "Attempt $attempt/$max_attempts: $service_name not ready yet, waiting..."
        sleep 2
        attempt=$((attempt + 1))
    done
    
    print_error "$service_name failed to start within expected time"
    return 1
}

# Function to run JMeter tests
run_jmeter_tests() {
    local app_name=$1
    local results_file="$RESULTS_DIR/${app_name}_results.jtl"
    local log_file="$RESULTS_DIR/${app_name}_jmeter.log"
    
    print_status "Running JMeter tests for $app_name..."
    
    # Run JMeter in non-GUI mode
    "$JMETER_DIR/bin/jmeter" \
    -n \
    -t "$TEST_PLAN" \
    -l "$results_file" \
    -j "$log_file" \
    -Jhost=localhost \
    -Jport=8080 \
    -Jprotocol=http
    
    if [ $? -eq 0 ]; then
        print_success "JMeter tests completed for $app_name"
        print_status "Results saved to: $results_file"
        print_status "Log saved to: $log_file"
    else
        print_error "JMeter tests failed for $app_name"
        return 1
    fi
}

# Function to test Golang application
test_golang() {
    print_status "Starting tests for Golang application..."
    
    # Start services
    print_status "Starting Golang services..."
    docker-compose -f docker-compose.go.yml up -d --build
    
    # Show service status
    print_status "Service status:"
    docker-compose -f docker-compose.go.yml ps
    
    # Wait for service to be ready
    if wait_for_service "Golang app"; then
        # Run JMeter tests
        run_jmeter_tests "golang"
    else
        print_error "Golang service failed to start properly"
        docker-compose -f docker-compose.go.yml logs go-app
        return 1
    fi
    
    # Stop services
    print_status "Stopping Golang services..."
    docker-compose -f docker-compose.go.yml down
    
    print_success "Golang testing completed"
}

# Function to test Node.js application
test_nodejs() {
    print_status "Starting tests for Node.js application..."
    
    # Start services
    print_status "Starting Node.js services..."
    docker-compose -f docker-compose.node.yml up -d --build
    
    # Show service status
    print_status "Service status:"
    docker-compose -f docker-compose.node.yml ps
    
    # Wait for service to be ready
    if wait_for_service "Node.js app"; then
        # Run JMeter tests
        run_jmeter_tests "nodejs"
    else
        print_error "Node.js service failed to start properly"
        docker-compose -f docker-compose.node.yml logs node-app
        return 1
    fi
    
    # Stop services
    print_status "Stopping Node.js services..."
    docker-compose -f docker-compose.node.yml down
    
    print_success "Node.js testing completed"
}

# Function to generate performance report
generate_report() {
    print_status "Generating performance comparison report..."
    
    local go_results="$RESULTS_DIR/golang_results.jtl"
    local node_results="$RESULTS_DIR/nodejs_results.jtl"
    local report_file="$RESULTS_DIR/performance_report.txt"
    
    if [ ! -f "$go_results" ] || [ ! -f "$node_results" ]; then
        print_error "Test result files not found. Cannot generate report."
        return 1
    fi
    
    # Create a simple text report
    cat > "$report_file" << EOF
================================================================================
                    PERFORMANCE BENCHMARK REPORT
                    Golang vs Node.js KPI System
================================================================================

Test Date: $(date)
Test Environment: Docker containers with PostgreSQL 15

================================================================================
                                TEST RESULTS
================================================================================

GOLANG APPLICATION:
$(grep -E "^[0-9]+," "$go_results" | tail -1 | awk -F',' '{print "Total Requests:", $3, "\nAverage Response Time:", $4 "ms", "\nThroughput:", $3/60 " req/sec"}')

NODE.JS APPLICATION:
$(grep -E "^[0-9]+," "$node_results" | tail -1 | awk -F',' '{print "Total Requests:", $3, "\nAverage Response Time:", $4 "ms", "\nThroughput:", $3/60 " req/sec"}')

================================================================================
                              DETAILED ANALYSIS
================================================================================

Golang Results File: $go_results
Node.js Results File: $node_results

To view detailed results:
1. Open JMeter GUI: $JMETER_DIR/bin/jmeter
2. Load the test plan: $TEST_PLAN
3. Open results files in View Results Tree or Aggregate Report

================================================================================
EOF
    
    print_success "Performance report generated: $report_file"
    cat "$report_file"
}

# Function to cleanup
cleanup() {
    print_status "Cleaning up..."
    
    # Stop any running containers
    docker-compose -f docker-compose.go.yml down 2>/dev/null || true
    docker-compose -f docker-compose.node.yml down 2>/dev/null || true
    
    # Remove test containers and volumes
    docker system prune -f > /dev/null 2>&1 || true
    
    print_success "Cleanup completed"
}

# Main execution
main() {
    print_status "Starting Performance Benchmark Suite..."
    print_status "=========================================="
    
    # Pre-flight checks
    check_docker
    check_jmeter
    create_results_dir
    
    # Set trap for cleanup on exit
    trap cleanup EXIT
    
    # Run tests
    test_golang
    test_nodejs
    
    # Generate report
    generate_report
    
    print_success "Performance benchmarking completed successfully!"
    print_status "Check the $RESULTS_DIR directory for detailed results."
}

# Run main function
main "$@"