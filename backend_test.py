#!/usr/bin/env python3
"""
Backend API Testing for CelestialG & Lil Pants Animated Series Platform
Tests all CRUD operations for episodes, characters, and seeding functionality
"""

import requests
import sys
import json
from datetime import datetime
from typing import Dict, List, Any

class CelestialGAPITester:
    def __init__(self, base_url="https://toonverse-platform.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []
        self.created_episodes = []
        self.created_characters = []

    def log_test(self, name: str, success: bool, details: str = ""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name}")
        else:
            print(f"❌ {name} - {details}")
        
        self.test_results.append({
            "test": name,
            "success": success,
            "details": details
        })

    def run_test(self, name: str, method: str, endpoint: str, expected_status: int, 
                 data: Dict = None, headers: Dict = None) -> tuple:
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        if headers is None:
            headers = {'Content-Type': 'application/json'}

        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=10)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers, timeout=10)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers, timeout=10)
            else:
                raise ValueError(f"Unsupported method: {method}")

            success = response.status_code == expected_status
            response_data = {}
            
            try:
                response_data = response.json()
            except:
                response_data = {"raw_response": response.text}

            details = f"Status: {response.status_code}"
            if not success:
                details += f", Expected: {expected_status}, Response: {response.text[:200]}"

            self.log_test(name, success, details)
            return success, response_data

        except Exception as e:
            self.log_test(name, False, f"Error: {str(e)}")
            return False, {}

    def test_root_endpoint(self):
        """Test API root endpoint"""
        return self.run_test("API Root", "GET", "", 200)

    def test_seed_data(self):
        """Test seeding initial data"""
        success, response = self.run_test("Seed Data", "POST", "seed", 200)
        if success:
            print(f"   Seeded: {response.get('episodes', 0)} episodes, {response.get('characters', 0)} characters")
        return success, response

    def test_get_episodes(self):
        """Test getting all episodes"""
        success, response = self.run_test("Get All Episodes", "GET", "episodes", 200)
        if success and isinstance(response, list):
            print(f"   Found {len(response)} episodes")
            if len(response) > 0:
                episode = response[0]
                print(f"   First episode: '{episode.get('title', 'Unknown')}' (S{episode.get('season', '?')}E{episode.get('episode_number', '?')})")
        return success, response

    def test_get_characters(self):
        """Test getting all characters"""
        success, response = self.run_test("Get All Characters", "GET", "characters", 200)
        if success and isinstance(response, list):
            print(f"   Found {len(response)} characters")
            for char in response:
                print(f"   - {char.get('name', 'Unknown')}: {char.get('role', 'No role')}")
        return success, response

    def test_create_episode(self):
        """Test creating a new episode"""
        episode_data = {
            "title": "Test Episode - Cosmic Adventures",
            "episode_number": 99,
            "season": 1,
            "format": "Musical / Rap Freestyle",
            "audience": "All ages (clean language)",
            "style": "Afro-Indigenous • Painterly • Cinematic • Light comedy",
            "length": "~3–4 minutes",
            "description": "A test episode for API validation",
            "scenes": [
                {
                    "scene_number": 1,
                    "title": "Test Scene",
                    "visual": "Test visual description",
                    "camera": "Test camera direction",
                    "dialogue": [
                        {
                            "character": "CELESTIALG",
                            "line_type": "spoken",
                            "text": "This is a test line"
                        }
                    ]
                }
            ]
        }
        
        success, response = self.run_test("Create Episode", "POST", "episodes", 201, episode_data)
        if success and 'id' in response:
            self.created_episodes.append(response['id'])
            print(f"   Created episode ID: {response['id']}")
        return success, response

    def test_get_episode_by_id(self, episode_id: str):
        """Test getting a specific episode by ID"""
        success, response = self.run_test(f"Get Episode {episode_id[:8]}...", "GET", f"episodes/{episode_id}", 200)
        if success:
            print(f"   Episode: '{response.get('title', 'Unknown')}' with {len(response.get('scenes', []))} scenes")
        return success, response

    def test_update_episode(self, episode_id: str):
        """Test updating an episode"""
        update_data = {
            "title": "Updated Test Episode - Cosmic Adventures",
            "description": "Updated description for API validation"
        }
        
        success, response = self.run_test(f"Update Episode {episode_id[:8]}...", "PUT", f"episodes/{episode_id}", 200, update_data)
        if success:
            print(f"   Updated title: '{response.get('title', 'Unknown')}'")
        return success, response

    def test_delete_episode(self, episode_id: str):
        """Test deleting an episode"""
        success, response = self.run_test(f"Delete Episode {episode_id[:8]}...", "DELETE", f"episodes/{episode_id}", 200)
        if success:
            print(f"   Deleted episode successfully")
        return success, response

    def test_create_character(self):
        """Test creating a new character"""
        character_data = {
            "name": "Test Character",
            "full_name": "Test Character Full Name",
            "description": "A test character for API validation",
            "skin_tone": "Test skin tone",
            "hair_style": "Test hair style",
            "personality_traits": ["Test trait 1", "Test trait 2"],
            "role": "Test Role",
            "color_primary": "#FF0000",
            "color_secondary": "#00FF00",
            "quote": "Test quote",
            "rap_verse": "Test rap verse"
        }
        
        success, response = self.run_test("Create Character", "POST", "characters", 201, character_data)
        if success and 'id' in response:
            self.created_characters.append(response['id'])
            print(f"   Created character ID: {response['id']}")
        return success, response

    def test_get_character_by_id(self, character_id: str):
        """Test getting a specific character by ID"""
        success, response = self.run_test(f"Get Character {character_id[:8]}...", "GET", f"characters/{character_id}", 200)
        if success:
            print(f"   Character: '{response.get('name', 'Unknown')}' - {response.get('role', 'No role')}")
        return success, response

    def test_delete_character(self, character_id: str):
        """Test deleting a character"""
        success, response = self.run_test(f"Delete Character {character_id[:8]}...", "DELETE", f"characters/{character_id}", 200)
        if success:
            print(f"   Deleted character successfully")
        return success, response

    def test_episode_not_found(self):
        """Test 404 for non-existent episode"""
        fake_id = "non-existent-episode-id"
        success, response = self.run_test("Episode Not Found (404)", "GET", f"episodes/{fake_id}", 404)
        return success, response

    def test_character_not_found(self):
        """Test 404 for non-existent character"""
        fake_id = "non-existent-character-id"
        success, response = self.run_test("Character Not Found (404)", "GET", f"characters/{fake_id}", 404)
        return success, response

    def cleanup_test_data(self):
        """Clean up test data created during testing"""
        print("\n🧹 Cleaning up test data...")
        
        # Delete test episodes
        for episode_id in self.created_episodes:
            try:
                requests.delete(f"{self.api_url}/episodes/{episode_id}", timeout=5)
                print(f"   Cleaned up episode {episode_id[:8]}...")
            except:
                pass
        
        # Delete test characters
        for character_id in self.created_characters:
            try:
                requests.delete(f"{self.api_url}/characters/{character_id}", timeout=5)
                print(f"   Cleaned up character {character_id[:8]}...")
            except:
                pass

    def run_all_tests(self):
        """Run all API tests"""
        print(f"🚀 Starting CelestialG & Lil Pants API Tests")
        print(f"📡 Testing API at: {self.api_url}")
        print("=" * 60)

        # Basic connectivity tests
        print("\n📋 Basic API Tests:")
        self.test_root_endpoint()
        
        # Seeding tests
        print("\n🌱 Data Seeding Tests:")
        self.test_seed_data()
        
        # Read operations
        print("\n📖 Read Operations:")
        episodes_success, episodes = self.test_get_episodes()
        characters_success, characters = self.test_get_characters()
        
        # Test specific episode if available
        if episodes_success and isinstance(episodes, list) and len(episodes) > 0:
            first_episode_id = episodes[0].get('id')
            if first_episode_id:
                self.test_get_episode_by_id(first_episode_id)
        
        # Test specific character if available
        if characters_success and isinstance(characters, list) and len(characters) > 0:
            first_character_id = characters[0].get('id')
            if first_character_id:
                self.test_get_character_by_id(first_character_id)
        
        # Create operations
        print("\n✏️ Create Operations:")
        episode_success, new_episode = self.test_create_episode()
        character_success, new_character = self.test_create_character()
        
        # Update operations
        print("\n🔄 Update Operations:")
        if episode_success and 'id' in new_episode:
            self.test_update_episode(new_episode['id'])
        
        # Error handling tests
        print("\n🚫 Error Handling Tests:")
        self.test_episode_not_found()
        self.test_character_not_found()
        
        # Delete operations (cleanup)
        print("\n🗑️ Delete Operations:")
        if episode_success and 'id' in new_episode:
            self.test_delete_episode(new_episode['id'])
            # Remove from cleanup list since we already deleted it
            if new_episode['id'] in self.created_episodes:
                self.created_episodes.remove(new_episode['id'])
        
        if character_success and 'id' in new_character:
            self.test_delete_character(new_character['id'])
            # Remove from cleanup list since we already deleted it
            if new_character['id'] in self.created_characters:
                self.created_characters.remove(new_character['id'])
        
        # Final cleanup
        self.cleanup_test_data()
        
        # Results summary
        print("\n" + "=" * 60)
        print(f"📊 Test Results: {self.tests_passed}/{self.tests_run} passed")
        
        if self.tests_passed == self.tests_run:
            print("🎉 All tests passed! API is working correctly.")
            return 0
        else:
            print("⚠️ Some tests failed. Check the details above.")
            failed_tests = [r for r in self.test_results if not r['success']]
            print("\nFailed tests:")
            for test in failed_tests:
                print(f"  - {test['test']}: {test['details']}")
            return 1

def main():
    """Main test runner"""
    tester = CelestialGAPITester()
    return tester.run_all_tests()

if __name__ == "__main__":
    sys.exit(main())