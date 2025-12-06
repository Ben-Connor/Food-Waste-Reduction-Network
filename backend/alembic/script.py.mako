"""
${message}

Revision:      ${up_revision}
Down Revision: ${down_revision | comma,n}
Creation Date: ${create_date}
"""


from typing import Sequence

import sqlalchemy as sa
import alembic.op as op
import sqlmodel.sql.sqltypes
${imports if imports else ""}

# --- ALEMBIC REVISION IDENTIFIERS ---
revision: str = ${repr(up_revision)}
down_revision: str | None = ${repr(down_revision)}
branch_labels: str | Sequence[str] | None = ${repr(branch_labels)}
depends_on: str | Sequence[str] | None = ${repr(depends_on)}


def upgrade() -> None:
    ${upgrades if upgrades else "pass"}


def downgrade() -> None:
    ${downgrades if downgrades else "pass"}
