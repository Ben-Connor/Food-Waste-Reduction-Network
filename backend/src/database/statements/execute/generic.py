from ...begun_session import BegunSession
from ....lib.models.lib import EntityTableModel
from ..generic import record_count


def count_records(session: BegunSession, table: type[EntityTableModel]) -> int:
    stmt = record_count(table)
    return session.exec(stmt).one()
