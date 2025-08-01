import os
import asyncio
import uuid
import time
from fastapi import FastAPI, HTTPException, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from pymongo import MongoClient
import fal_client
from dotenv import load_dotenv
import base64
from typing import Optional
import logging
from functools import lru_cache
import redis
import json

# Load environment variables
load_dotenv()

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="PixelLift API", description="AI-powered image enhancement platform")

# Add GZip compression middleware
app.add_middleware(GZipMiddleware, minimum_size=1000)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Redis cache setup
try:
    redis_url = os.environ.get('REDIS_URL', 'redis://localhost:6379')
    cache = redis.from_url(redis_url, decode_responses=True)
    logger.info(f"Connected to Redis: {redis_url}")
except Exception as e:
    logger.warning(f"Redis connection failed: {str(e)}. Caching disabled.")
    cache = None

# MongoDB connection
try:
    mongo_url = os.environ.get('MONGO_URL', 'mongodb://localhost:27017')
    db_name = os.environ.get('DB_NAME', 'pixellift_db')
    client = MongoClient(mongo_url)
    db = client[db_name]
    projects_collection = db["projects"]
    logger.info(f"Connected to MongoDB: {mongo_url}")
except Exception as e:
    logger.error(f"MongoDB connection error: {str(e)}")
    projects_collection = None

# FAL API client setup
fal_key = os.environ.get('FAL_KEY')
if fal_key:
    os.environ["FAL_KEY"] = fal_key
    logger.info("FAL API key configured")
else:
    logger.warning("FAL_KEY not found in environment variables")

# Cache helper functions
def get_cache_key(prefix: str, *args) -> str:
    """Generate a cache key from prefix and arguments"""
    return f"{prefix}:" + ":".join(str(arg) for arg in args)

def get_from_cache(key: str):
    """Get value from cache"""
    if not cache:
        return None
    try:
        value = cache.get(key)
        return json.loads(value) if value else None
    except Exception as e:
        logger.warning(f"Cache get error: {e}")
        return None

def set_cache(key: str, value, expire: int = 3600):
    """Set value in cache with expiration"""
    if not cache:
        return
    try:
        cache.setex(key, expire, json.dumps(value))
    except Exception as e:
        logger.warning(f"Cache set error: {e}")

# Performance monitoring decorator
def monitor_performance(func):
    """Decorator to monitor API endpoint performance"""
    async def wrapper(*args, **kwargs):
        start_time = time.time()
        try:
            result = await func(*args, **kwargs)
            duration = time.time() - start_time
            logger.info(f"{func.__name__} completed in {duration:.2f}s")
            return result
        except Exception as e:
            duration = time.time() - start_time
            logger.error(f"{func.__name__} failed after {duration:.2f}s: {str(e)}")
            raise
    return wrapper

# Request models
class BackgroundRemovalRequest(BaseModel):
    image_url: str

class BackgroundReplaceRequest(BaseModel):
    image_url: str
    prompt: str

class ImageUpscaleRequest(BaseModel):
    image_url: str
    scale: Optional[int] = 2

class ImageEnhanceRequest(BaseModel):
    image_url: str
    brightness: Optional[float] = 0.0
    contrast: Optional[float] = 0.0
    saturation: Optional[float] = 0.0

@app.get("/")
async def root():
    return {"message": "PixelLift API is running"}

@app.get("/api/health")
async def health_check():
    return {"status": "healthy", "message": "PixelLift API is operational"}

@app.post("/api/upload-image")
async def upload_image(file: UploadFile = File(...)):
    """Upload image and return base64 encoded data URL"""
    try:
        # Read file content
        content = await file.read()
        
        # Convert to base64
        base64_content = base64.b64encode(content).decode('utf-8')
        data_url = f"data:{file.content_type};base64,{base64_content}"
        
        # Store in database if available
        project_id = str(uuid.uuid4())
        if projects_collection is not None:
            projects_collection.insert_one({
                "project_id": project_id,
                "original_image": data_url,
                "filename": file.filename,
                "content_type": file.content_type,
                "created_at": asyncio.get_event_loop().time()
            })
        
        return {
            "success": True,
            "project_id": project_id,
            "image_url": data_url,
            "filename": file.filename
        }
    except Exception as e:
        logger.error(f"Upload error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Upload failed: {str(e)}")

@app.post("/api/remove-background")
@monitor_performance
async def remove_background(request: BackgroundRemovalRequest):
    """Remove background from image using FAL AI"""
    try:
        logger.info(f"Removing background for image")
        
        handler = await fal_client.submit_async(
            "fal-ai/birefnet",
            arguments={
                "image_url": request.image_url,
                "model": "General Use (Light)",
                "operating_resolution": "1024x1024"
            }
        )
        
        result = await handler.get()
        
        return {
            "success": True,
            "result_image": result.get("image", {}).get("url"),
            "processing_time": result.get("timings", {}).get("inference", 0)
        }
    except Exception as e:
        logger.error(f"Background removal error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Background removal failed: {str(e)}")

@app.post("/api/upscale-image")
@monitor_performance
async def upscale_image(request: ImageUpscaleRequest):
    """Upscale image using FAL AI"""
    try:
        logger.info(f"Upscaling image with scale factor {request.scale}")
        
        handler = await fal_client.submit_async(
            "fal-ai/clarity-upscaler",
            arguments={
                "image_url": request.image_url,
                "scale_factor": request.scale,
                "dynamic": 6,
                "creativity": 0.35,
                "resemblance": 0.6,
                "hdr": 1,
                "sharpness": 2
            }
        )
        
        result = await handler.get()
        
        return {
            "success": True,
            "result_image": result.get("image", {}).get("url"),
            "processing_time": result.get("timings", {}).get("inference", 0)
        }
    except Exception as e:
        logger.error(f"Upscaling error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Upscaling failed: {str(e)}")

@app.post("/api/generate-background")
@monitor_performance
async def generate_background(request: BackgroundReplaceRequest):
    """Generate new background using AI"""
    try:
        logger.info(f"Generating background with prompt: {request.prompt}")
        
        handler = await fal_client.submit_async(
            "fal-ai/flux/dev",
            arguments={
                "prompt": request.prompt,
                "image_size": "landscape_16_9",
                "num_inference_steps": 28,
                "guidance_scale": 3.5,
                "num_images": 1,
                "enable_safety_checker": True
            }
        )
        
        result = await handler.get()
        
        return {
            "success": True,
            "result_image": result.get("images", [{}])[0].get("url"),
            "prompt": request.prompt,
            "processing_time": result.get("timings", {}).get("inference", 0)
        }
    except Exception as e:
        logger.error(f"Background generation error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Background generation failed: {str(e)}")

@app.post("/api/enhance-portrait")
@monitor_performance
async def enhance_portrait(request: BackgroundRemovalRequest):
    """Enhance portrait/face details using FAL AI"""
    try:
        logger.info("Enhancing portrait")
        
        handler = await fal_client.submit_async(
            "fal-ai/ccsr",
            arguments={
                "image_url": request.image_url,
                "enable_lr_enhance": True,
                "lr_enhance_strength": 1.0,
                "enable_denoise": True,
                "denoise_strength": 0.6
            }
        )
        
        result = await handler.get()
        
        return {
            "success": True,
            "result_image": result.get("image", {}).get("url"),
            "processing_time": result.get("timings", {}).get("inference", 0)
        }
    except Exception as e:
        logger.error(f"Portrait enhancement error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Portrait enhancement failed: {str(e)}")

@app.get("/api/projects")
async def get_projects():
    """Get all projects"""
    try:
        if not projects_collection:
            return {"success": True, "projects": []}
        
        projects = list(projects_collection.find({}, {"_id": 0}))
        return {"success": True, "projects": projects}
    except Exception as e:
        logger.error(f"Get projects error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to fetch projects: {str(e)}")

@app.get("/api/project/{project_id}")
async def get_project(project_id: str):
    """Get specific project"""
    try:
        if not projects_collection:
            raise HTTPException(status_code=404, detail="Database not available")
        
        project = projects_collection.find_one({"project_id": project_id}, {"_id": 0})
        if not project:
            raise HTTPException(status_code=404, detail="Project not found")
        
        return {"success": True, "project": project}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Get project error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to fetch project: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)