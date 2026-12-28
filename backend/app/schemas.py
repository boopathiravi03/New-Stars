from pydantic import BaseModel, EmailStr, Field


class RegisterRequest(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(min_length=6, max_length=128)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: dict


class CreateProjectRequest(BaseModel):
    name: str = Field(min_length=2, max_length=180)
    tagline: str = Field(default="", max_length=320)
    target_platforms: list[str] = Field(default_factory=lambda: ["web"])


class SubmitIdeaRequest(BaseModel):
    idea_text: str = Field(min_length=10, max_length=8000)
    reference_url: str = Field(default="", max_length=500)
    target_platforms: list[str] = Field(default_factory=lambda: ["web"])


class MeetingAnswerRequest(BaseModel):
    answers: list[dict] = Field(min_length=1)


class ApproveRequest(BaseModel):
    approved: bool = True
    notes: str = Field(default="", max_length=2000)


class PrototypeUpdateRequest(BaseModel):
    theme: str = Field(default="obsidian", max_length=32)
    change_request: str = Field(default="", max_length=2000)


class FeedbackRequest(BaseModel):
    feedback_type: str = Field(default="change", max_length=32)
    message: str = Field(min_length=5, max_length=4000)


class LifecycleRequest(BaseModel):
    action: str = Field(pattern="^(pause|resume|cancel|restart)$")
