from fastapi import FastAPI, APIRouter, HTTPException, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime, timezone, timedelta
from pathlib import Path
from dotenv import load_dotenv
from passlib.context import CryptContext
from jose import JWTError, jwt
import os, uuid, logging

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

MONGO_URL = os.environ['MONGO_URL']
DB_NAME = os.environ['DB_NAME']
JWT_SECRET = os.environ.get('JWT_SECRET', 'fitmetrics-secret-2024')
ALGORITHM = "HS256"
UTC = timezone.utc

client = AsyncIOMotorClient(MONGO_URL)
db = client[DB_NAME]

app = FastAPI()
api_router = APIRouter(prefix="/api")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_credentials=True, allow_methods=["*"], allow_headers=["*"])

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# ---- Auth helpers ----
def hash_pw(pw: str) -> str: return pwd_context.hash(pw)
def verify_pw(plain: str, hashed: str) -> bool: return pwd_context.verify(plain, hashed)

def create_token(uid: str) -> str:
    exp = datetime.now(UTC) + timedelta(days=30)
    return jwt.encode({"sub": uid, "exp": exp}, JWT_SECRET, algorithm=ALGORITHM)

async def current_user(creds: HTTPAuthorizationCredentials = Depends(security)) -> str:
    try:
        payload = jwt.decode(creds.credentials, JWT_SECRET, algorithms=[ALGORITHM])
        uid = payload.get("sub")
        if not uid: raise HTTPException(401, "Invalid token")
        return uid
    except JWTError:
        raise HTTPException(401, "Invalid token")

def calc_metrics(age, gender, height, weight, activity_level, goal):
    bmr = 10*weight + 6.25*height - 5*age + (5 if gender.lower() == 'male' else -161)
    multipliers = {'sedentary': 1.2, 'light': 1.375, 'moderate': 1.55, 'very_active': 1.725}
    maintenance = bmr * multipliers.get(activity_level, 1.2)
    adjustments = {'lose_weight': -500, 'maintain': 0, 'gain_muscle': 300}
    goal_cal = maintenance + adjustments.get(goal, 0)
    return {
        'bmr': round(bmr, 1),
        'maintenance_calories': round(maintenance, 1),
        'goal_calories': round(goal_cal, 1),
        'daily_protein': round((goal_cal * 0.30) / 4, 1),
        'daily_carbs': round((goal_cal * 0.40) / 4, 1),
        'daily_fat': round((goal_cal * 0.30) / 9, 1),
    }

# ---- Request Models ----
class RegisterReq(BaseModel):
    email: EmailStr
    password: str

class LoginReq(BaseModel):
    email: EmailStr
    password: str

class ProfileReq(BaseModel):
    name: str
    age: int
    gender: str
    height: float
    weight: float
    activity_level: str
    fitness_goal: str

class MealLogReq(BaseModel):
    food_id: str
    food_name: str
    quantity: float
    cooking_method: str
    meal_type: str = "meal"
    date: str

class WorkoutLogReq(BaseModel):
    exercise_name: str
    category: str
    sets_completed: int
    reps_completed: int
    calories_burned: float
    date: str

class MeditationLogReq(BaseModel):
    session_title: str
    duration_seconds: int
    date: str

# ---- Food Database ----
FOOD_DATABASE = [
    {"name": "Chicken Breast", "category": "Poultry & Meat", "calories": 165.0, "protein": 31.0, "carbs": 0.0, "fat": 3.6},
    {"name": "Chicken Thigh", "category": "Poultry & Meat", "calories": 209.0, "protein": 26.0, "carbs": 0.0, "fat": 11.0},
    {"name": "Chicken Wings", "category": "Poultry & Meat", "calories": 203.0, "protein": 30.0, "carbs": 0.0, "fat": 8.0},
    {"name": "Mutton", "category": "Poultry & Meat", "calories": 294.0, "protein": 25.0, "carbs": 0.0, "fat": 21.0},
    {"name": "Beef", "category": "Poultry & Meat", "calories": 250.0, "protein": 26.0, "carbs": 0.0, "fat": 15.0},
    {"name": "Pork", "category": "Poultry & Meat", "calories": 242.0, "protein": 27.0, "carbs": 0.0, "fat": 14.0},
    {"name": "Turkey", "category": "Poultry & Meat", "calories": 189.0, "protein": 29.0, "carbs": 0.0, "fat": 7.0},
    {"name": "Lamb", "category": "Poultry & Meat", "calories": 282.0, "protein": 25.0, "carbs": 0.0, "fat": 20.0},
    {"name": "Goat Meat", "category": "Poultry & Meat", "calories": 143.0, "protein": 27.0, "carbs": 0.0, "fat": 3.0},
    {"name": "Salmon", "category": "Seafood", "calories": 208.0, "protein": 20.0, "carbs": 0.0, "fat": 13.0},
    {"name": "Tuna", "category": "Seafood", "calories": 132.0, "protein": 28.0, "carbs": 0.0, "fat": 1.0},
    {"name": "Sardines", "category": "Seafood", "calories": 208.0, "protein": 25.0, "carbs": 1.0, "fat": 11.0},
    {"name": "Mackerel", "category": "Seafood", "calories": 205.0, "protein": 19.0, "carbs": 0.0, "fat": 14.0},
    {"name": "Shrimp", "category": "Seafood", "calories": 99.0, "protein": 24.0, "carbs": 0.0, "fat": 0.3},
    {"name": "Prawns", "category": "Seafood", "calories": 106.0, "protein": 25.0, "carbs": 0.0, "fat": 1.0},
    {"name": "Crab", "category": "Seafood", "calories": 97.0, "protein": 19.0, "carbs": 0.0, "fat": 1.8},
    {"name": "Lobster", "category": "Seafood", "calories": 98.0, "protein": 18.0, "carbs": 1.0, "fat": 1.9},
    {"name": "Tilapia", "category": "Seafood", "calories": 128.0, "protein": 26.0, "carbs": 0.0, "fat": 3.0},
    {"name": "Cod Fish", "category": "Seafood", "calories": 82.0, "protein": 18.0, "carbs": 0.0, "fat": 0.7},
    {"name": "Catfish", "category": "Seafood", "calories": 95.0, "protein": 16.0, "carbs": 0.0, "fat": 2.8},
    {"name": "Squid", "category": "Seafood", "calories": 92.0, "protein": 16.0, "carbs": 3.0, "fat": 1.4},
    {"name": "Octopus", "category": "Seafood", "calories": 82.0, "protein": 15.0, "carbs": 2.0, "fat": 1.0},
    {"name": "Whole Egg", "category": "Eggs & Dairy", "calories": 155.0, "protein": 13.0, "carbs": 1.1, "fat": 11.0},
    {"name": "Boiled Egg", "category": "Eggs & Dairy", "calories": 155.0, "protein": 13.0, "carbs": 1.1, "fat": 11.0},
    {"name": "Egg White", "category": "Eggs & Dairy", "calories": 52.0, "protein": 11.0, "carbs": 0.7, "fat": 0.2},
    {"name": "Milk", "category": "Eggs & Dairy", "calories": 61.0, "protein": 3.2, "carbs": 4.8, "fat": 3.3},
    {"name": "Low Fat Milk", "category": "Eggs & Dairy", "calories": 42.0, "protein": 3.4, "carbs": 5.0, "fat": 1.0},
    {"name": "Greek Yogurt", "category": "Eggs & Dairy", "calories": 59.0, "protein": 10.0, "carbs": 3.6, "fat": 0.4},
    {"name": "Curd", "category": "Eggs & Dairy", "calories": 61.0, "protein": 3.5, "carbs": 4.7, "fat": 3.3},
    {"name": "Paneer", "category": "Eggs & Dairy", "calories": 265.0, "protein": 18.0, "carbs": 1.2, "fat": 21.0},
    {"name": "Cheddar Cheese", "category": "Eggs & Dairy", "calories": 402.0, "protein": 25.0, "carbs": 1.3, "fat": 33.0},
    {"name": "Mozzarella Cheese", "category": "Eggs & Dairy", "calories": 280.0, "protein": 28.0, "carbs": 2.2, "fat": 17.0},
    {"name": "Butter", "category": "Eggs & Dairy", "calories": 717.0, "protein": 0.9, "carbs": 0.1, "fat": 81.0},
    {"name": "Ghee", "category": "Eggs & Dairy", "calories": 900.0, "protein": 0.0, "carbs": 0.0, "fat": 99.0},
    {"name": "White Rice", "category": "Grains & Carbohydrates", "calories": 130.0, "protein": 2.7, "carbs": 28.0, "fat": 0.3},
    {"name": "Brown Rice", "category": "Grains & Carbohydrates", "calories": 123.0, "protein": 2.6, "carbs": 26.0, "fat": 0.9},
    {"name": "Basmati Rice", "category": "Grains & Carbohydrates", "calories": 121.0, "protein": 2.7, "carbs": 26.0, "fat": 0.3},
    {"name": "Oats", "category": "Grains & Carbohydrates", "calories": 389.0, "protein": 17.0, "carbs": 66.0, "fat": 7.0},
    {"name": "Quinoa", "category": "Grains & Carbohydrates", "calories": 368.0, "protein": 14.0, "carbs": 64.0, "fat": 6.0},
    {"name": "Barley", "category": "Grains & Carbohydrates", "calories": 354.0, "protein": 12.0, "carbs": 73.0, "fat": 2.3},
    {"name": "Whole Wheat Bread", "category": "Grains & Carbohydrates", "calories": 247.0, "protein": 13.0, "carbs": 41.0, "fat": 4.2},
    {"name": "Chapati", "category": "Grains & Carbohydrates", "calories": 297.0, "protein": 9.0, "carbs": 52.0, "fat": 6.0},
    {"name": "Paratha", "category": "Grains & Carbohydrates", "calories": 326.0, "protein": 8.0, "carbs": 52.0, "fat": 11.0},
    {"name": "Pasta", "category": "Grains & Carbohydrates", "calories": 371.0, "protein": 13.0, "carbs": 75.0, "fat": 1.5},
    {"name": "Noodles", "category": "Grains & Carbohydrates", "calories": 138.0, "protein": 4.5, "carbs": 25.0, "fat": 2.0},
    {"name": "Corn", "category": "Grains & Carbohydrates", "calories": 86.0, "protein": 3.2, "carbs": 19.0, "fat": 1.2},
    {"name": "Lentils", "category": "Legumes", "calories": 116.0, "protein": 9.0, "carbs": 20.0, "fat": 0.4},
    {"name": "Chickpeas", "category": "Legumes", "calories": 164.0, "protein": 9.0, "carbs": 27.0, "fat": 2.6},
    {"name": "Kidney Beans", "category": "Legumes", "calories": 127.0, "protein": 9.0, "carbs": 23.0, "fat": 0.5},
    {"name": "Black Beans", "category": "Legumes", "calories": 132.0, "protein": 9.0, "carbs": 24.0, "fat": 0.5},
    {"name": "Soybeans", "category": "Legumes", "calories": 173.0, "protein": 17.0, "carbs": 10.0, "fat": 9.0},
    {"name": "Green Peas", "category": "Legumes", "calories": 81.0, "protein": 5.0, "carbs": 14.0, "fat": 0.4},
    {"name": "Rajma", "category": "Legumes", "calories": 127.0, "protein": 9.0, "carbs": 23.0, "fat": 0.5},
    {"name": "Moong Dal", "category": "Legumes", "calories": 347.0, "protein": 24.0, "carbs": 63.0, "fat": 1.2},
    {"name": "Chana Dal", "category": "Legumes", "calories": 360.0, "protein": 22.0, "carbs": 61.0, "fat": 5.0},
    {"name": "Broccoli", "category": "Vegetables", "calories": 34.0, "protein": 2.8, "carbs": 7.0, "fat": 0.4},
    {"name": "Spinach", "category": "Vegetables", "calories": 23.0, "protein": 2.9, "carbs": 3.6, "fat": 0.4},
    {"name": "Carrot", "category": "Vegetables", "calories": 41.0, "protein": 0.9, "carbs": 10.0, "fat": 0.2},
    {"name": "Cucumber", "category": "Vegetables", "calories": 16.0, "protein": 0.7, "carbs": 3.6, "fat": 0.1},
    {"name": "Tomato", "category": "Vegetables", "calories": 18.0, "protein": 0.9, "carbs": 3.9, "fat": 0.2},
    {"name": "Onion", "category": "Vegetables", "calories": 40.0, "protein": 1.1, "carbs": 9.0, "fat": 0.1},
    {"name": "Garlic", "category": "Vegetables", "calories": 149.0, "protein": 6.4, "carbs": 33.0, "fat": 0.5},
    {"name": "Potato", "category": "Vegetables", "calories": 77.0, "protein": 2.0, "carbs": 17.0, "fat": 0.1},
    {"name": "Sweet Potato", "category": "Vegetables", "calories": 86.0, "protein": 1.6, "carbs": 20.0, "fat": 0.1},
    {"name": "Bell Pepper", "category": "Vegetables", "calories": 31.0, "protein": 1.0, "carbs": 6.0, "fat": 0.3},
    {"name": "Cabbage", "category": "Vegetables", "calories": 25.0, "protein": 1.3, "carbs": 5.8, "fat": 0.1},
    {"name": "Cauliflower", "category": "Vegetables", "calories": 25.0, "protein": 1.9, "carbs": 5.0, "fat": 0.3},
    {"name": "Mushroom", "category": "Vegetables", "calories": 22.0, "protein": 3.1, "carbs": 3.3, "fat": 0.3},
    {"name": "Apple", "category": "Fruits", "calories": 52.0, "protein": 0.3, "carbs": 14.0, "fat": 0.2},
    {"name": "Banana", "category": "Fruits", "calories": 89.0, "protein": 1.1, "carbs": 23.0, "fat": 0.3},
    {"name": "Orange", "category": "Fruits", "calories": 47.0, "protein": 0.9, "carbs": 12.0, "fat": 0.1},
    {"name": "Mango", "category": "Fruits", "calories": 60.0, "protein": 0.8, "carbs": 15.0, "fat": 0.4},
    {"name": "Pineapple", "category": "Fruits", "calories": 50.0, "protein": 0.5, "carbs": 13.0, "fat": 0.1},
    {"name": "Papaya", "category": "Fruits", "calories": 43.0, "protein": 0.5, "carbs": 11.0, "fat": 0.3},
    {"name": "Strawberry", "category": "Fruits", "calories": 32.0, "protein": 0.7, "carbs": 7.7, "fat": 0.3},
    {"name": "Blueberry", "category": "Fruits", "calories": 57.0, "protein": 0.7, "carbs": 14.0, "fat": 0.3},
    {"name": "Watermelon", "category": "Fruits", "calories": 30.0, "protein": 0.6, "carbs": 7.6, "fat": 0.2},
    {"name": "Grapes", "category": "Fruits", "calories": 69.0, "protein": 0.7, "carbs": 18.0, "fat": 0.2},
    {"name": "Kiwi", "category": "Fruits", "calories": 61.0, "protein": 1.1, "carbs": 15.0, "fat": 0.5},
    {"name": "Pomegranate", "category": "Fruits", "calories": 83.0, "protein": 1.7, "carbs": 19.0, "fat": 1.2},
    {"name": "Almonds", "category": "Nuts & Fats", "calories": 579.0, "protein": 21.0, "carbs": 22.0, "fat": 50.0},
    {"name": "Peanuts", "category": "Nuts & Fats", "calories": 567.0, "protein": 26.0, "carbs": 16.0, "fat": 49.0},
    {"name": "Cashews", "category": "Nuts & Fats", "calories": 553.0, "protein": 18.0, "carbs": 30.0, "fat": 44.0},
    {"name": "Walnuts", "category": "Nuts & Fats", "calories": 654.0, "protein": 15.0, "carbs": 14.0, "fat": 65.0},
    {"name": "Pistachios", "category": "Nuts & Fats", "calories": 562.0, "protein": 20.0, "carbs": 28.0, "fat": 45.0},
    {"name": "Peanut Butter", "category": "Nuts & Fats", "calories": 588.0, "protein": 25.0, "carbs": 20.0, "fat": 50.0},
    {"name": "Olive Oil", "category": "Nuts & Fats", "calories": 884.0, "protein": 0.0, "carbs": 0.0, "fat": 100.0},
    {"name": "Coconut Oil", "category": "Nuts & Fats", "calories": 892.0, "protein": 0.0, "carbs": 0.0, "fat": 100.0},
    {"name": "Chia Seeds", "category": "Nuts & Fats", "calories": 486.0, "protein": 17.0, "carbs": 42.0, "fat": 31.0},
    {"name": "Flax Seeds", "category": "Nuts & Fats", "calories": 534.0, "protein": 18.0, "carbs": 29.0, "fat": 42.0},
    {"name": "Idli", "category": "Indian Foods", "calories": 39.0, "protein": 2.0, "carbs": 8.0, "fat": 0.2},
    {"name": "Dosa", "category": "Indian Foods", "calories": 168.0, "protein": 4.0, "carbs": 29.0, "fat": 5.0},
    {"name": "Masala Dosa", "category": "Indian Foods", "calories": 187.0, "protein": 5.0, "carbs": 31.0, "fat": 6.0},
    {"name": "Upma", "category": "Indian Foods", "calories": 113.0, "protein": 3.0, "carbs": 17.0, "fat": 4.0},
    {"name": "Poha", "category": "Indian Foods", "calories": 130.0, "protein": 3.0, "carbs": 25.0, "fat": 2.0},
    {"name": "Sambar", "category": "Indian Foods", "calories": 38.0, "protein": 2.5, "carbs": 6.0, "fat": 0.8},
    {"name": "Chicken Curry", "category": "Indian Foods", "calories": 165.0, "protein": 15.0, "carbs": 6.0, "fat": 9.0},
    {"name": "Fish Curry", "category": "Indian Foods", "calories": 148.0, "protein": 18.0, "carbs": 4.0, "fat": 7.0},
    {"name": "Biryani", "category": "Indian Foods", "calories": 188.0, "protein": 8.0, "carbs": 26.0, "fat": 6.0},
    {"name": "Egg Biryani", "category": "Indian Foods", "calories": 195.0, "protein": 9.0, "carbs": 26.0, "fat": 7.0},
    {"name": "Chicken Biryani", "category": "Indian Foods", "calories": 210.0, "protein": 12.0, "carbs": 26.0, "fat": 7.0},
    {"name": "Fried Rice", "category": "Indian Foods", "calories": 163.0, "protein": 4.0, "carbs": 27.0, "fat": 4.0},
    {"name": "Vegetable Pulao", "category": "Indian Foods", "calories": 155.0, "protein": 4.0, "carbs": 28.0, "fat": 3.0},
]

# ---- Routes ----

@api_router.post("/auth/register")
async def register(req: RegisterReq):
    existing = await db.users.find_one({"email": req.email})
    if existing:
        raise HTTPException(400, "Email already registered")
    uid = str(uuid.uuid4())
    user = {"_id": uid, "email": req.email, "password_hash": hash_pw(req.password), "profile_completed": False, "created_at": datetime.now(UTC)}
    await db.users.insert_one(user)
    token = create_token(uid)
    return {"token": token, "user_id": uid, "profile_completed": False}

@api_router.post("/auth/login")
async def login(req: LoginReq):
    user = await db.users.find_one({"email": req.email})
    if not user or not verify_pw(req.password, user["password_hash"]):
        raise HTTPException(401, "Invalid email or password")
    token = create_token(user["_id"])
    return {"token": token, "user_id": user["_id"], "profile_completed": user.get("profile_completed", False)}

@api_router.get("/auth/me")
async def get_me(uid: str = Depends(current_user)):
    user = await db.users.find_one({"_id": uid})
    if not user: raise HTTPException(404, "User not found")
    return {"user_id": uid, "email": user["email"], "profile_completed": user.get("profile_completed", False)}

@api_router.get("/profile")
async def get_profile(uid: str = Depends(current_user)):
    profile = await db.profiles.find_one({"user_id": uid})
    if not profile: raise HTTPException(404, "Profile not found")
    profile["id"] = str(profile.pop("_id"))
    return profile

@api_router.post("/profile")
async def save_profile(req: ProfileReq, uid: str = Depends(current_user)):
    metrics = calc_metrics(req.age, req.gender, req.height, req.weight, req.activity_level, req.fitness_goal)
    profile_data = {
        "user_id": uid, "name": req.name, "age": req.age, "gender": req.gender,
        "height": req.height, "weight": req.weight, "activity_level": req.activity_level,
        "fitness_goal": req.fitness_goal, "updated_at": datetime.now(UTC), **metrics
    }
    await db.profiles.update_one({"user_id": uid}, {"$set": profile_data}, upsert=True)
    await db.users.update_one({"_id": uid}, {"$set": {"profile_completed": True}})
    existing = await db.profiles.find_one({"user_id": uid})
    existing["id"] = str(existing.pop("_id", str(uuid.uuid4())))
    return existing

@api_router.get("/foods")
async def get_foods(search: str = "", category: str = ""):
    query = {}
    if search:
        query["name"] = {"$regex": search, "$options": "i"}
    if category:
        query["category"] = category
    foods = await db.food_items.find(query).to_list(200)
    for f in foods:
        f["id"] = str(f.pop("_id"))
    return foods

@api_router.get("/foods/categories")
async def get_categories():
    cats = await db.food_items.distinct("category")
    return cats

@api_router.get("/foods/{food_id}")
async def get_food(food_id: str):
    food = await db.food_items.find_one({"_id": food_id})
    if not food: raise HTTPException(404, "Food not found")
    food["id"] = food.pop("_id")
    return food

@api_router.get("/diary")
async def get_diary(date: str, uid: str = Depends(current_user)):
    meals = await db.meal_logs.find({"user_id": uid, "date": date}).to_list(100)
    workouts = await db.workout_logs.find({"user_id": uid, "date": date}).to_list(100)
    for m in meals: m["id"] = str(m.pop("_id"))
    for w in workouts: w["id"] = str(w.pop("_id"))
    totals = {
        "calories": sum(m.get("calories", 0) for m in meals),
        "protein": sum(m.get("protein", 0) for m in meals),
        "carbs": sum(m.get("carbs", 0) for m in meals),
        "fat": sum(m.get("fat", 0) for m in meals),
        "calories_burned": sum(w.get("calories_burned", 0) for w in workouts),
    }
    return {"date": date, "meals": meals, "workouts": workouts, "totals": totals}

@api_router.post("/diary/meals")
async def log_meal(req: MealLogReq, uid: str = Depends(current_user)):
    cooking_multipliers = {"steamed": 1.0, "air_fried": 1.05, "shallow_fry": 1.15, "deep_fry": 1.30}
    mult = cooking_multipliers.get(req.cooking_method, 1.0)
    food = await db.food_items.find_one({"_id": req.food_id})
    if not food: raise HTTPException(404, "Food not found")
    ratio = req.quantity / 100.0
    meal = {
        "_id": str(uuid.uuid4()), "user_id": uid, "date": req.date,
        "food_id": req.food_id, "food_name": req.food_name,
        "quantity": req.quantity, "cooking_method": req.cooking_method,
        "meal_type": req.meal_type,
        "calories": round(food["calories"] * ratio * mult, 1),
        "protein": round(food["protein"] * ratio, 1),
        "carbs": round(food["carbs"] * ratio, 1),
        "fat": round(food["fat"] * ratio, 1),
        "logged_at": datetime.now(UTC),
    }
    await db.meal_logs.insert_one(meal)
    meal["id"] = meal.pop("_id")
    return meal

@api_router.delete("/diary/meals/{meal_id}")
async def delete_meal(meal_id: str, uid: str = Depends(current_user)):
    result = await db.meal_logs.delete_one({"_id": meal_id, "user_id": uid})
    if result.deleted_count == 0: raise HTTPException(404, "Meal not found")
    return {"message": "Deleted"}

@api_router.post("/diary/workouts")
async def log_workout(req: WorkoutLogReq, uid: str = Depends(current_user)):
    wlog = {
        "_id": str(uuid.uuid4()), "user_id": uid, "date": req.date,
        "exercise_name": req.exercise_name, "category": req.category,
        "sets_completed": req.sets_completed, "reps_completed": req.reps_completed,
        "calories_burned": req.calories_burned,
        "logged_at": datetime.now(UTC),
    }
    await db.workout_logs.insert_one(wlog)
    wlog["id"] = wlog.pop("_id")
    return wlog

@api_router.delete("/diary/workouts/{workout_id}")
async def delete_workout(workout_id: str, uid: str = Depends(current_user)):
    result = await db.workout_logs.delete_one({"_id": workout_id, "user_id": uid})
    if result.deleted_count == 0: raise HTTPException(404, "Workout not found")
    return {"message": "Deleted"}

@api_router.post("/diary/meditation")
async def log_meditation(req: MeditationLogReq, uid: str = Depends(current_user)):
    log = {
        "_id": str(uuid.uuid4()), "user_id": uid, "date": req.date,
        "session_title": req.session_title, "duration_seconds": req.duration_seconds,
        "completed_at": datetime.now(UTC),
    }
    await db.meditation_logs.insert_one(log)
    log["id"] = log.pop("_id")
    return log

@api_router.get("/progress")
async def get_progress(days: int = 7, uid: str = Depends(current_user)):
    from datetime import date, timedelta as td
    profile = await db.profiles.find_one({"user_id": uid})
    goal_cal = profile.get("goal_calories", 2000) if profile else 2000
    calorie_data = []
    workout_data = []
    today = date.today()
    for i in range(days - 1, -1, -1):
        d = (today - td(days=i)).strftime("%Y-%m-%d")
        day_label = (today - td(days=i)).strftime("%a")
        meals = await db.meal_logs.find({"user_id": uid, "date": d}).to_list(100)
        workouts = await db.workout_logs.find({"user_id": uid, "date": d}).to_list(100)
        total_cal = sum(m.get("calories", 0) for m in meals)
        calorie_data.append({"date": d, "label": day_label, "consumed": round(total_cal, 1), "goal": goal_cal})
        workout_data.append({"date": d, "label": day_label, "count": len(workouts)})
    today_str = today.strftime("%Y-%m-%d")
    today_meals = await db.meal_logs.find({"user_id": uid, "date": today_str}).to_list(100)
    macro_data = {
        "protein": round(sum(m.get("protein", 0) for m in today_meals), 1),
        "carbs": round(sum(m.get("carbs", 0) for m in today_meals), 1),
        "fat": round(sum(m.get("fat", 0) for m in today_meals), 1),
    }
    meditation_logs = await db.meditation_logs.find({"user_id": uid}).to_list(100)
    return {"calorie_data": calorie_data, "workout_data": workout_data, "macro_data": macro_data, "total_meditations": len(meditation_logs)}

app.include_router(api_router)

@app.on_event("startup")
async def seed_food_database():
    count = await db.food_items.count_documents({})
    if count == 0:
        logger.info("Seeding food database...")
        docs = [{"_id": str(uuid.uuid4()), **f} for f in FOOD_DATABASE]
        await db.food_items.insert_many(docs)
        logger.info(f"Seeded {len(docs)} food items")

@app.on_event("shutdown")
async def shutdown_db():
    client.close()
