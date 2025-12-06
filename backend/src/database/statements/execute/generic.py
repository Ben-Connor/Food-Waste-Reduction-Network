from ...begun_session import BegunSession
from ....lib.models.lib import DatabaseModel
from ..generic import record_count


def count_records(session: BegunSession, table: type[DatabaseModel]) -> int:
    stmt = record_count(table)
    return session.exec(stmt).one()
