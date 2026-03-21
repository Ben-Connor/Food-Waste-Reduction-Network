from pydantic import BaseModel, ConfigDict


class OAuthUserSchema(BaseModel):
    model_config = ConfigDict(
        populate_by_name=True,
        extra="ignore",
    )


class DiscordUserSchema(OAuthUserSchema):
    id: str
    username: str
    discriminator: str
    global_name: str | None
    avatar: str | None
    bot: bool | None = None
    system: bool | None = None
    mfa_enabled: bool | None = None
    banner: str | None = None
    accent_color: int | None = None
    locale: str | None = None
    verified: bool | None = None
    email: str | None = None
    flags: int | None = None
    premium_type: int | None = None
    public_flags: int | None = None
    avatar_decoration_data: str | None = None


class GithubUserSchema(OAuthUserSchema):
    id: int
    login: str
    email: str | None = None
    name: str | None = None
    avatar_url: str
