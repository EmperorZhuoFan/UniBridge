from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator


class StudentProject(BaseModel):
    model_config = ConfigDict(extra="forbid")

    title: str = Field(..., min_length=1, max_length=200)
    description: str = Field(default="", max_length=2000)

    @field_validator("title")
    @classmethod
    def title_must_not_be_blank(cls, value: str) -> str:
        title = value.strip()
        if not title:
            raise ValueError("Project title cannot be blank.")
        return title


class StudentAchievement(BaseModel):
    model_config = ConfigDict(extra="forbid")

    title: str = Field(..., min_length=1, max_length=200)

    @field_validator("title")
    @classmethod
    def title_must_not_be_blank(cls, value: str) -> str:
        title = value.strip()
        if not title:
            raise ValueError("Achievement title cannot be blank.")
        return title


class StudentLookupRequest(BaseModel):
    user_code: str = Field(..., min_length=1, max_length=30)
    institutional_email: EmailStr
    activation_code: str = Field(..., min_length=6, max_length=20)


class StudentLookupResponse(BaseModel):
    setup_token: str
    user_code: str
    full_name: str
    institutional_email: str


class StudentSetupRequest(BaseModel):
    password: str = Field(..., min_length=8, max_length=128)
    program: str = Field(..., min_length=1, max_length=100)
    specialization: str = Field(..., min_length=1, max_length=100)
    academic_year: str = Field(..., min_length=1, max_length=50)
    skills: list[str] = Field(default_factory=list, max_length=30)
    interests: list[str] = Field(default_factory=list, max_length=30)
    projects: list[StudentProject] = Field(default_factory=list, max_length=20)
    achievements: list[StudentAchievement] = Field(default_factory=list, max_length=20)


class StudentSetupResponse(BaseModel):
    message: str
    access_token: str
    token_type: str
    user_code: str
    full_name: str
    institutional_email: str
    role: str
    profile_photo: str | None = None