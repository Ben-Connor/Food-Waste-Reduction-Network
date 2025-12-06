from typing import Any
from pathlib import Path
from dataclasses import dataclass

from pydantic.fields import FieldInfo
from pydantic_settings import PydanticBaseSettingsSource, BaseSettings


@dataclass(slots=True)
class DockerSecretsKebabSettingsSource(PydanticBaseSettingsSource):
    settings_cls: type[BaseSettings]
    secrets_dir: Path = Path("/run/secrets")

    def get_field_value(self, field: FieldInfo, field_name: str) -> tuple[Any, str, bool]:
        if not self.secrets_dir.is_dir():
            return None, field_name, False

        for candidate in (
            field_name.lower().replace("_", "-"),
            field_name.lower(),
            field_name,
        ):
            p = self.secrets_dir / candidate
            if p.is_file():
                return p.read_text().strip(), field_name, False

        return None, field_name, False

    def prepare_field_value(
        self, field_name: str, field: FieldInfo, value: Any, value_is_complex: bool
    ) -> Any:
        return value

    def __call__(self) -> dict[str, Any]:
        d: dict[str, Any] = {}
        for field_name, field in self.settings_cls.model_fields.items():
            field_value, field_key, value_is_complex = self.get_field_value(field, field_name)
            field_value = self.prepare_field_value(field_name, field, field_value, value_is_complex)
            if field_value is not None:
                d[field_key] = field_value
        return d
