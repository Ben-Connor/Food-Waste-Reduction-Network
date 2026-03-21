"""admin and dietary categories

Revision ID: d8e9f0a1b2c3
Revises: c7d8e9f0a1b2
Create Date: 2026-03-18 14:00:00.000000

"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "d8e9f0a1b2c3"
down_revision: Union[str, None] = "c7d8e9f0a1b2"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column(
        "users",
        sa.Column("is_admin", sa.Boolean(), nullable=False, server_default=sa.text("false")),
    )

    op.add_column(
        "listings",
        sa.Column(
            "dietary_categories",
            sa.ARRAY(sa.String()),
            nullable=False,
            server_default="{}",
        ),
    )

    # Best-effort migration of existing dietary_info text into the new array column.
    # Splits comma-separated values, trims whitespace, and lowercases.
    op.execute(
        """
        UPDATE listings
        SET dietary_categories = (
            SELECT array_agg(trim(lower(elem)))
            FROM unnest(string_to_array(dietary_info, ',')) AS elem
            WHERE trim(elem) != ''
        )
        WHERE dietary_info IS NOT NULL AND trim(dietary_info) != ''
        """
    )

    op.drop_column("listings", "dietary_info")


def downgrade() -> None:
    op.add_column(
        "listings",
        sa.Column("dietary_info", sa.String(), nullable=False, server_default=""),
    )

    op.execute(
        """
        UPDATE listings
        SET dietary_info = array_to_string(dietary_categories, ', ')
        """
    )

    op.drop_column("listings", "dietary_categories")
    op.drop_column("users", "is_admin")
