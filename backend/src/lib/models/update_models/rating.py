from sqlmodel import SQLModel


class RatingUpdateModel(SQLModel):
    rater_id: int | None = None
    rated_user_id: int | None = None
    score: int | None = None
