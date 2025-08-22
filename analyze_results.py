#!/usr/bin/env python3
"""
Performance Analysis Script for Golang vs Node.js Benchmark Results
Analyzes JMeter .jtl files and generates comprehensive performance reports
"""

import csv
import os
import sys
import statistics
from datetime import datetime
from pathlib import Path


class PerformanceAnalyzer:
    def __init__(self, results_dir="reports"):
        self.results_dir = Path(results_dir)
        self.go_results = self.results_dir / "golang_results.jtl"
        self.node_results = self.results_dir / "nodejs_results.jtl"

    def parse_jtl_file(self, file_path):
        """Parse JMeter .jtl file and extract performance metrics"""
        if not file_path.exists():
            print(f"Error: Results file not found: {file_path}")
            return None

        results = {
            'total_requests': 0,
            'successful_requests': 0,
            'failed_requests': 0,
            'response_times': [],
            'throughput': 0,
            'error_rate': 0,
            'min_response_time': 0,
            'max_response_time': 0,
            'avg_response_time': 0,
            'median_response_time': 0,
            'p95_response_time': 0,
            'p99_response_time': 0
        }

        try:
            with open(file_path, 'r') as csvfile:
                reader = csv.DictReader(csvfile)

                for row in reader:
                    results['total_requests'] += 1

                    # Check if request was successful
                    if row.get('success', 'true').lower() == 'true':
                        results['successful_requests'] += 1
                        # Parse response time
                        try:
                            response_time = float(row.get('elapsed', 0))
                            results['response_times'].append(response_time)
                        except ValueError:
                            pass
                    else:
                        results['failed_requests'] += 1

                # Calculate statistics
                if results['response_times']:
                    results['response_times'].sort()
                    results['min_response_time'] = min(
                        results['response_times'])
                    results['max_response_time'] = max(
                        results['response_times'])
                    results['avg_response_time'] = statistics.mean(
                        results['response_times'])
                    results['median_response_time'] = statistics.median(
                        results['response_times'])

                    # Calculate percentiles
                    if len(results['response_times']) >= 20:
                        p95_idx = int(len(results['response_times']) * 0.95)
                        p99_idx = int(len(results['response_times']) * 0.99)
                        results['p95_response_time'] = results['response_times'][p95_idx]
                        results['p99_response_time'] = results['response_times'][p99_idx]

                # Calculate error rate
                if results['total_requests'] > 0:
                    results['error_rate'] = (
                        results['failed_requests'] / results['total_requests']) * 100

                # Calculate throughput (requests per second)
                # Assuming test duration is roughly 1 minute based on JMeter configuration
                results['throughput'] = results['successful_requests'] / 60.0

        except Exception as e:
            print(f"Error parsing {file_path}: {e}")
            return None

        return results

    def generate_detailed_report(self):
        """Generate a detailed performance comparison report"""
        print("Analyzing performance results...")

        go_data = self.parse_jtl_file(self.go_results)
        node_data = self.parse_jtl_file(self.node_results)

        if not go_data or not node_data:
            print("Cannot generate report: missing data")
            return

        report_file = self.results_dir / "detailed_performance_report.txt"

        with open(report_file, 'w') as f:
            f.write(self._format_report(go_data, node_data))

        print(f"Detailed report generated: {report_file}")
        self._print_summary(go_data, node_data)

    def _format_report(self, go_data, node_data):
        """Format the detailed report"""
        report = f"""
================================================================================
                    DETAILED PERFORMANCE BENCHMARK REPORT
                    Golang vs Node.js KPI Management System
================================================================================

Test Date: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}
Test Environment: Docker containers with PostgreSQL 15
JMeter Test Plan: User Management + KPI Operations

================================================================================
                                GOLANG RESULTS
================================================================================

Request Statistics:
  Total Requests: {go_data['total_requests']:,}
  Successful Requests: {go_data['successful_requests']:,}
  Failed Requests: {go_data['failed_requests']:,}
  Success Rate: {100 - go_data['error_rate']:.2f}%
  Error Rate: {go_data['error_rate']:.2f}%

Response Time Metrics (ms):
  Minimum: {go_data['min_response_time']:.2f}
  Maximum: {go_data['max_response_time']:.2f}
  Average: {go_data['avg_response_time']:.2f}
  Median: {go_data['median_response_time']:.2f}
  P95: {go_data['p95_response_time']:.2f}
  P99: {go_data['p99_response_time']:.2f}

Performance Metrics:
  Throughput: {go_data['throughput']:.2f} req/sec

================================================================================
                               NODE.JS RESULTS
================================================================================

Request Statistics:
  Total Requests: {node_data['total_requests']:,}
  Successful Requests: {node_data['successful_requests']:,}
  Failed Requests: {node_data['failed_requests']:,}
  Success Rate: {100 - node_data['error_rate']:.2f}%
  Error Rate: {node_data['error_rate']:.2f}%

Response Time Metrics (ms):
  Minimum: {node_data['min_response_time']:.2f}
  Maximum: {node_data['max_response_time']:.2f}
  Average: {node_data['avg_response_time']:.2f}
  Median: {node_data['median_response_time']:.2f}
  P95: {node_data['p95_response_time']:.2f}
  P99: {node_data['p99_response_time']:.2f}

Performance Metrics:
  Throughput: {node_data['throughput']:.2f} req/sec

================================================================================
                              PERFORMANCE COMPARISON
================================================================================

Response Time Comparison:
  Average Response Time:
    Golang: {go_data['avg_response_time']:.2f} ms
    Node.js: {node_data['avg_response_time']:.2f} ms
    Difference: {abs(go_data['avg_response_time'] - node_data['avg_response_time']):.2f} ms
    {'Golang is FASTER' if go_data['avg_response_time'] < node_data['avg_response_time'] else 'Node.js is FASTER'}

  Median Response Time:
    Golang: {go_data['median_response_time']:.2f} ms
    Node.js: {node_data['median_response_time']:.2f} ms
    Difference: {abs(go_data['median_response_time'] - node_data['median_response_time']):.2f} ms

  P95 Response Time:
    Golang: {go_data['p95_response_time']:.2f} ms
    Node.js: {node_data['p95_response_time']:.2f} ms
    Difference: {abs(go_data['p95_response_time'] - node_data['p95_response_time']):.2f} ms

Throughput Comparison:
  Golang: {go_data['throughput']:.2f} req/sec
  Node.js: {node_data['throughput']:.2f} req/sec
  Difference: {abs(go_data['throughput'] - node_data['throughput']):.2f} req/sec
  {'Golang has HIGHER throughput' if go_data['throughput'] > node_data['throughput'] else 'Node.js has HIGHER throughput'}

Reliability Comparison:
  Golang Success Rate: {100 - go_data['error_rate']:.2f}%
  Node.js Success Rate: {100 - node_data['error_rate']:.2f}%
  {'Golang is MORE reliable' if go_data['error_rate'] < node_data['error_rate'] else 'Node.js is MORE reliable'}

================================================================================
                                RECOMMENDATIONS
================================================================================

Based on the performance test results:

1. Response Time Performance:
   - {'Golang shows better response time performance' if go_data['avg_response_time'] < node_data['avg_response_time'] else 'Node.js shows better response time performance'}
   - {'Consider Golang for latency-sensitive applications' if go_data['avg_response_time'] < node_data['avg_response_time'] else 'Consider Node.js for latency-sensitive applications'}

2. Throughput Performance:
   - {'Golang handles higher request volumes' if go_data['throughput'] > node_data['throughput'] else 'Node.js handles higher request volumes'}
   - {'Consider Golang for high-traffic scenarios' if go_data['throughput'] > node_data['throughput'] else 'Consider Node.js for high-traffic scenarios'}

3. Reliability:
   - {'Golang provides better reliability' if go_data['error_rate'] < node_data['error_rate'] else 'Node.js provides better reliability'}
   - {'Consider Golang for mission-critical applications' if go_data['error_rate'] < node_data['error_rate'] else 'Consider Node.js for mission-critical applications'}

================================================================================
                                TECHNICAL NOTES
================================================================================

Test Configuration:
- JMeter Version: 5.6.3
- Test Duration: ~1 minute per application
- Concurrent Users: 50 (User Management) + 30 (KPI Operations)
- Test Loops: 10 (User Management) + 5 (KPI Operations)
- Database: PostgreSQL 15 in Docker containers

Test Scenarios:
1. User Registration (POST /register)
2. User Login (POST /login)  
3. KPI Retrieval (GET /kpis)

Environment:
- Both applications run in isolated Docker containers
- Same database configuration and data
- Sequential testing to ensure fair comparison
- Resource isolation prevents interference

================================================================================
"""
        return report

    def _print_summary(self, go_data, node_data):
        """Print a summary of the results to console"""
        print("\n" + "="*80)
        print("PERFORMANCE BENCHMARK SUMMARY")
        print("="*80)

        print(f"\nGolang Results:")
        print(f"  Avg Response Time: {go_data['avg_response_time']:.2f} ms")
        print(f"  Throughput: {go_data['throughput']:.2f} req/sec")
        print(f"  Success Rate: {100 - go_data['error_rate']:.2f}%")

        print(f"\nNode.js Results:")
        print(f"  Avg Response Time: {node_data['avg_response_time']:.2f} ms")
        print(f"  Throughput: {node_data['throughput']:.2f} req/sec")
        print(f"  Success Rate: {100 - node_data['error_rate']:.2f}%")

        print(f"\nWinner:")
        if go_data['avg_response_time'] < node_data['avg_response_time']:
            print(f"  🏆 Golang wins in Response Time!")
        else:
            print(f"  🏆 Node.js wins in Response Time!")

        if go_data['throughput'] > node_data['throughput']:
            print(f"  🏆 Golang wins in Throughput!")
        else:
            print(f"  🏆 Node.js wins in Throughput!")

        print("="*80)


def main():
    """Main function"""
    analyzer = PerformanceAnalyzer()
    analyzer.generate_detailed_report()


if __name__ == "__main__":
    main()
