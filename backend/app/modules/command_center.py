
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.core.dependencies import get_current_user
from app.schemas.command_center import (
    ProjectCreate,
    ProjectUpdate,
    TaskCreate,
    TaskUpdate,
    NoteCreate,
    NoteUpdate,
    GoalCreate,
    GoalUpdate,
    EventCreate,
    EventUpdate,
)


router = APIRouter(
    prefix="/command-center",
    tags=["Personal Command Center"],
)


def get_owned_record(db, table, record_id, user_code, id_column):
    result = db.execute(
        text(f"""
            SELECT * FROM {table}
            WHERE {id_column} = :record_id
            AND user_code = :user_code
        """),
        {"record_id": record_id, "user_code": user_code},
    ).mappings().first()

    return dict(result) if result else None


def ensure_project_owner(db, project_id, user_code):
    if project_id is None:
        return

    project = get_owned_record(
        db, "personal_projects", project_id, user_code, "project_id"
    )

    if not project:
        raise HTTPException(status_code=404, detail="Project not found.")


# -------------------- PROJECTS --------------------

@router.get("/projects")
def get_projects(
    db: Session = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    result = db.execute(
        text("""
            SELECT * FROM personal_projects
            WHERE user_code = :user_code
            ORDER BY project_id DESC
        """),
        {"user_code": user["user_code"]},
    ).mappings().all()

    return [dict(row) for row in result]


@router.post("/projects")
def create_project(
    data: ProjectCreate,
    db: Session = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    result = db.execute(
        text("""
            INSERT INTO personal_projects
            (user_code, title, description)
            VALUES (:user_code, :title, :description)
            RETURNING *
        """),
        {
            "user_code": user["user_code"],
            **data.model_dump(),
        },
    ).mappings().first()

    db.commit()
    return dict(result)


@router.put("/projects/{project_id}")
def update_project(
    project_id: int,
    data: ProjectUpdate,
    db: Session = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    if not get_owned_record(
        db, "personal_projects", project_id,
        user["user_code"], "project_id"
    ):
        raise HTTPException(status_code=404, detail="Project not found.")

    result = db.execute(
        text("""
            UPDATE personal_projects
            SET title = :title,
                description = :description,
                status = :status
            WHERE project_id = :project_id
            AND user_code = :user_code
            RETURNING *
        """),
        {
            **data.model_dump(),
            "project_id": project_id,
            "user_code": user["user_code"],
        },
    ).mappings().first()

    db.commit()
    return dict(result)


@router.delete("/projects/{project_id}")
def delete_project(
    project_id: int,
    db: Session = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    result = db.execute(
        text("""
            DELETE FROM personal_projects
            WHERE project_id = :project_id
            AND user_code = :user_code
            RETURNING project_id
        """),
        {"project_id": project_id, "user_code": user["user_code"]},
    ).mappings().first()

    if not result:
        raise HTTPException(status_code=404, detail="Project not found.")

    db.commit()
    return {"message": "Project deleted.", "project_id": project_id}


# -------------------- TASKS --------------------

@router.get("/tasks")
def get_tasks(
    db: Session = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    result = db.execute(
        text("""
            SELECT * FROM personal_tasks
            WHERE user_code = :user_code
            ORDER BY due_date NULLS LAST, task_id DESC
        """),
        {"user_code": user["user_code"]},
    ).mappings().all()

    return [dict(row) for row in result]


@router.post("/tasks")
def create_task(
    data: TaskCreate,
    db: Session = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    ensure_project_owner(db, data.project_id, user["user_code"])

    result = db.execute(
        text("""
            INSERT INTO personal_tasks
            (user_code, project_id, title, description, priority, due_date)
            VALUES
            (:user_code, :project_id, :title, :description, :priority, :due_date)
            RETURNING *
        """),
        {
            "user_code": user["user_code"],
            **data.model_dump(),
        },
    ).mappings().first()

    db.commit()
    return dict(result)


@router.put("/tasks/{task_id}")
def update_task(
    task_id: int,
    data: TaskUpdate,
    db: Session = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    if not get_owned_record(
        db, "personal_tasks", task_id,
        user["user_code"], "task_id"
    ):
        raise HTTPException(status_code=404, detail="Task not found.")

    ensure_project_owner(db, data.project_id, user["user_code"])

    result = db.execute(
        text("""
            UPDATE personal_tasks
            SET title = :title,
                description = :description,
                project_id = :project_id,
                priority = :priority,
                status = :status,
                due_date = :due_date
            WHERE task_id = :task_id
            AND user_code = :user_code
            RETURNING *
        """),
        {
            **data.model_dump(),
            "task_id": task_id,
            "user_code": user["user_code"],
        },
    ).mappings().first()

    db.commit()
    return dict(result)


@router.delete("/tasks/{task_id}")
def delete_task(
    task_id: int,
    db: Session = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    result = db.execute(
        text("""
            DELETE FROM personal_tasks
            WHERE task_id = :task_id
            AND user_code = :user_code
            RETURNING task_id
        """),
        {"task_id": task_id, "user_code": user["user_code"]},
    ).mappings().first()

    if not result:
        raise HTTPException(status_code=404, detail="Task not found.")

    db.commit()
    return {"message": "Task deleted.", "task_id": task_id}


# -------------------- NOTES --------------------

@router.get("/notes")
def get_notes(
    db: Session = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    result = db.execute(
        text("""
            SELECT * FROM personal_notes
            WHERE user_code = :user_code
            ORDER BY updated_at DESC
        """),
        {"user_code": user["user_code"]},
    ).mappings().all()

    return [dict(row) for row in result]


@router.post("/notes")
def create_note(
    data: NoteCreate,
    db: Session = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    result = db.execute(
        text("""
            INSERT INTO personal_notes (user_code, title, content)
            VALUES (:user_code, :title, :content)
            RETURNING *
        """),
        {
            "user_code": user["user_code"],
            **data.model_dump(),
        },
    ).mappings().first()

    db.commit()
    return dict(result)


@router.put("/notes/{note_id}")
def update_note(
    note_id: int,
    data: NoteUpdate,
    db: Session = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    if not get_owned_record(
        db, "personal_notes", note_id,
        user["user_code"], "note_id"
    ):
        raise HTTPException(status_code=404, detail="Note not found.")

    result = db.execute(
        text("""
            UPDATE personal_notes
            SET title = :title,
                content = :content,
                updated_at = CURRENT_TIMESTAMP
            WHERE note_id = :note_id
            AND user_code = :user_code
            RETURNING *
        """),
        {
            **data.model_dump(),
            "note_id": note_id,
            "user_code": user["user_code"],
        },
    ).mappings().first()

    db.commit()
    return dict(result)


@router.delete("/notes/{note_id}")
def delete_note(
    note_id: int,
    db: Session = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    result = db.execute(
        text("""
            DELETE FROM personal_notes
            WHERE note_id = :note_id
            AND user_code = :user_code
            RETURNING note_id
        """),
        {"note_id": note_id, "user_code": user["user_code"]},
    ).mappings().first()

    if not result:
        raise HTTPException(status_code=404, detail="Note not found.")

    db.commit()
    return {"message": "Note deleted.", "note_id": note_id}


# -------------------- GOALS --------------------

@router.get("/goals")
def get_goals(
    db: Session = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    result = db.execute(
        text("""
            SELECT * FROM personal_goals
            WHERE user_code = :user_code
            ORDER BY target_date NULLS LAST, goal_id DESC
        """),
        {"user_code": user["user_code"]},
    ).mappings().all()

    return [dict(row) for row in result]


@router.post("/goals")
def create_goal(
    data: GoalCreate,
    db: Session = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    result = db.execute(
        text("""
            INSERT INTO personal_goals
            (user_code, title, description, target_date)
            VALUES (:user_code, :title, :description, :target_date)
            RETURNING *
        """),
        {
            "user_code": user["user_code"],
            **data.model_dump(),
        },
    ).mappings().first()

    db.commit()
    return dict(result)


@router.put("/goals/{goal_id}")
def update_goal(
    goal_id: int,
    data: GoalUpdate,
    db: Session = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    if not get_owned_record(
        db, "personal_goals", goal_id,
        user["user_code"], "goal_id"
    ):
        raise HTTPException(status_code=404, detail="Goal not found.")

    result = db.execute(
        text("""
            UPDATE personal_goals
            SET title = :title,
                description = :description,
                target_date = :target_date,
                status = :status
            WHERE goal_id = :goal_id
            AND user_code = :user_code
            RETURNING *
        """),
        {
            **data.model_dump(),
            "goal_id": goal_id,
            "user_code": user["user_code"],
        },
    ).mappings().first()

    db.commit()
    return dict(result)


@router.delete("/goals/{goal_id}")
def delete_goal(
    goal_id: int,
    db: Session = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    result = db.execute(
        text("""
            DELETE FROM personal_goals
            WHERE goal_id = :goal_id
            AND user_code = :user_code
            RETURNING goal_id
        """),
        {"goal_id": goal_id, "user_code": user["user_code"]},
    ).mappings().first()

    if not result:
        raise HTTPException(status_code=404, detail="Goal not found.")

    db.commit()
    return {"message": "Goal deleted.", "goal_id": goal_id}


# -------------------- CALENDAR EVENTS --------------------

@router.get("/events")
def get_events(
    db: Session = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    result = db.execute(
        text("""
            SELECT * FROM personal_events
            WHERE user_code = :user_code
            ORDER BY start_time
        """),
        {"user_code": user["user_code"]},
    ).mappings().all()

    return [dict(row) for row in result]


@router.post("/events")
def create_event(
    data: EventCreate,
    db: Session = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    if data.end_time and data.end_time < data.start_time:
        raise HTTPException(
            status_code=400,
            detail="End time cannot be earlier than start time.",
        )

    result = db.execute(
        text("""
            INSERT INTO personal_events
            (user_code, title, description, start_time, end_time, location)
            VALUES
            (:user_code, :title, :description, :start_time, :end_time, :location)
            RETURNING *
        """),
        {
            "user_code": user["user_code"],
            **data.model_dump(),
        },
    ).mappings().first()

    db.commit()
    return dict(result)


@router.put("/events/{event_id}")
def update_event(
    event_id: int,
    data: EventUpdate,
    db: Session = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    if data.end_time and data.end_time < data.start_time:
        raise HTTPException(
            status_code=400,
            detail="End time cannot be earlier than start time.",
        )

    result = db.execute(
        text("""
            UPDATE personal_events
            SET title = :title,
                description = :description,
                start_time = :start_time,
                end_time = :end_time,
                location = :location
            WHERE event_id = :event_id
            AND user_code = :user_code
            RETURNING *
        """),
        {
            **data.model_dump(),
            "event_id": event_id,
            "user_code": user["user_code"],
        },
    ).mappings().first()

    if not result:
        raise HTTPException(status_code=404, detail="Event not found.")

    db.commit()
    return dict(result)


@router.delete("/events/{event_id}")
def delete_event(
    event_id: int,
    db: Session = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    result = db.execute(
        text("""
            DELETE FROM personal_events
            WHERE event_id = :event_id
            AND user_code = :user_code
            RETURNING event_id
        """),
        {
            "event_id": event_id,
            "user_code": user["user_code"],
        },
    ).mappings().first()

    if not result:
        raise HTTPException(status_code=404, detail="Event not found.")

    db.commit()
    return {"message": "Event deleted.", "event_id": event_id}