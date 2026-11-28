"""Small demo ML model for student-opportunity matching."""

import re
from functools import lru_cache
from pathlib import Path

MODEL_PATH = (
    Path(__file__).resolve().parents[2]
    / "models"
    / "career_recommendation"
    / "winner.joblib"
)


def _terms(value):
    if not value:
        return []
    values = re.split(r"[,;\n|]", value) if isinstance(value, str) else value
    return list(dict.fromkeys(item.strip().casefold() for item in values if item.strip()))


def _words(values):
    return set(re.findall(r"[a-z0-9+#.]+", " ".join(values).casefold()))


def build_features(skills, interests, required_skills, title="", description="", eligibility=""):
    student_skills = _terms(skills)
    student_interests = _terms(interests)
    requirements = _terms(required_skills)
    opportunity_words = _words([title, description, eligibility])
    skill_words = _words(student_skills)
    interest_words = _words(student_interests)
    return [
        len(set(student_skills) & set(requirements)) / len(requirements)
        if requirements
        else 0.0,
        len(interest_words & opportunity_words) / len(interest_words)
        if interest_words
        else 0.0,
        len(skill_words & opportunity_words) / len(skill_words)
        if skill_words
        else 0.0,
    ]


def matched_skills(skills, required_skills):
    raw_skills = re.split(r"[,;\n|]", skills) if isinstance(skills, str) else skills or []
    student_skills = {
        item.strip().casefold(): item.strip()
        for item in raw_skills
        if item and item.strip()
    }
    return [
        student_skills[item]
        for item in _terms(required_skills)
        if item in student_skills
    ]


@lru_cache(maxsize=1)
def _load_winner(modified_at):
    if not MODEL_PATH.exists():
        return None
    import joblib

    return joblib.load(MODEL_PATH)


def train_winner():
    """Train a few classifiers on toy examples and save only the best one."""
    import joblib
    from sklearn.ensemble import RandomForestClassifier
    from sklearn.linear_model import LogisticRegression
    from sklearn.model_selection import cross_val_score
    from sklearn.tree import DecisionTreeClassifier

    features = [
        [0.6, 0.2, 0.3], [0.7, 0.1, 0.4], [0.8, 0.4, 0.2], [1.0, 0.0, 0.1],
        [0.6, 0.8, 0.4], [0.75, 0.2, 0.8], [0.5, 0.8, 0.6], [0.9, 0.5, 0.5],
        [0.0, 0.0, 0.0], [0.1, 0.4, 0.1], [0.2, 0.1, 0.2], [0.3, 0.3, 0.2],
        [0.1, 0.8, 0.1], [0.4, 0.1, 0.3], [0.2, 0.6, 0.2], [0.35, 0.2, 0.4],
    ]
    labels = [1] * 8 + [0] * 8
    candidates = [
        ("logistic_regression", LogisticRegression(max_iter=1000)),
        ("decision_tree", DecisionTreeClassifier(max_depth=3, random_state=42)),
        ("random_forest", RandomForestClassifier(n_estimators=30, random_state=42)),
    ]

    scores = [
        (
            name,
            model,
            float(cross_val_score(model, features, labels, cv=4, scoring="f1").mean()),
        )
        for name, model in candidates
    ]
    winner_name, winner_model, winner_score = max(scores, key=lambda item: item[2])
    winner_model.fit(features, labels)
    MODEL_PATH.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump(
        {"name": winner_name, "model": winner_model, "source": "synthetic_demo"},
        MODEL_PATH,
    )
    return winner_name, winner_score


def predict_match(features):
    modified_at = MODEL_PATH.stat().st_mtime_ns if MODEL_PATH.exists() else 0
    winner = _load_winner(modified_at)
    if winner is None:
        train_winner()
        winner = _load_winner(MODEL_PATH.stat().st_mtime_ns)

    positive_class = list(winner["model"].classes_).index(1)
    score = winner["model"].predict_proba([features])[0][positive_class]
    return float(score), f"demo_{winner['name']}"


if __name__ == "__main__":
    name, f1_score = train_winner()
    print(f"Saved demo winner: {name} (cross-validated F1: {f1_score:.2f})")
