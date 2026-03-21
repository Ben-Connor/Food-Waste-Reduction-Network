"""location and moderation

Revision ID: c7d8e9f0a1b2
Revises: 46b6ba355ff8
Create Date: 2026-03-18 12:00:00.000000

"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "c7d8e9f0a1b2"
down_revision: Union[str, None] = "46b6ba355ff8"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.execute("CREATE EXTENSION IF NOT EXISTS cube")
    op.execute("CREATE EXTENSION IF NOT EXISTS earthdistance")
    op.alter_column("listings", "approximate_location", new_column_name="postcode")
    op.add_column("listings", sa.Column("latitude", sa.Double(), nullable=True))
    op.add_column("listings", sa.Column("longitude", sa.Double(), nullable=True))
    op.add_column(
        "listings", sa.Column("is_hidden", sa.Boolean(), nullable=False, server_default="false")
    )
    op.add_column(
        "listings", sa.Column("report_count", sa.Integer(), nullable=False, server_default="0")
    )


def downgrade() -> None:
    op.drop_column("listings", "report_count")
    op.drop_column("listings", "is_hidden")
    op.drop_column("listings", "longitude")
    op.drop_column("listings", "latitude")
    op.alter_column("listings", "postcode", new_column_name="approximate_location")
    op.execute("DROP EXTENSION IF EXISTS earthdistance")
    op.execute("DROP EXTENSION IF EXISTS cube")
