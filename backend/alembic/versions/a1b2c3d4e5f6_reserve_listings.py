"""
reserve_listings

Revision:      a1b2c3d4e5f6
Down Revision: 29952e1976d4
Creation Date: 2026-02-26 12:00:00.000000+00:00
"""

from typing import Sequence

import sqlalchemy as sa
import alembic.op as op

# --- ALEMBIC REVISION IDENTIFIERS ---
revision: str = "a1b2c3d4e5f6"
down_revision: str | None = "29952e1976d4"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.add_column("listings", sa.Column("reserved_by", sa.Integer(), nullable=True))
    op.create_foreign_key(
        "fk_listings_reserved_by_users",
        "listings",
        "users",
        ["reserved_by"],
        ["id"],
    )
    op.create_index(op.f("ix_listings_reserved_by"), "listings", ["reserved_by"], unique=False)


def downgrade() -> None:
    op.drop_index(op.f("ix_listings_reserved_by"), table_name="listings")
    op.drop_constraint("fk_listings_reserved_by_users", "listings", type_="foreignkey")
    op.drop_column("listings", "reserved_by")
