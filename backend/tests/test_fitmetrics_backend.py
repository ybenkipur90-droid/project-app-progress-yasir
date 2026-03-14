"""FitMetrics Backend API Tests - Auth, Profile, Foods, Diary, Workout, Meditation, Progress"""
import pytest
import requests
import os
from datetime import date

BASE_URL = os.environ.get('EXPO_PUBLIC_BACKEND_URL', '').rstrip('/')
TEST_EMAIL = "TEST_fitmetrics_user@example.com"
TEST_PASSWORD = "TestPass123!"
TODAY = date.today().strftime("%Y-%m-%d")

# Shared state
state = {}


@pytest.fixture(scope="module")
def api():
    session = requests.Session()
    session.headers.update({"Content-Type": "application/json"})
    return session


# ---- Auth Tests ----

class TestAuth:
    """Auth: register and login flows"""

    def test_register_new_user(self, api):
        # Clean up first if exists
        resp = api.post(f"{BASE_URL}/api/auth/register", json={"email": TEST_EMAIL, "password": TEST_PASSWORD})
        if resp.status_code == 400 and "already registered" in resp.text:
            # Login instead
            login_resp = api.post(f"{BASE_URL}/api/auth/login", json={"email": TEST_EMAIL, "password": TEST_PASSWORD})
            assert login_resp.status_code == 200
            data = login_resp.json()
            state["token"] = data["token"]
            state["user_id"] = data["user_id"]
            pytest.skip("User already registered, skipped registration")
        assert resp.status_code == 200, f"Register failed: {resp.text}"
        data = resp.json()
        assert "token" in data
        assert "user_id" in data
        state["token"] = data["token"]
        state["user_id"] = data["user_id"]
        print(f"PASS: Register - token received, user_id={data['user_id']}")

    def test_register_duplicate_email(self, api):
        resp = api.post(f"{BASE_URL}/api/auth/register", json={"email": TEST_EMAIL, "password": TEST_PASSWORD})
        assert resp.status_code == 400
        print("PASS: Duplicate register returns 400")

    def test_login_success(self, api):
        resp = api.post(f"{BASE_URL}/api/auth/login", json={"email": TEST_EMAIL, "password": TEST_PASSWORD})
        assert resp.status_code == 200, f"Login failed: {resp.text}"
        data = resp.json()
        assert "token" in data
        assert "user_id" in data
        state["token"] = data["token"]
        state["user_id"] = data["user_id"]
        print(f"PASS: Login successful, profile_completed={data.get('profile_completed')}")

    def test_login_wrong_password(self, api):
        resp = api.post(f"{BASE_URL}/api/auth/login", json={"email": TEST_EMAIL, "password": "wrongpass"})
        assert resp.status_code == 401
        print("PASS: Wrong password returns 401")

    def test_get_me(self, api):
        if "token" not in state:
            pytest.skip("No token available")
        resp = api.get(f"{BASE_URL}/api/auth/me", headers={"Authorization": f"Bearer {state['token']}"})
        assert resp.status_code == 200
        data = resp.json()
        assert data["email"] == TEST_EMAIL
        print("PASS: /auth/me returns correct user data")


# ---- Profile Tests ----

class TestProfile:
    """Profile: GET (404 before create) and POST"""

    def test_get_profile_not_found(self, api):
        if "token" not in state:
            pytest.skip("No token")
        resp = api.get(f"{BASE_URL}/api/profile", headers={"Authorization": f"Bearer {state['token']}"})
        # New user should get 404 or existing profile
        assert resp.status_code in [200, 404]
        print(f"PASS: GET /profile returns {resp.status_code}")

    def test_create_profile(self, api):
        if "token" not in state:
            pytest.skip("No token")
        payload = {
            "name": "TEST_User", "age": 28, "gender": "male",
            "height": 175.0, "weight": 75.0,
            "activity_level": "moderate", "fitness_goal": "lose_weight"
        }
        resp = api.post(f"{BASE_URL}/api/profile", json=payload, headers={"Authorization": f"Bearer {state['token']}"})
        assert resp.status_code == 200, f"Profile create failed: {resp.text}"
        data = resp.json()
        assert data["name"] == "TEST_User"
        assert "goal_calories" in data
        assert "daily_protein" in data
        state["profile"] = data
        print(f"PASS: Profile created with goal_calories={data.get('goal_calories')}")

    def test_get_profile_after_create(self, api):
        if "token" not in state:
            pytest.skip("No token")
        resp = api.get(f"{BASE_URL}/api/profile", headers={"Authorization": f"Bearer {state['token']}"})
        assert resp.status_code == 200
        data = resp.json()
        assert data["name"] == "TEST_User"
        print("PASS: GET /profile returns saved profile")


# ---- Food Database Tests ----

class TestFoods:
    """Food database: list, search, category filter"""

    def test_get_all_foods(self, api):
        resp = api.get(f"{BASE_URL}/api/foods")
        assert resp.status_code == 200
        foods = resp.json()
        assert len(foods) > 0, "No foods returned"
        assert "name" in foods[0]
        assert "calories" in foods[0]
        assert "id" in foods[0]
        state["food_id"] = foods[0]["id"]
        state["food_name"] = foods[0]["name"]
        print(f"PASS: Got {len(foods)} foods")

    def test_search_foods(self, api):
        resp = api.get(f"{BASE_URL}/api/foods?search=chicken")
        assert resp.status_code == 200
        foods = resp.json()
        assert len(foods) > 0
        for f in foods:
            assert "chicken" in f["name"].lower()
        print(f"PASS: Search 'chicken' returned {len(foods)} results")

    def test_filter_by_category(self, api):
        resp = api.get(f"{BASE_URL}/api/foods?category=Seafood")
        assert resp.status_code == 200
        foods = resp.json()
        assert len(foods) > 0
        for f in foods:
            assert f["category"] == "Seafood"
        print(f"PASS: Category 'Seafood' filter returned {len(foods)} results")

    def test_get_food_by_id(self, api):
        if "food_id" not in state:
            pytest.skip("No food_id")
        resp = api.get(f"{BASE_URL}/api/foods/{state['food_id']}")
        assert resp.status_code == 200
        data = resp.json()
        assert data["id"] == state["food_id"]
        print(f"PASS: Got food by id: {data['name']}")

    def test_get_categories(self, api):
        resp = api.get(f"{BASE_URL}/api/foods/categories")
        assert resp.status_code == 200
        cats = resp.json()
        assert len(cats) > 0
        print(f"PASS: Got {len(cats)} food categories: {cats[:3]}")


# ---- Diary Tests ----

class TestDiary:
    """Diary: meal log, get diary, delete meal"""

    def test_log_meal(self, api):
        if "token" not in state or "food_id" not in state:
            pytest.skip("Missing token or food_id")
        payload = {
            "food_id": state["food_id"],
            "food_name": state["food_name"],
            "quantity": 150.0,
            "cooking_method": "steamed",
            "meal_type": "lunch",
            "date": TODAY
        }
        resp = api.post(f"{BASE_URL}/api/diary/meals", json=payload, headers={"Authorization": f"Bearer {state['token']}"})
        assert resp.status_code == 200, f"Log meal failed: {resp.text}"
        data = resp.json()
        assert "id" in data
        assert data["calories"] > 0
        state["meal_id"] = data["id"]
        print(f"PASS: Meal logged with calories={data['calories']}")

    def test_get_diary(self, api):
        if "token" not in state:
            pytest.skip("No token")
        resp = api.get(f"{BASE_URL}/api/diary?date={TODAY}", headers={"Authorization": f"Bearer {state['token']}"})
        assert resp.status_code == 200
        data = resp.json()
        assert "meals" in data
        assert "workouts" in data
        assert "totals" in data
        assert len(data["meals"]) > 0
        print(f"PASS: Diary has {len(data['meals'])} meals, totals={data['totals']}")

    def test_delete_meal(self, api):
        if "token" not in state or "meal_id" not in state:
            pytest.skip("No meal_id")
        resp = api.delete(f"{BASE_URL}/api/diary/meals/{state['meal_id']}", headers={"Authorization": f"Bearer {state['token']}"})
        assert resp.status_code == 200
        print("PASS: Meal deleted successfully")

    def test_delete_meal_not_found(self, api):
        if "token" not in state:
            pytest.skip("No token")
        resp = api.delete(f"{BASE_URL}/api/diary/meals/nonexistent-id", headers={"Authorization": f"Bearer {state['token']}"})
        assert resp.status_code == 404
        print("PASS: Delete nonexistent meal returns 404")


# ---- Workout Tests ----

class TestWorkout:
    """Workout log"""

    def test_log_workout(self, api):
        if "token" not in state:
            pytest.skip("No token")
        payload = {
            "exercise_name": "Push Ups",
            "category": "Bodyweight",
            "sets_completed": 3,
            "reps_completed": 15,
            "calories_burned": 45.0,
            "date": TODAY
        }
        resp = api.post(f"{BASE_URL}/api/diary/workouts", json=payload, headers={"Authorization": f"Bearer {state['token']}"})
        assert resp.status_code == 200, f"Log workout failed: {resp.text}"
        data = resp.json()
        assert "id" in data
        state["workout_id"] = data["id"]
        print(f"PASS: Workout logged id={data['id']}")

    def test_get_diary_with_workout(self, api):
        if "token" not in state:
            pytest.skip("No token")
        resp = api.get(f"{BASE_URL}/api/diary?date={TODAY}", headers={"Authorization": f"Bearer {state['token']}"})
        assert resp.status_code == 200
        data = resp.json()
        assert len(data["workouts"]) > 0
        print(f"PASS: Diary shows {len(data['workouts'])} workouts")

    def test_delete_workout(self, api):
        if "workout_id" not in state:
            pytest.skip("No workout_id")
        resp = api.delete(f"{BASE_URL}/api/diary/workouts/{state['workout_id']}", headers={"Authorization": f"Bearer {state['token']}"})
        assert resp.status_code == 200
        print("PASS: Workout deleted")


# ---- Meditation Tests ----

class TestMeditation:
    """Meditation log"""

    def test_log_meditation(self, api):
        if "token" not in state:
            pytest.skip("No token")
        payload = {
            "session_title": "Morning Calm",
            "duration_seconds": 300,
            "date": TODAY
        }
        resp = api.post(f"{BASE_URL}/api/diary/meditation", json=payload, headers={"Authorization": f"Bearer {state['token']}"})
        assert resp.status_code == 200, f"Log meditation failed: {resp.text}"
        data = resp.json()
        assert "id" in data
        assert data["session_title"] == "Morning Calm"
        print(f"PASS: Meditation logged id={data['id']}")


# ---- Progress Tests ----

class TestProgress:
    """Progress API"""

    def test_get_progress_7days(self, api):
        if "token" not in state:
            pytest.skip("No token")
        resp = api.get(f"{BASE_URL}/api/progress?days=7", headers={"Authorization": f"Bearer {state['token']}"})
        assert resp.status_code == 200, f"Progress failed: {resp.text}"
        data = resp.json()
        assert "calorie_data" in data
        assert "workout_data" in data
        assert "macro_data" in data
        assert "total_meditations" in data
        assert len(data["calorie_data"]) == 7
        print(f"PASS: Progress data with {len(data['calorie_data'])} days, meditations={data['total_meditations']}")

    def test_get_progress_30days(self, api):
        if "token" not in state:
            pytest.skip("No token")
        resp = api.get(f"{BASE_URL}/api/progress?days=30", headers={"Authorization": f"Bearer {state['token']}"})
        assert resp.status_code == 200
        data = resp.json()
        assert len(data["calorie_data"]) == 30
        print("PASS: Progress 30 days works")


# ---- Cleanup ----

@pytest.fixture(scope="session", autouse=True)
def cleanup(request):
    yield
    # Cleanup: delete test user if possible (no endpoint, just info)
    print(f"\nTest cleanup: user {TEST_EMAIL} remains in DB (no delete endpoint)")
