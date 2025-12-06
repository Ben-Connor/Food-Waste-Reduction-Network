from __future__ import annotations

from typing import Callable

from mypy.plugin import Plugin, ClassDefContext
from mypy.nodes import TypeInfo, RefExpr


def api_output_schema_class_decorator_hook(ctx: ClassDefContext) -> None:
    if "api_output_schema" in ctx.cls.info.metadata:
        return

    call_expr = ctx.reason
    if call_expr is None or not hasattr(call_expr, "args"):
        ctx.api.fail(
            "Invalid usage: @api_output_schema must be called with a table class.", ctx.cls
        )
        return

    if len(call_expr.args) != 1:
        ctx.api.fail(
            f"@api_output_schema expected exactly 1 argument (table class), got {len(call_expr.args)}.",
            ctx.cls,
        )
        return

    arg = call_expr.args[0]

    if not isinstance(arg, RefExpr) or arg.node is None:
        ctx.api.fail("@api_output_schema argument must be a class reference.", arg)
        return

    if not isinstance(arg.node, TypeInfo):
        ctx.api.fail("@api_output_schema argument must refer to a class.", arg)
        return

    table_info: TypeInfo = arg.node

    db_model_sym = ctx.api.lookup_fully_qualified_or_none("src.lib.models.lib.DatabaseModel")
    if db_model_sym and isinstance(db_model_sym.node, TypeInfo):
        if not table_info.has_base(db_model_sym.node.fullname):
            ctx.api.fail(
                f"@api_output_schema expected a subclass of DatabaseModel, got {table_info.fullname}.",
                arg,
            )
            return

    current_bases = [b.type.fullname for b in ctx.cls.info.bases if hasattr(b, "type")]
    if table_info.fullname not in current_bases:
        from mypy.types import Instance

        ctx.cls.info.bases.insert(0, Instance(table_info, []))
    ctx.cls.info.mro = [ctx.cls.info] + table_info.mro
    ctx.cls.info.metadata["api_output_schema"] = {"base": table_info.fullname}


class APIOutputSchemaPlugin(Plugin):
    def get_class_decorator_hook(self, fullname: str) -> Callable[[ClassDefContext], None] | None:
        if fullname == "src.api.lib.schemas.lib.api_output_schema.api_output_schema":
            return api_output_schema_class_decorator_hook
        return None


def plugin(version: str) -> type[Plugin]:
    return APIOutputSchemaPlugin
