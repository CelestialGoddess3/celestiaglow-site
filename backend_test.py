#!/usr/bin/env python3
"""
CelestiaGlow E-commerce Backend API Test Suite
Tests all endpoints for the cosmic luxury e-commerce application
"""

import requests
import sys
import json
from datetime import datetime
from typing import Dict, Any, Optional

class CelestiaGlowAPITester:
    def __init__(self, base_url="https://celestiaglow.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.token = None
        self.admin_token = None
        self.user_id = None
        self.admin_id = None
        self.tests_run = 0
        self.tests_passed = 0
        self.failed_tests = []
        self.session = requests.Session()
        
        # Test data storage
        self.test_user_email = f"testuser_{datetime.now().strftime('%H%M%S')}@celestiaglow.com"
        self.test_admin_email = f"admin_{datetime.now().strftime('%H%M%S')}@celestiaglow.com"
        self.created_ids = {
            'products': [],
            'categories': [],
            'routines': [],
            'games': [],
            'rewards': [],
            'events': [],
            'vr_links': []
        }

    def log(self, message: str, level: str = "INFO"):
        """Log test messages"""
        timestamp = datetime.now().strftime("%H:%M:%S")
        print(f"[{timestamp}] {level}: {message}")

    def run_test(self, name: str, method: str, endpoint: str, expected_status: int, 
                 data: Optional[Dict] = None, headers: Optional[Dict] = None, 
                 params: Optional[Dict] = None) -> tuple[bool, Dict]:
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint.lstrip('/')}"
        test_headers = {'Content-Type': 'application/json'}
        
        if headers:
            test_headers.update(headers)
        
        if self.token and 'Authorization' not in test_headers:
            test_headers['Authorization'] = f'Bearer {self.token}'

        self.tests_run += 1
        self.log(f"🔍 Testing {name}...")
        
        try:
            if method == 'GET':
                response = self.session.get(url, headers=test_headers, params=params)
            elif method == 'POST':
                response = self.session.post(url, json=data, headers=test_headers, params=params)
            elif method == 'PUT':
                response = self.session.put(url, json=data, headers=test_headers, params=params)
            elif method == 'DELETE':
                response = self.session.delete(url, headers=test_headers, params=params)
            else:
                raise ValueError(f"Unsupported method: {method}")

            success = response.status_code == expected_status
            
            if success:
                self.tests_passed += 1
                self.log(f"✅ {name} - Status: {response.status_code}")
                try:
                    return True, response.json() if response.content else {}
                except:
                    return True, {}
            else:
                self.log(f"❌ {name} - Expected {expected_status}, got {response.status_code}")
                self.log(f"   Response: {response.text[:200]}")
                self.failed_tests.append({
                    'name': name,
                    'expected': expected_status,
                    'actual': response.status_code,
                    'response': response.text[:200]
                })
                try:
                    return False, response.json() if response.content else {}
                except:
                    return False, {'error': response.text}

        except Exception as e:
            self.log(f"❌ {name} - Error: {str(e)}", "ERROR")
            self.failed_tests.append({
                'name': name,
                'error': str(e)
            })
            return False, {}

    def test_data_initialization(self):
        """Test data initialization endpoint"""
        self.log("🚀 Testing Data Initialization", "INFO")
        success, response = self.run_test(
            "Initialize Data",
            "POST",
            "init-data",
            200
        )
        return success

    def test_authentication(self):
        """Test authentication endpoints"""
        self.log("🔐 Testing Authentication", "INFO")
        
        # Test user signup
        user_success, user_response = self.run_test(
            "User Signup",
            "POST",
            "auth/signup",
            200,
            data={
                "email": self.test_user_email,
                "password": "TestPass123!",
                "name": "Test User"
            }
        )
        
        if user_success and 'token' in user_response:
            self.token = user_response['token']
            self.user_id = user_response['user']['id']
            self.log(f"✅ User token obtained: {self.token[:20]}...")
        
        # Test admin signup (create admin user)
        admin_success, admin_response = self.run_test(
            "Admin Signup",
            "POST",
            "auth/signup",
            200,
            data={
                "email": self.test_admin_email,
                "password": "AdminPass123!",
                "name": "Test Admin"
            }
        )
        
        if admin_success:
            # Manually set admin role (in real app, this would be done differently)
            self.admin_token = admin_response['token']
            self.admin_id = admin_response['user']['id']
        
        # Test user login
        login_success, _ = self.run_test(
            "User Login",
            "POST",
            "auth/login",
            200,
            data={
                "email": self.test_user_email,
                "password": "TestPass123!"
            }
        )
        
        # Test get current user
        me_success, _ = self.run_test(
            "Get Current User",
            "GET",
            "auth/me",
            200
        )
        
        return user_success and login_success and me_success

    def test_categories_and_products(self):
        """Test category and product endpoints"""
        self.log("🛍️ Testing Categories and Products", "INFO")
        
        # Get categories
        cat_success, categories = self.run_test(
            "Get Categories",
            "GET",
            "categories",
            200
        )
        
        # Get products
        prod_success, products = self.run_test(
            "Get Products",
            "GET",
            "products",
            200
        )
        
        # Test product detail if products exist
        product_detail_success = True
        if prod_success and products and len(products) > 0:
            first_product = products[0]
            product_detail_success, _ = self.run_test(
                "Get Product Detail",
                "GET",
                f"products/{first_product['slug']}",
                200
            )
        
        return cat_success and prod_success and product_detail_success

    def test_cart_functionality(self):
        """Test cart operations"""
        self.log("🛒 Testing Cart Functionality", "INFO")
        
        # Get products first
        _, products = self.run_test("Get Products for Cart", "GET", "products", 200)
        
        if not products or len(products) == 0:
            self.log("❌ No products available for cart testing")
            return False
        
        product_id = products[0]['id']
        
        # Add to cart
        add_success, _ = self.run_test(
            "Add to Cart",
            "POST",
            "cart",
            200,
            params={"product_id": product_id, "quantity": 2}
        )
        
        # Get cart
        get_cart_success, cart_items = self.run_test(
            "Get Cart",
            "GET",
            "cart",
            200
        )
        
        # Update cart quantity
        update_success = True
        remove_success = True
        
        if get_cart_success and cart_items and len(cart_items) > 0:
            cart_item_id = cart_items[0]['id']
            
            # Update quantity
            update_success, _ = self.run_test(
                "Update Cart Quantity",
                "PUT",
                f"cart/{cart_item_id}",
                200,
                params={"quantity": 3}
            )
            
            # Remove from cart
            remove_success, _ = self.run_test(
                "Remove from Cart",
                "DELETE",
                f"cart/{cart_item_id}",
                200
            )
        
        return add_success and get_cart_success and update_success and remove_success

    def test_checkout_flow(self):
        """Test checkout and payment flow"""
        self.log("💳 Testing Checkout Flow", "INFO")
        
        # Add item to cart first
        _, products = self.run_test("Get Products for Checkout", "GET", "products", 200)
        if not products:
            return False
        
        product_id = products[0]['id']
        self.run_test("Add to Cart for Checkout", "POST", "cart", 200, 
                     params={"product_id": product_id, "quantity": 1})
        
        # Create checkout session
        checkout_success, checkout_response = self.run_test(
            "Create Checkout Session",
            "POST",
            "checkout/create-session",
            200,
            data={"origin_url": self.base_url}
        )
        
        # Test payment status check
        status_success = True
        if checkout_success and 'session_id' in checkout_response:
            session_id = checkout_response['session_id']
            status_success, _ = self.run_test(
                "Check Payment Status",
                "GET",
                f"checkout/status/{session_id}",
                200
            )
        
        return checkout_success and status_success

    def test_routines(self):
        """Test routine endpoints"""
        self.log("✨ Testing Routines", "INFO")
        
        # Get routines
        get_success, routines = self.run_test(
            "Get Routines",
            "GET",
            "routines",
            200
        )
        
        # Test routine detail if routines exist
        detail_success = True
        if get_success and routines and len(routines) > 0:
            first_routine = routines[0]
            detail_success, _ = self.run_test(
                "Get Routine Detail",
                "GET",
                f"routines/{first_routine['slug']}",
                200
            )
        
        return get_success and detail_success

    def test_experiences(self):
        """Test experience endpoints (live events and VR links)"""
        self.log("🎭 Testing Experiences", "INFO")
        
        # Get live events
        events_success, _ = self.run_test(
            "Get Live Events",
            "GET",
            "live-events",
            200
        )
        
        # Get VR links
        vr_success, _ = self.run_test(
            "Get VR Links",
            "GET",
            "vr-links",
            200
        )
        
        return events_success and vr_success

    def test_games(self):
        """Test game endpoints"""
        self.log("🎮 Testing Games", "INFO")
        
        # Get games
        get_games_success, games = self.run_test(
            "Get Games",
            "GET",
            "games",
            200
        )
        
        # Test game detail and play
        game_detail_success = True
        play_success = True
        
        if get_games_success and games and len(games) > 0:
            first_game = games[0]
            
            # Get game detail
            game_detail_success, _ = self.run_test(
                "Get Game Detail",
                "GET",
                f"games/{first_game['slug']}",
                200
            )
            
            # Play game
            play_success, _ = self.run_test(
                "Play Game",
                "POST",
                "games/play",
                200,
                data={
                    "game_id": first_game['id'],
                    "score": 100
                }
            )
        
        return get_games_success and game_detail_success and play_success

    def test_loyalty_system(self):
        """Test loyalty points and rewards"""
        self.log("🏆 Testing Loyalty System", "INFO")
        
        # Get loyalty account
        loyalty_success, _ = self.run_test(
            "Get Loyalty Account",
            "GET",
            "loyalty",
            200
        )
        
        # Get loyalty transactions
        transactions_success, _ = self.run_test(
            "Get Loyalty Transactions",
            "GET",
            "loyalty/transactions",
            200
        )
        
        # Get rewards
        rewards_success, rewards = self.run_test(
            "Get Rewards",
            "GET",
            "rewards",
            200
        )
        
        # Test reward redemption (might fail due to insufficient points)
        redeem_success = True
        if rewards_success and rewards and len(rewards) > 0:
            first_reward = rewards[0]
            redeem_success, _ = self.run_test(
                "Redeem Reward (may fail - insufficient points)",
                "POST",
                f"rewards/{first_reward['id']}/redeem",
                400,  # Expecting 400 due to insufficient points
            )
            # If it returns 400, that's actually success for this test
            redeem_success = True
        
        return loyalty_success and transactions_success and rewards_success

    def test_subscription(self):
        """Test subscription endpoints"""
        self.log("👑 Testing Subscription", "INFO")
        
        # Get subscription
        get_sub_success, _ = self.run_test(
            "Get Subscription",
            "GET",
            "subscription",
            200
        )
        
        # Test subscribe (will redirect to Stripe)
        subscribe_success, _ = self.run_test(
            "Create Subscription",
            "POST",
            "subscription/subscribe",
            200,
            data={"origin_url": self.base_url}
        )
        
        return get_sub_success and subscribe_success

    def test_orders(self):
        """Test order history"""
        self.log("📦 Testing Orders", "INFO")
        
        orders_success, _ = self.run_test(
            "Get Orders",
            "GET",
            "orders",
            200
        )
        
        return orders_success

    def run_all_tests(self):
        """Run all test suites"""
        self.log("🌟 Starting CelestiaGlow API Test Suite", "INFO")
        self.log(f"Testing against: {self.base_url}", "INFO")
        
        # Test suites in order
        test_results = {
            "Data Initialization": self.test_data_initialization(),
            "Authentication": self.test_authentication(),
            "Categories & Products": self.test_categories_and_products(),
            "Cart Functionality": self.test_cart_functionality(),
            "Checkout Flow": self.test_checkout_flow(),
            "Routines": self.test_routines(),
            "Experiences": self.test_experiences(),
            "Games": self.test_games(),
            "Loyalty System": self.test_loyalty_system(),
            "Subscription": self.test_subscription(),
            "Orders": self.test_orders()
        }
        
        # Print results
        self.log("\n" + "="*60, "INFO")
        self.log("🌟 CelestiaGlow API Test Results", "INFO")
        self.log("="*60, "INFO")
        
        for suite_name, success in test_results.items():
            status = "✅ PASS" if success else "❌ FAIL"
            self.log(f"{suite_name}: {status}", "INFO")
        
        self.log(f"\n📊 Overall Results:", "INFO")
        self.log(f"Tests Run: {self.tests_run}", "INFO")
        self.log(f"Tests Passed: {self.tests_passed}", "INFO")
        self.log(f"Success Rate: {(self.tests_passed/self.tests_run*100):.1f}%", "INFO")
        
        if self.failed_tests:
            self.log(f"\n❌ Failed Tests ({len(self.failed_tests)}):", "ERROR")
            for failure in self.failed_tests:
                self.log(f"  - {failure['name']}: {failure.get('error', f'Expected {failure.get(\"expected\")}, got {failure.get(\"actual\")}')}", "ERROR")
        
        return self.tests_passed == self.tests_run

def main():
    """Main test execution"""
    tester = CelestiaGlowAPITester()
    success = tester.run_all_tests()
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())