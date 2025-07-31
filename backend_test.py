import requests
import sys
import base64
import io
from PIL import Image
import json
from datetime import datetime

class PixelLiftAPITester:
    def __init__(self, base_url="https://348a0408-6e98-4033-b827-d500977bee13.preview.emergentagent.com"):
        self.base_url = base_url
        self.tests_run = 0
        self.tests_passed = 0
        self.uploaded_image_url = None
        self.project_id = None

    def run_test(self, name, method, endpoint, expected_status, data=None, files=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        headers = {}
        
        if data and not files:
            headers['Content-Type'] = 'application/json'

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=30)
            elif method == 'POST':
                if files:
                    response = requests.post(url, files=files, timeout=30)
                else:
                    response = requests.post(url, json=data, headers=headers, timeout=30)

            print(f"   Status Code: {response.status_code}")
            
            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    if 'success' in response_data:
                        print(f"   Success: {response_data['success']}")
                    return True, response_data
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_data = response.json()
                    print(f"   Error: {error_data}")
                except:
                    print(f"   Response: {response.text[:200]}")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def create_test_image(self):
        """Create a simple test image"""
        # Create a simple 200x200 RGB image
        img = Image.new('RGB', (200, 200), color='red')
        
        # Save to bytes
        img_bytes = io.BytesIO()
        img.save(img_bytes, format='PNG')
        img_bytes.seek(0)
        
        return img_bytes

    def test_health_check(self):
        """Test health endpoint"""
        success, response = self.run_test(
            "Health Check",
            "GET",
            "api/health",
            200
        )
        return success

    def test_root_endpoint(self):
        """Test root endpoint"""
        success, response = self.run_test(
            "Root Endpoint",
            "GET",
            "",
            200
        )
        return success

    def test_upload_image(self):
        """Test image upload"""
        test_image = self.create_test_image()
        
        files = {
            'file': ('test_image.png', test_image, 'image/png')
        }
        
        success, response = self.run_test(
            "Upload Image",
            "POST",
            "api/upload-image",
            200,
            files=files
        )
        
        if success and response.get('success'):
            self.uploaded_image_url = response.get('image_url')
            self.project_id = response.get('project_id')
            print(f"   Uploaded image URL length: {len(self.uploaded_image_url) if self.uploaded_image_url else 0}")
            print(f"   Project ID: {self.project_id}")
            return True
        return False

    def test_remove_background(self):
        """Test background removal"""
        if not self.uploaded_image_url:
            print("❌ No uploaded image available for background removal test")
            return False
            
        success, response = self.run_test(
            "Remove Background",
            "POST",
            "api/remove-background",
            200,
            data={"image_url": self.uploaded_image_url}
        )
        
        if success and response.get('success'):
            result_image = response.get('result_image')
            processing_time = response.get('processing_time', 0)
            print(f"   Result image URL: {result_image[:50] if result_image else 'None'}...")
            print(f"   Processing time: {processing_time}s")
            return True
        return False

    def test_upscale_image(self):
        """Test image upscaling"""
        if not self.uploaded_image_url:
            print("❌ No uploaded image available for upscaling test")
            return False
            
        success, response = self.run_test(
            "Upscale Image",
            "POST",
            "api/upscale-image",
            200,
            data={"image_url": self.uploaded_image_url, "scale": 2}
        )
        
        if success and response.get('success'):
            result_image = response.get('result_image')
            processing_time = response.get('processing_time', 0)
            print(f"   Result image URL: {result_image[:50] if result_image else 'None'}...")
            print(f"   Processing time: {processing_time}s")
            return True
        return False

    def test_generate_background(self):
        """Test AI background generation"""
        if not self.uploaded_image_url:
            print("❌ No uploaded image available for background generation test")
            return False
            
        success, response = self.run_test(
            "Generate Background",
            "POST",
            "api/generate-background",
            200,
            data={
                "image_url": self.uploaded_image_url, 
                "prompt": "beautiful sunset landscape with mountains"
            }
        )
        
        if success and response.get('success'):
            result_image = response.get('result_image')
            processing_time = response.get('processing_time', 0)
            prompt = response.get('prompt')
            print(f"   Result image URL: {result_image[:50] if result_image else 'None'}...")
            print(f"   Processing time: {processing_time}s")
            print(f"   Prompt used: {prompt}")
            return True
        return False

    def test_enhance_portrait(self):
        """Test portrait enhancement"""
        if not self.uploaded_image_url:
            print("❌ No uploaded image available for portrait enhancement test")
            return False
            
        success, response = self.run_test(
            "Enhance Portrait",
            "POST",
            "api/enhance-portrait",
            200,
            data={"image_url": self.uploaded_image_url}
        )
        
        if success and response.get('success'):
            result_image = response.get('result_image')
            processing_time = response.get('processing_time', 0)
            print(f"   Result image URL: {result_image[:50] if result_image else 'None'}...")
            print(f"   Processing time: {processing_time}s")
            return True
        return False

    def test_get_projects(self):
        """Test get all projects"""
        success, response = self.run_test(
            "Get Projects",
            "GET",
            "api/projects",
            200
        )
        
        if success and response.get('success'):
            projects = response.get('projects', [])
            print(f"   Found {len(projects)} projects")
            return True
        return False

    def test_get_project(self):
        """Test get specific project"""
        if not self.project_id:
            print("❌ No project ID available for project retrieval test")
            return False
            
        success, response = self.run_test(
            "Get Specific Project",
            "GET",
            f"api/project/{self.project_id}",
            200
        )
        
        if success and response.get('success'):
            project = response.get('project', {})
            print(f"   Project ID: {project.get('project_id')}")
            print(f"   Filename: {project.get('filename')}")
            return True
        return False

def main():
    print("🚀 Starting PixelLift API Tests")
    print("=" * 50)
    
    tester = PixelLiftAPITester()
    
    # Basic endpoint tests
    print("\n📋 BASIC ENDPOINT TESTS")
    tester.test_root_endpoint()
    tester.test_health_check()
    
    # Image upload test
    print("\n📤 IMAGE UPLOAD TESTS")
    upload_success = tester.test_upload_image()
    
    if not upload_success:
        print("\n❌ Image upload failed - cannot proceed with AI processing tests")
        print(f"\n📊 Final Results: {tester.tests_passed}/{tester.tests_run} tests passed")
        return 1
    
    # Database tests
    print("\n🗄️ DATABASE TESTS")
    tester.test_get_projects()
    tester.test_get_project()
    
    # AI processing tests
    print("\n🤖 AI PROCESSING TESTS")
    print("⚠️  Note: These tests use real FAL.ai API calls and may take time...")
    
    bg_removal_success = tester.test_remove_background()
    upscale_success = tester.test_upscale_image()
    bg_generation_success = tester.test_generate_background()
    portrait_success = tester.test_enhance_portrait()
    
    # Print final results
    print("\n" + "=" * 50)
    print(f"📊 Final Results: {tester.tests_passed}/{tester.tests_run} tests passed")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All tests passed! Backend is working correctly.")
        return 0
    else:
        failed_tests = tester.tests_run - tester.tests_passed
        print(f"⚠️  {failed_tests} test(s) failed. Check the logs above for details.")
        
        # Analyze failures
        if not upload_success:
            print("🔍 Critical: Image upload is failing")
        if not any([bg_removal_success, upscale_success, bg_generation_success, portrait_success]):
            print("🔍 Critical: All AI processing endpoints are failing")
        
        return 1

if __name__ == "__main__":
    sys.exit(main())