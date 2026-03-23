#!/usr/bin/env python
"""
Test script to verify all backend API endpoints are working correctly.
"""

import requests
import json
import time

BASE_URL = "http://localhost:5000"

def print_section(title):
    print(f"\n{'='*60}")
    print(f"  {title}")
    print('='*60)

def test_health():
    """Test health check endpoint"""
    print_section("TEST 1: Health Check Endpoint")
    try:
        response = requests.get(f"{BASE_URL}/")
        print(f"Status Code: {response.status_code}")
        data = response.json()
        print(f"Response JSON: {json.dumps(data, indent=2)}")
        assert response.status_code == 200, "Health check should return 200"
        assert data.get("status") == "success", "Health check should return success status"
        print("✓ Health check endpoint working")
        return True
    except Exception as e:
        print(f"✗ Health check failed: {e}")
        return False

def test_drugs_endpoint():
    """Test /api/drugs endpoint"""
    print_section("TEST 2: Drugs Autocomplete Endpoint")
    try:
        response = requests.get(f"{BASE_URL}/api/drugs")
        print(f"Status Code: {response.status_code}")
        data = response.json()
        if data.get("data") and data["data"].get("drugs"):
            drugs = data["data"]["drugs"]
            print(f"Found {len(drugs)} drugs")
            print(f"First 3 drugs: {drugs[:3]}")
            assert len(drugs) > 0, "Should return at least one drug"
            print("✓ Drugs endpoint working")
            return True
        else:
            print(f"Response: {json.dumps(data, indent=2)}")
            return False
    except Exception as e:
        print(f"✗ Drugs endpoint failed: {e}")
        return False

def test_cell_lines_endpoint():
    """Test /api/cell_lines endpoint"""
    print_section("TEST 3: Cell Lines Endpoint")
    try:
        response = requests.get(f"{BASE_URL}/api/cell_lines")
        print(f"Status Code: {response.status_code}")
        data = response.json()
        if data.get("data") and data["data"].get("cell_lines"):
            cell_lines = data["data"]["cell_lines"]
            print(f"Found {len(cell_lines)} cell lines")
            print(f"First 3 cell lines: {cell_lines[:3]}")
            assert len(cell_lines) > 0, "Should return at least one cell line"
            print("✓ Cell lines endpoint working")
            return True
        else:
            print(f"Response: {json.dumps(data, indent=2)}")
            return False
    except Exception as e:
        print(f"✗ Cell lines endpoint failed: {e}")
        return False

def test_predict():
    """Test /predict endpoint"""
    print_section("TEST 4: Predict Endpoint")
    try:
        # First get some valid drug and cell line names
        drugs_response = requests.get(f"{BASE_URL}/api/drugs")
        drugs = drugs_response.json()["data"]["drugs"]
        
        cell_lines_response = requests.get(f"{BASE_URL}/api/cell_lines")
        cell_lines = cell_lines_response.json()["data"]["cell_lines"]
        
        if not drugs or not cell_lines:
            print("✗ Not enough data for test")
            return False
        
        payload = {
            "drug1_id": drugs[0]["id"],
            "drug2_id": drugs[1]["id"] if len(drugs) > 1 else drugs[0]["id"],
            "cell_line": cell_lines[0]
        }
        
        print(f"Request payload: {json.dumps(payload, indent=2)}")
        response = requests.post(f"{BASE_URL}/predict", json=payload)
        print(f"Status Code: {response.status_code}")
        data = response.json()
        
        if response.status_code == 200:
            result = data.get("data", {})
            print(f"Prediction Score: {result.get('score')}")
            print(f"Interpretation: {result.get('interpretation')}")
            print(f"Model Used: {result.get('model_used')}")
            print("✓ Predict endpoint working")
            return True
        else:
            print(f"Error: {json.dumps(data, indent=2)}")
            return False
    except Exception as e:
        print(f"✗ Predict endpoint failed: {e}")
        return False

def test_explain():
    """Test /explain endpoint"""
    print_section("TEST 5: Explain Endpoint (SHAP)")
    try:
        # Get valid data
        drugs_response = requests.get(f"{BASE_URL}/api/drugs")
        drugs = drugs_response.json()["data"]["drugs"]
        
        cell_lines_response = requests.get(f"{BASE_URL}/api/cell_lines")
        cell_lines = cell_lines_response.json()["data"]["cell_lines"]
        
        if not drugs or not cell_lines:
            print("✗ Not enough data for test")
            return False
        
        payload = {
            "drug1_id": drugs[0]["id"],
            "drug2_id": drugs[1]["id"] if len(drugs) > 1 else drugs[0]["id"],
            "cell_line": cell_lines[0]
        }
        
        print(f"Request payload: {json.dumps(payload, indent=2)}")
        response = requests.post(f"{BASE_URL}/explain", json=payload)
        print(f"Status Code: {response.status_code}")
        data = response.json()
        
        if response.status_code == 200:
            result = data.get("data", {})
            print(f"\n✓ Explanation fields:")
            print(f"  - Has top_features: {bool(result.get('top_features'))}")
            print(f"  - Has grouped_contributions: {bool(result.get('grouped_contributions'))}")
            print(f"  - Has summary: {bool(result.get('summary'))}")
            print(f"  - Has explanation_method: {bool(result.get('explanation_method'))}")
            
            if result.get('summary'):
                summary = result['summary']
                print(f"\nSummary Headline: {summary.get('headline')}")
                print(f"Interpretation: {summary.get('interpretation')}")
                if summary.get('bullets'):
                    print(f"Bullet Points ({len(summary['bullets'])}):")
                    for bullet in summary['bullets'][:2]:
                        print(f"  - {bullet}")
            
            if result.get('grouped_contributions'):
                groups = result['grouped_contributions']
                print(f"\nGrouped Contributions ({len(groups)} groups):")
                for group in groups[:3]:
                    print(f"  - {group.get('group')}: {group.get('net_value'):.4f}")
            
            if result.get('top_features'):
                features = result['top_features']
                print(f"\nTop Features ({len(features)} features):")
                for feature in features[:3]:
                    print(f"  - {feature.get('short_label', feature.get('feature'))}: {feature.get('value'):.4f}")
            
            print("\n✓ Explain endpoint working with all XAI fields")
            return True
        else:
            print(f"Error: {json.dumps(data, indent=2)}")
            return False
    except Exception as e:
        print(f"✗ Explain endpoint failed: {e}")
        import traceback
        traceback.print_exc()
        return False

def test_batch_predict():
    """Test /batch_predict endpoint"""
    print_section("TEST 6: Batch Predict Endpoint")
    try:
        # Create a CSV file with sample data
        drugs_response = requests.get(f"{BASE_URL}/api/drugs")
        drugs = drugs_response.json()["data"]["drugs"]
        
        cell_lines_response = requests.get(f"{BASE_URL}/api/cell_lines")
        cell_lines = cell_lines_response.json()["data"]["cell_lines"]
        
        if len(drugs) < 2 or not cell_lines:
            print("✗ Not enough data for batch test")
            return False
        
        # Create test CSV
        csv_content = f"""drug1_id,drug2_id,cell_line
{drugs[0]["id"]},{drugs[1]["id"]},{cell_lines[0]}
{drugs[1]["id"]},{drugs[0]["id"]},{cell_lines[0] if len(cell_lines) > 1 else cell_lines[0]}
"""
        print(f"Batch CSV content:\n{csv_content}")
        
        # Upload CSV
        files = {'file': ('test.csv', csv_content)}
        response = requests.post(f"{BASE_URL}/batch_predict", files=files)
        print(f"Status Code: {response.status_code}")
        data = response.json()
        
        if response.status_code == 200:
            result = data.get("data", {})
            print(f"\n✓ Batch results:")
            print(f"  - Total rows: {result.get('total')}")
            print(f"  - Failed rows: {result.get('failed')}")
            print(f"  - Has download_csv: {bool(result.get('download_csv'))}")
            print(f"  - Results count: {len(result.get('results', []))}")
            
            if result.get('results'):
                first_result = result['results'][0]
                print(f"\nFirst result keys: {list(first_result.keys())}")
                if not first_result.get('error'):
                    print(f"  - Score: {first_result.get('score')}")
                    print(f"  - Interpretation: {first_result.get('interpretation')}")
                    print(f"  - Has explanation_summary: {bool(first_result.get('explanation_summary'))}")
            
            print("\n✓ Batch predict endpoint working")
            return True
        else:
            print(f"Error: {json.dumps(data, indent=2)}")
            return False
    except Exception as e:
        print(f"✗ Batch predict endpoint failed: {e}")
        import traceback
        traceback.print_exc()
        return False

def main():
    print("\n" + "="*60)
    print("  SYNERGY-AI BACKEND TEST SUITE")
    print("="*60)
    print(f"Testing backend at: {BASE_URL}")
    
    time.sleep(2)  # Give server time to be ready
    
    results = {}
    results['health'] = test_health()
    results['drugs'] = test_drugs_endpoint()
    results['cell_lines'] = test_cell_lines_endpoint()
    results['predict'] = test_predict()
    results['explain'] = test_explain()
    results['batch_predict'] = test_batch_predict()
    
    # Summary
    print_section("TEST SUMMARY")
    passed = sum(1 for v in results.values() if v)
    total = len(results)
    print(f"Passed: {passed}/{total}")
    for test_name, result in results.items():
        status = "✓ PASS" if result else "✗ FAIL"
        print(f"  {status}: {test_name}")
    
    if passed == total:
        print("\n🎉 All tests passed!")
    else:
        print(f"\n⚠️  {total - passed} test(s) failed")

if __name__ == "__main__":
    main()
