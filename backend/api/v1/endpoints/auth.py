from typing import Optional, List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, EmailStr
from sqlalchemy import select, desc
from sqlalchemy.ext.asyncio import AsyncSession

from backend.database.session import get_db
from backend.models.auth import User, AuditLog
from backend.core.security import (
    hash_password,
    verify_password,
    create_access_token,
    get_current_user,
    require_roles,
)

router = APIRouter(prefix="/auth", tags=["Authentication & RBAC"])


class LoginRequest(BaseModel):
    username_or_email: str
    password: str


class LoginResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: Dict[str, Any]


class UserResponse(BaseModel):
    id: str
    username: str
    email: str
    full_name: str
    role: str
    assigned_blocks: Optional[str]
    is_active: bool


@router.post("/login", response_model=LoginResponse)
async def login(req: LoginRequest, db: AsyncSession = Depends(get_db)):
    """Authenticate user and return JWT access token with role profile."""
    stmt = select(User).where(
        (User.username == req.username_or_email) | (User.email == req.username_or_email)
    )
    res = await db.execute(stmt)
    user = res.scalar_one_or_none()

    if not user or not verify_password(req.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid username or password.",
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User account is deactivated.",
        )

    # Log audit entry
    log = AuditLog(
        user_id=user.id,
        username=user.username,
        action="USER_LOGIN",
        resource="auth",
        details=f"User {user.username} logged in with role {user.role}",
    )
    db.add(log)
    await db.commit()

    token = create_access_token({"sub": user.username, "role": user.role, "uid": str(user.id)})
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": str(user.id),
            "username": user.username,
            "email": user.email,
            "full_name": user.full_name,
            "role": user.role,
            "assigned_blocks": user.assigned_blocks,
        },
    }


@router.post("/switch-demo-role")
async def switch_demo_role(role: str = "admin", db: AsyncSession = Depends(get_db)):
    """Convenience endpoint to seamlessly switch demo persona for evaluating RBAC in the UI."""
    valid_roles = ["admin", "maintenance", "viewer"]
    if role not in valid_roles:
        raise HTTPException(status_code=400, detail=f"Invalid role. Must be one of {valid_roles}")

    stmt = select(User).where(User.role == role, User.is_demo == True).limit(1)
    res = await db.execute(stmt)
    user = res.scalar_one_or_none()

    if not user:
        raise HTTPException(status_code=404, detail=f"Demo user for role '{role}' not found.")

    token = create_access_token({"sub": user.username, "role": user.role, "uid": str(user.id)})
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": str(user.id),
            "username": user.username,
            "email": user.email,
            "full_name": user.full_name,
            "role": user.role,
            "assigned_blocks": user.assigned_blocks,
        },
    }


@router.get("/me")
async def get_me(current_user: User = Depends(get_current_user)):
    """Return current authenticated user profile."""
    return {
        "id": str(current_user.id),
        "username": current_user.username,
        "email": current_user.email,
        "full_name": current_user.full_name,
        "role": current_user.role,
        "assigned_blocks": current_user.assigned_blocks,
        "is_active": current_user.is_active,
    }


@router.get("/users", dependencies=[Depends(require_roles(["admin"]))])
async def list_users(db: AsyncSession = Depends(get_db)):
    """List all registered users (Administrator only)."""
    stmt = select(User).order_by(User.created_at)
    res = await db.execute(stmt)
    users = res.scalars().all()
    return [
        {
            "id": str(u.id),
            "username": u.username,
            "email": u.email,
            "full_name": u.full_name,
            "role": u.role,
            "assigned_blocks": u.assigned_blocks,
            "is_active": u.is_active,
            "created_at": u.created_at.isoformat(),
        }
        for u in users
    ]


@router.get("/audit-logs", dependencies=[Depends(require_roles(["admin", "maintenance"]))])
async def list_audit_logs(limit: int = 50, db: AsyncSession = Depends(get_db)):
    """List recent security & operations audit trail logs."""
    stmt = select(AuditLog).order_by(desc(AuditLog.created_at)).limit(limit)
    res = await db.execute(stmt)
    logs = res.scalars().all()
    return [
        {
            "id": str(l.id),
            "username": l.username,
            "action": l.action,
            "resource": l.resource,
            "details": l.details,
            "timestamp": l.created_at.isoformat(),
        }
        for l in logs
    ]
