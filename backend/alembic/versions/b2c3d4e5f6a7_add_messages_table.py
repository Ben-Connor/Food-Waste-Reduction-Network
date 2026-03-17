"""
add_messages_table

Revision:      b2c3d4e5f6a7
Down Revision: 41e76b4ccec9
Creation Date: 2026-03-02 10:50:00.000000+00:00
"""

from typing import Sequence

import sqlalchemy as sa
import alembic.op as op


# --- ALEMBIC REVISION IDENTIFIERS ---
revision: str = "b2c3d4e5f6a7"
down_revision: str | None = "41e76b4ccec9"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.create_table(
        "messages",
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("content", sa.String(), nullable=False),
        sa.Column("is_read", sa.Boolean(), nullable=False, server_default=sa.text("false")),
        sa.Column("sender_id", sa.Integer(), nullable=False),
        sa.Column("receiver_id", sa.Integer(), nullable=False),
        sa.ForeignKeyConstraint(["sender_id"], ["users.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["receiver_id"], ["users.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_messages_sender_id"), "messages", ["sender_id"], unique=False)
    op.create_index(op.f("ix_messages_receiver_id"), "messages", ["receiver_id"], unique=False)

    # PostgreSQL trigger function for LISTEN/NOTIFY on new messages
    op.execute("""
        CREATE OR REPLACE FUNCTION notify_new_message() RETURNS trigger AS $$
        BEGIN
            PERFORM pg_notify(
                'new_message',
                json_build_object(
                    'id', NEW.id,
                    'sender_id', NEW.sender_id,
                    'receiver_id', NEW.receiver_id,
                    'content', NEW.content,
                    'created_at', NEW.created_at
                )::text
            );
            RETURN NEW;
        END;
        $$ LANGUAGE plpgsql;
    """)

    op.execute("""
        CREATE TRIGGER message_insert_trigger
            AFTER INSERT ON messages
            FOR EACH ROW EXECUTE FUNCTION notify_new_message();
    """)


def downgrade() -> None:
    op.execute("DROP TRIGGER IF EXISTS message_insert_trigger ON messages;")
    op.execute("DROP FUNCTION IF EXISTS notify_new_message();")
    op.drop_index(op.f("ix_messages_receiver_id"), table_name="messages")
    op.drop_index(op.f("ix_messages_sender_id"), table_name="messages")
    op.drop_table("messages")
