from pydantic import BaseModel, Field, ConfigDict


class FarmRegistration(BaseModel):

    model_config = ConfigDict(
        str_strip_whitespace=True,
        extra="forbid"
    )

    farmer_name: str = Field(
        min_length=1,
        max_length=100
    )

    crop: str = Field(
        min_length=1,
        max_length=50
    )

    growth_stage: str = Field(
        min_length=1,
        max_length=150
    )

    latitude: float = Field(
        ge=-90,
        le=90
    )

    longitude: float = Field(
        ge=-180,
        le=180
    )

    location: str = Field(
        min_length=1,
        max_length=150
    )

    irrigation_available: bool = False

    available_resources: list[str] = Field(
        default_factory=list,
        max_length=20
    )

    language: str = Field(
        default="English",
        min_length=1,
        max_length=50
    )

    monitoring_enabled: bool = True