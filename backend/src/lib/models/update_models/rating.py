from sqlmodel import SQLModel


class RatingCreate(SQLModel):
    score: int
